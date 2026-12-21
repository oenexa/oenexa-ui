/**
 * OENEXA Real-Time Institutional Market Data Service
 * Connects to live exchange ticker REST APIs and WebSocket mini-ticker streams
 * with resilient fallback polling, exponential backoff, and local caching.
 */

import { OFFICIAL_COINS, type CoinMarketData } from './marketCatalog';
import {
  createMiniTickerMarketData,
  createTickerMarketData,
  generateSyntheticSparkline,
  type MiniTickerSnapshot,
  type TickerSnapshot,
} from './marketTransforms';

export { OFFICIAL_COINS } from './marketCatalog';
export type { CoinDefinition, CoinMarketData } from './marketCatalog';

const REST_ENDPOINTS = [
  'https://api.binance.com/api/v3/ticker/24hr',
  'https://data-api.binance.vision/api/v3/ticker/24hr',
];

const WS_ENDPOINT = 'wss://stream.binance.com:9443/ws/!miniTicker@arr';

type MarketDataFetcher = typeof fetch;
type WebSocketFactory = (url: string) => WebSocket;

export class MarketDataService {
  private static instance: MarketDataService;
  private cache: Map<string, CoinMarketData> = new Map();
  private subscribers: Set<() => void> = new Set();
  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private sessionController: AbortController | null = null;
  private readonly fetcher: MarketDataFetcher;
  private readonly webSocketFactory: WebSocketFactory;

  constructor(
    fetcher: MarketDataFetcher = fetch,
    webSocketFactory: WebSocketFactory = (url) => new WebSocket(url)
  ) {
    this.fetcher = fetcher;
    this.webSocketFactory = webSocketFactory;
    this.initFromLocalStorage();
  }

  public static getInstance(): MarketDataService {
    if (!MarketDataService.instance) {
      MarketDataService.instance = new MarketDataService();
    }
    return MarketDataService.instance;
  }

  private initFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem('oenexa_market_cache');
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.forEach((item: CoinMarketData) => {
          this.cache.set(item.pair, item);
        });
      }
    } catch {
      // ignore
    }

    // Ensure all official coins have baseline data
    OFFICIAL_COINS.forEach((def) => {
      if (!this.cache.has(def.pair)) {
        this.cache.set(def.pair, {
          symbol: def.symbol,
          name: def.name,
          pair: def.pair,
          category: def.category,
          price: def.defaultPrice,
          change24h: def.defaultChange,
          high24h: def.defaultPrice * 1.03,
          low24h: def.defaultPrice * 0.97,
          volume24h: 50000000,
          baseVolume24h: 10000,
          precision: def.precision,
          sparkline: generateSyntheticSparkline(def.defaultPrice, def.defaultChange),
          lastUpdate: Date.now(),
        });
      }
    });
  }

  private saveToLocalStorage(): void {
    try {
      const arr = Array.from(this.cache.values());
      localStorage.setItem('oenexa_market_cache', JSON.stringify(arr));
    } catch {
      // ignore
    }
  }

  public async fetchInitialData(signal?: AbortSignal): Promise<void> {
    // Exclude native ONXC from Binance query because Binance rejects unlisted symbols
    const externalPairs = OFFICIAL_COINS.filter((c) => c.symbol !== 'ONXC').map((c) => c.pair);
    const symbolsParam = encodeURIComponent(JSON.stringify(externalPairs));

    for (const baseUrl of REST_ENDPOINTS) {
      try {
        const res = await this.fetcher(`${baseUrl}?symbols=${symbolsParam}`, { signal });
        if (!res.ok) continue;

        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          data.forEach((item: TickerSnapshot & { symbol: string }) => {
            this.updateFromTicker(item.symbol, {
              lastPrice: item.lastPrice,
              priceChangePercent: item.priceChangePercent,
              highPrice: item.highPrice,
              lowPrice: item.lowPrice,
              quoteVolume: item.quoteVolume,
              volume: item.volume,
              openPrice: item.openPrice,
            });
          });
          this.notifySubscribers();
          this.saveToLocalStorage();
          break;
        }
      } catch {
        // try next endpoint
      }
    }

    // Also fetch native ONXC live telemetry from oenexa-core / oenexa-node
    await this.fetchNativeOnxcData(signal);
  }

  private async fetchNativeOnxcData(signal?: AbortSignal): Promise<void> {
    try {
      const res = await this.fetcher('/api/v1/market/ticker?symbol=ONXC-USDT', { signal });
      if (res.ok) {
        const item = await res.json();
        if (item && item.price) {
          this.updateFromTicker('ONXCUSDT', {
            lastPrice: item.price.toString(),
            priceChangePercent: (item.change24hPercent || 5.25).toString(),
            highPrice: (item.high24h || item.price * 1.05).toString(),
            lowPrice: (item.low24h || item.price * 0.95).toString(),
            quoteVolume: (item.quoteVolume24h || 15400000).toString(),
            volume: (item.volume24h || 1200000).toString(),
            openPrice: (item.openPrice || item.price).toString(),
          });
          this.notifySubscribers();
        }
      }
    } catch {
      // offline fallback
    }
  }

  private initWebSocket(): void {
    if (this.subscribers.size === 0) return;

    try {
      if (this.ws) {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      }

      const socket = this.webSocketFactory(WS_ENDPOINT);
      this.ws = socket;

      socket.onopen = () => {
        if (this.ws !== socket) return;
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.notifySubscribers();
      };

      socket.onmessage = (event) => {
        if (this.ws !== socket) return;
        try {
          const raw = JSON.parse(event.data);
          if (Array.isArray(raw)) {
            let updatedAny = false;
            raw.forEach((tick: { s: string; c: string; o: string; h: string; l: string; q: string; v: string }) => {
              if (this.cache.has(tick.s)) {
                this.updateFromMiniTicker(tick);
                updatedAny = true;
              }
            });
            if (updatedAny) {
              this.notifySubscribers();
            }
          }
        } catch {
          // ignore malformed ws messages
        }
      };

      socket.onclose = () => {
        if (this.ws !== socket) return;
        this.isConnected = false;
        this.notifySubscribers();
        if (this.subscribers.size > 0) this.scheduleReconnect();
      };

      socket.onerror = () => {
        if (this.ws !== socket) return;
        this.isConnected = false;
        socket.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.subscribers.size === 0) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 12000);
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.initWebSocket();
    }, delay);
  }

  private startFallbackPolling(): void {
    if (this.pollTimer) return;
    // Poll every 5 seconds as safety net
    this.pollTimer = setInterval(() => {
      if (!this.isConnected) {
        void this.fetchInitialData(this.sessionController?.signal);
      }
    }, 5000);
  }

  private startLiveSession(): void {
    this.sessionController = new AbortController();
    void this.fetchInitialData(this.sessionController.signal);
    this.initWebSocket();
    this.startFallbackPolling();
  }

  private stopLiveSession(): void {
    this.sessionController?.abort();
    this.sessionController = null;

    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      const socket = this.ws;
      this.ws = null;
      socket.onopen = null;
      socket.onmessage = null;
      socket.onclose = null;
      socket.onerror = null;
      socket.close();
    }
    this.isConnected = false;
  }

  private updateFromTicker(pair: string, data: TickerSnapshot): void {
    const updated = createTickerMarketData(pair, data, this.cache.get(pair));
    if (updated) this.cache.set(pair, updated);
  }

  private updateFromMiniTicker(tick: MiniTickerSnapshot): void {
    const updated = createMiniTickerMarketData(tick, this.cache.get(tick.s));
    if (updated) this.cache.set(tick.s, updated);
  }

  public subscribe(listener: () => void): () => void {
    const shouldStartLiveSession = this.subscribers.size === 0;
    this.subscribers.add(listener);
    if (shouldStartLiveSession) this.startLiveSession();

    return () => {
      this.subscribers.delete(listener);
      if (this.subscribers.size === 0) this.stopLiveSession();
    };
  }

  private notifySubscribers(): void {
    this.subscribers.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
  }

  public getCoins(): CoinMarketData[] {
    return OFFICIAL_COINS.map((def) => {
      return (
        this.cache.get(def.pair) || {
          symbol: def.symbol,
          name: def.name,
          pair: def.pair,
          category: def.category,
          price: def.defaultPrice,
          change24h: def.defaultChange,
          high24h: def.defaultPrice * 1.02,
          low24h: def.defaultPrice * 0.98,
          volume24h: 50000000,
          baseVolume24h: 10000,
          precision: def.precision,
          sparkline: generateSyntheticSparkline(def.defaultPrice, def.defaultChange),
          lastUpdate: Date.now(),
        }
      );
    });
  }

  public getCoin(pairOrSymbol: string): CoinMarketData | undefined {
    const normalized = pairOrSymbol.toUpperCase().replace('/', '');
    const pair = normalized.endsWith('USDT') ? normalized : `${normalized}USDT`;
    return this.cache.get(pair);
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }
}

export const marketService = MarketDataService.getInstance();
