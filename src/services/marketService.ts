/**
 * OENEXA Real-Time Institutional Market Data Service
 * Connects to live exchange ticker REST APIs and WebSocket mini-ticker streams
 * with resilient fallback polling, exponential backoff, and local caching.
 */

export interface CoinDefinition {
  symbol: string;        // e.g. "BTC"
  name: string;          // e.g. "Bitcoin"
  pair: string;          // e.g. "BTCUSDT"
  category: 'Popular' | 'Layer 1' | 'DeFi' | 'Meme' | 'AI';
  precision: number;
  defaultPrice: number;
  defaultChange: number;
}

export interface CoinMarketData {
  symbol: string;
  name: string;
  pair: string;
  category: 'Popular' | 'Layer 1' | 'DeFi' | 'Meme' | 'AI';
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;       // quote volume in USDT
  baseVolume24h: number;   // volume in base coin
  precision: number;
  sparkline: number[];     // 7-10 price data points for trend line
  lastUpdate: number;
  direction?: 'up' | 'down' | 'neutral';
}

export const OFFICIAL_COINS: CoinDefinition[] = [
  { symbol: 'ONXC', name: 'Oenexa (Native)', pair: 'ONXCUSDT', category: 'Layer 1', precision: 4, defaultPrice: 12.50, defaultChange: 8.45 },
  { symbol: 'BTC', name: 'Bitcoin', pair: 'BTCUSDT', category: 'Popular', precision: 2, defaultPrice: 75140, defaultChange: 1.2 },
  { symbol: 'ETH', name: 'Ethereum', pair: 'ETHUSDT', category: 'Popular', precision: 2, defaultPrice: 2130, defaultChange: 0.5 },
  { symbol: 'USDT', name: 'Tether USD', pair: 'USDTUSDT', category: 'Popular', precision: 4, defaultPrice: 1.0000, defaultChange: 0.0 },
  { symbol: 'USDC', name: 'USD Coin', pair: 'USDCUSDT', category: 'Popular', precision: 4, defaultPrice: 1.0000, defaultChange: 0.01 },
  { symbol: 'SOL', name: 'Solana', pair: 'SOLUSDT', category: 'Layer 1', precision: 2, defaultPrice: 185.0, defaultChange: 2.1 },
  { symbol: 'BNB', name: 'BNB', pair: 'BNBUSDT', category: 'Popular', precision: 2, defaultPrice: 690, defaultChange: 1.2 },
  { symbol: 'XRP', name: 'XRP', pair: 'XRPUSDT', category: 'Popular', precision: 4, defaultPrice: 1.28, defaultChange: 2.1 },
  { symbol: 'DOGE', name: 'Dogecoin', pair: 'DOGEUSDT', category: 'Meme', precision: 4, defaultPrice: 0.145, defaultChange: 1.8 },
  { symbol: 'ADA', name: 'Cardano', pair: 'ADAUSDT', category: 'Layer 1', precision: 4, defaultPrice: 0.48, defaultChange: 0.5 },
  { symbol: 'AVAX', name: 'Avalanche', pair: 'AVAXUSDT', category: 'Layer 1', precision: 2, defaultPrice: 28.50, defaultChange: 1.4 },
  { symbol: 'TRX', name: 'TRON', pair: 'TRXUSDT', category: 'Layer 1', precision: 4, defaultPrice: 0.158, defaultChange: 0.5 },
  { symbol: 'MATIC', name: 'Polygon', pair: 'MATICUSDT', category: 'Layer 1', precision: 4, defaultPrice: 0.52, defaultChange: 1.1 },
  { symbol: 'DOT', name: 'Polkadot', pair: 'DOTUSDT', category: 'Layer 1', precision: 4, defaultPrice: 7.20, defaultChange: 0.8 },
  { symbol: 'LINK', name: 'Chainlink', pair: 'LINKUSDT', category: 'DeFi', precision: 2, defaultPrice: 16.80, defaultChange: 2.4 },
  { symbol: 'ATOM', name: 'Cosmos Hub', pair: 'ATOMUSDT', category: 'Layer 1', precision: 3, defaultPrice: 6.40, defaultChange: -0.4 },
  { symbol: 'SUI', name: 'Sui', pair: 'SUIUSDT', category: 'Layer 1', precision: 4, defaultPrice: 1.85, defaultChange: 3.2 },
  { symbol: 'NEAR', name: 'NEAR Protocol', pair: 'NEARUSDT', category: 'Layer 1', precision: 2, defaultPrice: 4.87, defaultChange: 1.6 },
  { symbol: 'LTC', name: 'Litecoin', pair: 'LTCUSDT', category: 'Popular', precision: 2, defaultPrice: 68.5, defaultChange: 0.6 },
  { symbol: 'UNI', name: 'Uniswap', pair: 'UNIUSDT', category: 'DeFi', precision: 2, defaultPrice: 7.85, defaultChange: 1.5 },
  { symbol: 'PEPE', name: 'Pepe', pair: 'PEPEUSDT', category: 'Meme', precision: 8, defaultPrice: 0.00000987, defaultChange: 4.1 },
  { symbol: 'SHIB', name: 'Shiba Inu', pair: 'SHIBUSDT', category: 'Meme', precision: 8, defaultPrice: 0.00001464, defaultChange: 2.4 },
  { symbol: 'APT', name: 'Aptos', pair: 'APTUSDT', category: 'Layer 1', precision: 2, defaultPrice: 8.12, defaultChange: 1.8 },
  { symbol: 'RENDER', name: 'Render', pair: 'RENDERUSDT', category: 'AI', precision: 2, defaultPrice: 5.75, defaultChange: 4.2 },
  { symbol: 'FET', name: 'Artificial Superintelligence', pair: 'FETUSDT', category: 'AI', precision: 4, defaultPrice: 1.25, defaultChange: 2.1 },
];

const REST_ENDPOINTS = [
  'https://api.binance.com/api/v3/ticker/24hr',
  'https://data-api.binance.vision/api/v3/ticker/24hr',
];

const WS_ENDPOINT = 'wss://stream.binance.com:9443/ws/!miniTicker@arr';

class MarketDataService {
  private static instance: MarketDataService;
  private cache: Map<string, CoinMarketData> = new Map();
  private subscribers: Set<() => void> = new Set();
  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;

  private constructor() {
    this.initFromLocalStorage();
    this.fetchInitialData();
    this.initWebSocket();
    this.startFallbackPolling();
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
          sparkline: this.generateSyntheticSparkline(def.defaultPrice, def.defaultChange),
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

  private generateSyntheticSparkline(price: number, changePercent: number): number[] {
    const points = 8;
    const result: number[] = [];
    const isUp = changePercent >= 0;
    const startPrice = price / (1 + changePercent / 100);
    const range = Math.abs(price - startPrice) || price * 0.02;

    for (let i = 0; i < points - 1; i++) {
      const progress = i / (points - 1);
      const trend = isUp ? startPrice + progress * range : startPrice - progress * range;
      const noise = (Math.sin(i * 1.4) + (Math.random() - 0.5) * 0.5) * (range * 0.4);
      result.push(Math.max(0.00000001, trend + noise));
    }
    result.push(price);
    return result;
  }

  public async fetchInitialData(): Promise<void> {
    // Exclude native ONXC from Binance query because Binance rejects unlisted symbols
    const externalPairs = OFFICIAL_COINS.filter((c) => c.symbol !== 'ONXC').map((c) => c.pair);
    const symbolsParam = encodeURIComponent(JSON.stringify(externalPairs));

    for (const baseUrl of REST_ENDPOINTS) {
      try {
        const res = await fetch(`${baseUrl}?symbols=${symbolsParam}`);
        if (!res.ok) continue;

        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          data.forEach((item: {
            symbol: string;
            lastPrice: string;
            priceChangePercent: string;
            highPrice: string;
            lowPrice: string;
            quoteVolume: string;
            volume: string;
            openPrice: string;
          }) => {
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
    await this.fetchNativeOnxcData();
  }

  private async fetchNativeOnxcData(): Promise<void> {
    try {
      const res = await fetch('/api/v1/market/ticker?symbol=ONXC-USDT');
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
    if (typeof window === 'undefined' || !window.WebSocket) return;

    try {
      if (this.ws) {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      }

      this.ws = new WebSocket(WS_ENDPOINT);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.notifySubscribers();
      };

      this.ws.onmessage = (event) => {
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

      this.ws.onclose = () => {
        this.isConnected = false;
        this.notifySubscribers();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.isConnected = false;
        this.ws?.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 12000);
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.initWebSocket();
    }, delay);
  }

  private startFallbackPolling(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    // Poll every 5 seconds as safety net
    this.pollTimer = setInterval(() => {
      if (!this.isConnected) {
        this.fetchInitialData();
      }
    }, 5000);
  }

  private updateFromTicker(pair: string, data: {
    lastPrice: string;
    priceChangePercent: string;
    highPrice: string;
    lowPrice: string;
    quoteVolume: string;
    volume: string;
    openPrice: string;
  }): void {
    const existing = this.cache.get(pair);
    const def = OFFICIAL_COINS.find((c) => c.pair === pair);
    if (!def) return;

    const newPrice = parseFloat(data.lastPrice) || (existing?.price ?? def.defaultPrice);
    const oldPrice = existing?.price ?? newPrice;
    const direction = newPrice > oldPrice ? 'up' : newPrice < oldPrice ? 'down' : existing?.direction;

    const high = parseFloat(data.highPrice) || newPrice * 1.02;
    const low = parseFloat(data.lowPrice) || newPrice * 0.98;
    const change = parseFloat(data.priceChangePercent) || 0;
    const quoteVol = parseFloat(data.quoteVolume) || 0;
    const baseVol = parseFloat(data.volume) || 0;

    let sparkline = existing?.sparkline ?? [];
    if (sparkline.length < 5) {
      sparkline = this.generateSyntheticSparkline(newPrice, change);
    } else {
      sparkline = [...sparkline.slice(1), newPrice];
    }

    this.cache.set(pair, {
      symbol: def.symbol,
      name: def.name,
      pair: def.pair,
      category: def.category,
      price: newPrice,
      change24h: change,
      high24h: high,
      low24h: low,
      volume24h: quoteVol,
      baseVolume24h: baseVol,
      precision: def.precision,
      sparkline,
      lastUpdate: Date.now(),
      direction,
    });
  }

  private updateFromMiniTicker(tick: { s: string; c: string; o: string; h: string; l: string; q: string; v: string }): void {
    const pair = tick.s;
    const existing = this.cache.get(pair);
    const def = OFFICIAL_COINS.find((c) => c.pair === pair);
    if (!existing || !def) return;

    const newPrice = parseFloat(tick.c);
    const oldPrice = existing.price;
    const direction = newPrice > oldPrice ? 'up' : newPrice < oldPrice ? 'down' : existing.direction;

    const open = parseFloat(tick.o);
    const change = open > 0 ? ((newPrice - open) / open) * 100 : existing.change24h;
    const high = Math.max(parseFloat(tick.h) || 0, existing.high24h);
    const low = Math.min(parseFloat(tick.l) || newPrice, existing.low24h);
    const quoteVol = parseFloat(tick.q) || existing.volume24h;
    const baseVol = parseFloat(tick.v) || existing.baseVolume24h;

    const sparkline = [...existing.sparkline.slice(1), newPrice];

    this.cache.set(pair, {
      ...existing,
      price: newPrice,
      change24h: change,
      high24h: high,
      low24h: low,
      volume24h: quoteVol,
      baseVolume24h: baseVol,
      sparkline,
      lastUpdate: Date.now(),
      direction,
    });
  }

  public subscribe(listener: () => void): () => void {
    this.subscribers.add(listener);
    return () => {
      this.subscribers.delete(listener);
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
          sparkline: this.generateSyntheticSparkline(def.defaultPrice, def.defaultChange),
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
