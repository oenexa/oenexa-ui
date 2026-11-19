import type { OrderBookLevel, RecentTradeItem } from './marketTypes';

type TickerCallback = (update: { symbol: string; price: number; change24h: number; high: number; low: number; volume: number }) => void;
type DepthCallback = (depth: { bids: OrderBookLevel[]; asks: OrderBookLevel[] }) => void;
type TradeCallback = (trade: RecentTradeItem) => void;

class BinanceWsService {
  private tickerWs: WebSocket | null = null;
  private pairWs: WebSocket | null = null;
  private tickerListeners: Set<TickerCallback> = new Set();
  private depthListeners: Set<DepthCallback> = new Set();
  private tradeListeners: Set<TradeCallback> = new Set();
  private currentPair: string | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  /**
   * Subscribe to global multi-ticker stream for real-time prices across all markets
   */
  public subscribeAllTickers(cb: TickerCallback): () => void {
    this.tickerListeners.add(cb);
    if (!this.tickerWs || this.tickerWs.readyState === WebSocket.CLOSED) {
      this.initTickerWs();
    }

    return () => {
      this.tickerListeners.delete(cb);
      if (this.tickerListeners.size === 0 && this.tickerWs) {
        this.tickerWs.close();
        this.tickerWs = null;
      }
    };
  }

  private initTickerWs(): void {
    try {
      this.tickerWs = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr');
      this.tickerWs.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (Array.isArray(data)) {
            data.forEach((item: any) => {
              if (item.s && item.c) {
                const price = parseFloat(item.c);
                const open = parseFloat(item.o);
                const high = parseFloat(item.h);
                const low = parseFloat(item.l);
                const volume = parseFloat(item.q);
                const change24h = open > 0 ? ((price - open) / open) * 100 : 0;

                const payload = {
                  symbol: item.s,
                  price,
                  change24h,
                  high,
                  low,
                  volume,
                };

                this.tickerListeners.forEach((listener) => listener(payload));
              }
            });
          }
        } catch {
          // Ignore parse errors
        }
      };

      this.tickerWs.onerror = () => {
        if (this.tickerWs) this.tickerWs.close();
      };

      this.tickerWs.onclose = () => {
        if (this.tickerListeners.size > 0) {
          setTimeout(() => this.initTickerWs(), 3000);
        }
      };
    } catch (e) {
      console.warn('Binance Ticker WS connection error:', e);
    }
  }

  /**
   * Subscribe to specific pair streams (Orderbook depth & live trades)
   */
  public subscribePair(
    pairSymbol: string,
    onDepth: DepthCallback,
    onTrade: TradeCallback
  ): () => void {
    const formatted = pairSymbol.toLowerCase().replace(/[^a-z0-9]/g, '');
    const streamName = `${formatted}@depth20@100ms/${formatted}@trade`;

    this.depthListeners.add(onDepth);
    this.tradeListeners.add(onTrade);

    if (this.currentPair !== formatted) {
      if (this.pairWs) {
        this.pairWs.close();
        this.pairWs = null;
      }
      this.currentPair = formatted;
      this.initPairWs(streamName);
    }

    return () => {
      this.depthListeners.delete(onDepth);
      this.tradeListeners.delete(onTrade);
      if (this.depthListeners.size === 0 && this.tradeListeners.size === 0 && this.pairWs) {
        this.pairWs.close();
        this.pairWs = null;
        this.currentPair = null;
      }
    };
  }

  private initPairWs(streamCombined: string): void {
    try {
      this.pairWs = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streamCombined}`);

      this.pairWs.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const stream = payload.stream;
          const data = payload.data;

          if (stream?.includes('@depth')) {
            let bidTotal = 0;
            const bids: OrderBookLevel[] = (data.bids || []).slice(0, 15).map((b: string[]) => {
              const price = parseFloat(b[0]);
              const amount = parseFloat(b[1]);
              bidTotal += amount;
              return { price, amount, total: bidTotal };
            });

            let askTotal = 0;
            const asks: OrderBookLevel[] = (data.asks || []).slice(0, 15).map((a: string[]) => {
              const price = parseFloat(a[0]);
              const amount = parseFloat(a[1]);
              askTotal += amount;
              return { price, amount, total: askTotal };
            });

            this.depthListeners.forEach((l) => l({ bids, asks }));
          } else if (stream?.includes('@trade')) {
            const tradeItem: RecentTradeItem = {
              id: String(data.t || Math.random()),
              price: parseFloat(data.p),
              amount: parseFloat(data.q),
              time: data.T || Date.now(),
              side: data.m ? 'sell' : 'buy', // In Binance WS: m=true means buyer is maker => taker is seller
            };

            this.tradeListeners.forEach((l) => l(tradeItem));
          }
        } catch {
          // Ignore
        }
      };

      this.pairWs.onerror = () => {
        if (this.pairWs) this.pairWs.close();
      };

      this.pairWs.onclose = () => {
        if (this.currentPair && (this.depthListeners.size > 0 || this.tradeListeners.size > 0)) {
          if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
          this.reconnectTimer = setTimeout(() => {
            if (this.currentPair) {
              const streamName = `${this.currentPair}@depth20@100ms/${this.currentPair}@trade`;
              this.initPairWs(streamName);
            }
          }, 2500);
        }
      };
    } catch (e) {
      console.warn('Binance Pair WS connection error:', e);
    }
  }
}

export const binanceWsService = new BinanceWsService();
export default binanceWsService;
