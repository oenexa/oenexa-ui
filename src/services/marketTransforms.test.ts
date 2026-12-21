import { describe, expect, it } from 'vitest';
import type { CoinMarketData } from './marketCatalog';
import {
  createMiniTickerMarketData,
  createTickerMarketData,
  generateSyntheticSparkline,
} from './marketTransforms';

const existingCoin: CoinMarketData = {
  symbol: 'BTC',
  name: 'Bitcoin',
  pair: 'BTCUSDT',
  category: 'Popular',
  price: 100,
  change24h: 2,
  high24h: 105,
  low24h: 95,
  volume24h: 500,
  baseVolume24h: 5,
  precision: 2,
  sparkline: [93, 94, 95, 96, 97, 98, 99, 100],
  lastUpdate: 1,
  direction: 'up',
};

describe('market data transforms', () => {
  it('Given a rising market, When a sparkline is generated, Then it ends at the current price', () => {
    // Given
    const price = 100;

    // When
    const sparkline = generateSyntheticSparkline(price, 10, () => 0.5);

    // Then
    expect(sparkline).toHaveLength(8);
    expect(sparkline.at(-1)).toBe(price);
    expect(sparkline.every((point) => point > 0)).toBe(true);
  });

  it('Given a falling or flat market, When a sparkline is generated, Then its points remain positive', () => {
    // Given
    const random = () => 0.5;

    // When
    const falling = generateSyntheticSparkline(100, -10, random);
    const flat = generateSyntheticSparkline(100, 0, random);

    // Then
    expect(falling.every((point) => point > 0)).toBe(true);
    expect(flat.every((point) => point > 0)).toBe(true);
  });

  it('Given a known pair, When a valid ticker arrives, Then current values replace the baseline', () => {
    // Given
    const data = {
      lastPrice: '101',
      priceChangePercent: '1',
      highPrice: '104',
      lowPrice: '98',
      quoteVolume: '900',
      volume: '9',
      openPrice: '100',
    };

    // When
    const result = createTickerMarketData('BTCUSDT', data, undefined, 123, () => 0.5);

    // Then
    expect(result).toMatchObject({
      symbol: 'BTC',
      price: 101,
      high24h: 104,
      low24h: 98,
      change24h: 1,
      volume24h: 900,
      baseVolume24h: 9,
      lastUpdate: 123,
    });
    expect(result?.sparkline).toHaveLength(8);
  });

  it('Given an unknown pair, When a ticker arrives, Then no market record is created', () => {
    // Given
    const data = {
      lastPrice: '101',
      priceChangePercent: '1',
      highPrice: '104',
      lowPrice: '98',
      quoteVolume: '900',
      volume: '9',
      openPrice: '100',
    };

    // When
    const result = createTickerMarketData('UNKNOWNUSDT', data, undefined, 123, () => 0.5);

    // Then
    expect(result).toBeUndefined();
  });

  it('Given an existing pair, When a lower price arrives, Then direction and fallback metrics update safely', () => {
    // Given
    const data = {
      lastPrice: '90',
      priceChangePercent: '0',
      highPrice: '0',
      lowPrice: '0',
      quoteVolume: 'invalid',
      volume: '0',
      openPrice: '100',
    };

    // When
    const result = createTickerMarketData('BTCUSDT', data, existingCoin, 456, () => 0.5);

    // Then
    expect(result).toMatchObject({
      price: 90,
      direction: 'down',
      high24h: 91.8,
      low24h: 88.2,
      change24h: 0,
      volume24h: 0,
      baseVolume24h: 0,
      lastUpdate: 456,
    });
    expect(result?.sparkline).toHaveLength(8);
  });

  it('Given a ticker at the same price, When it is applied, Then the previous direction remains', () => {
    // Given
    const data = {
      lastPrice: '100',
      priceChangePercent: '2',
      highPrice: '105',
      lowPrice: '95',
      quoteVolume: '500',
      volume: '5',
      openPrice: '98',
    };

    // When
    const result = createTickerMarketData('BTCUSDT', data, existingCoin, 789, () => 0.5);

    // Then
    expect(result?.direction).toBe('up');
    expect(result?.sparkline).toEqual([...existingCoin.sparkline.slice(1), 100]);
  });

  it('Given an unknown or uncached pair, When a mini ticker arrives, Then no record is returned', () => {
    // Given
    const tick = { s: 'BTCUSDT', c: '101', o: '100', h: '102', l: '99', q: '20', v: '2' };

    // When
    const uncached = createMiniTickerMarketData(tick, undefined, 99);
    const unknown = createMiniTickerMarketData({ ...tick, s: 'UNKNOWNUSDT' }, existingCoin, 99);

    // Then
    expect(uncached).toBeUndefined();
    expect(unknown).toBeUndefined();
  });

  it('Given an active pair, When a rising mini ticker arrives, Then price and market ranges update', () => {
    // Given
    const tick = { s: 'BTCUSDT', c: '110', o: '100', h: '108', l: '97', q: '700', v: '7' };

    // When
    const result = createMiniTickerMarketData(tick, existingCoin, 987);

    // Then
    expect(result).toMatchObject({
      price: 110,
      direction: 'up',
      change24h: 10,
      high24h: 108,
      low24h: 95,
      volume24h: 700,
      baseVolume24h: 7,
      lastUpdate: 987,
    });
    expect(result?.sparkline).toEqual([...existingCoin.sparkline.slice(1), 110]);
  });

  it('Given a zero open and unchanged price, When a mini ticker arrives, Then prior change and direction are preserved', () => {
    // Given
    const tick = { s: 'BTCUSDT', c: '100', o: '0', h: '0', l: '0', q: '0', v: '0' };

    // When
    const result = createMiniTickerMarketData(tick, existingCoin, 111);

    // Then
    expect(result).toMatchObject({
      price: 100,
      direction: 'up',
      change24h: existingCoin.change24h,
      high24h: existingCoin.high24h,
      low24h: existingCoin.low24h,
      volume24h: existingCoin.volume24h,
      baseVolume24h: existingCoin.baseVolume24h,
      lastUpdate: 111,
    });
  });
});
