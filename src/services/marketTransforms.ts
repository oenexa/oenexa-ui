import { OFFICIAL_COINS, type CoinDefinition, type CoinMarketData } from './marketCatalog';

export interface TickerSnapshot {
  lastPrice: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  quoteVolume: string;
  volume: string;
  openPrice: string;
}

export interface MiniTickerSnapshot {
  s: string;
  c: string;
  o: string;
  h: string;
  l: string;
  q: string;
  v: string;
}

export function generateSyntheticSparkline(
  price: number,
  changePercent: number,
  random: () => number = Math.random
): number[] {
  const points = 8;
  const result: number[] = [];
  const isUp = changePercent >= 0;
  const startPrice = price / (1 + changePercent / 100);
  const range = Math.abs(price - startPrice) || price * 0.02;

  for (let i = 0; i < points - 1; i++) {
    const progress = i / (points - 1);
    const trend = isUp ? startPrice + progress * range : startPrice - progress * range;
    const noise = (Math.sin(i * 1.4) + (random() - 0.5) * 0.5) * (range * 0.4);
    result.push(Math.max(0.00000001, trend + noise));
  }
  result.push(price);
  return result;
}

export function createTickerMarketData(
  pair: string,
  data: TickerSnapshot,
  existing?: CoinMarketData,
  now: number = Date.now(),
  random: () => number = Math.random
): CoinMarketData | undefined {
  const definition = OFFICIAL_COINS.find((coin) => coin.pair === pair);
  if (!definition) return undefined;

  const price = parseFloat(data.lastPrice) || (existing?.price ?? definition.defaultPrice);
  const oldPrice = existing?.price ?? price;
  const direction = price > oldPrice ? 'up' : price < oldPrice ? 'down' : existing?.direction;
  const high = parseFloat(data.highPrice) || price * 1.02;
  const low = parseFloat(data.lowPrice) || price * 0.98;
  const change = parseFloat(data.priceChangePercent) || 0;
  const quoteVolume = parseFloat(data.quoteVolume) || 0;
  const baseVolume = parseFloat(data.volume) || 0;
  const sparkline = existing && existing.sparkline.length >= 5
    ? [...existing.sparkline.slice(1), price]
    : generateSyntheticSparkline(price, change, random);

  return {
    symbol: definition.symbol,
    name: definition.name,
    pair: definition.pair,
    category: definition.category,
    price,
    change24h: change,
    high24h: high,
    low24h: low,
    volume24h: quoteVolume,
    baseVolume24h: baseVolume,
    precision: definition.precision,
    sparkline,
    lastUpdate: now,
    direction,
  };
}

export function createMiniTickerMarketData(
  tick: MiniTickerSnapshot,
  existing?: CoinMarketData,
  now: number = Date.now()
): CoinMarketData | undefined {
  const definition: CoinDefinition | undefined = OFFICIAL_COINS.find((coin) => coin.pair === tick.s);
  if (!existing || !definition) return undefined;

  const price = parseFloat(tick.c);
  const direction = price > existing.price ? 'up' : price < existing.price ? 'down' : existing.direction;
  const open = parseFloat(tick.o);
  const change = open > 0 ? ((price - open) / open) * 100 : existing.change24h;
  const high = Math.max(parseFloat(tick.h) || 0, existing.high24h);
  const low = Math.min(parseFloat(tick.l) || price, existing.low24h);
  const quoteVolume = parseFloat(tick.q) || existing.volume24h;
  const baseVolume = parseFloat(tick.v) || existing.baseVolume24h;

  return {
    ...existing,
    price,
    change24h: change,
    high24h: high,
    low24h: low,
    volume24h: quoteVolume,
    baseVolume24h: baseVolume,
    sparkline: [...existing.sparkline.slice(1), price],
    lastUpdate: now,
    direction,
  };
}
