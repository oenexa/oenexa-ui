import { useEffect, useState, useCallback, useRef } from 'react';
import { marketService, type CoinMarketData } from '../services/marketService';

export interface MarketData {
  price: number;
  change: string;
}

export const useMarketData = (assetOrPair: string = 'BTC') => {
  const [ticker, setTicker] = useState<CoinMarketData | undefined>(() =>
    marketService.getCoin(assetOrPair)
  );
  const [isConnected, setIsConnected] = useState<boolean>(() => marketService.getIsConnected());
  const [priceFlash, setPriceFlash] = useState<'up' | 'down' | null>(null);
  const prevPriceRef = useRef<number | undefined>(ticker?.price);

  useEffect(() => {
    // Initial sync
    const current = marketService.getCoin(assetOrPair);
    setTicker(current);
    prevPriceRef.current = current?.price;

    const unsubscribe = marketService.subscribe(() => {
      const updated = marketService.getCoin(assetOrPair);
      setIsConnected(marketService.getIsConnected());

      if (updated) {
        if (prevPriceRef.current !== undefined && updated.price !== prevPriceRef.current) {
          setPriceFlash(updated.price > prevPriceRef.current ? 'up' : 'down');
          setTimeout(() => setPriceFlash(null), 600);
        }
        prevPriceRef.current = updated.price;
        setTicker(updated);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [assetOrPair]);

  // Backward compatible shape for existing components
  const data: MarketData | null = ticker
    ? {
        price: ticker.price,
        change: `${ticker.change24h >= 0 ? '+' : ''}${ticker.change24h.toFixed(2)}%`,
      }
    : null;

  const formatPrice = useCallback(
    (p?: number, precision?: number) => {
      const val = p ?? ticker?.price ?? 0;
      const prec = precision ?? ticker?.precision ?? 2;
      return '$' + val.toLocaleString(undefined, {
        minimumFractionDigits: prec,
        maximumFractionDigits: prec,
      });
    },
    [ticker]
  );

  return {
    data,
    ticker,
    isConnected,
    price: ticker?.price ?? 0,
    change: data?.change ?? '+0.00%',
    high: ticker?.high24h ?? 0,
    low: ticker?.low24h ?? 0,
    volume: ticker?.volume24h ?? 0,
    baseVolume: ticker?.baseVolume24h ?? 0,
    direction: ticker?.direction,
    priceFlash,
    formatPrice,
  };
};

export const useMarketList = () => {
  const [coins, setCoins] = useState<CoinMarketData[]>(() => marketService.getCoins());
  const [isConnected, setIsConnected] = useState<boolean>(() => marketService.getIsConnected());

  useEffect(() => {
    const unsubscribe = marketService.subscribe(() => {
      setCoins(marketService.getCoins());
      setIsConnected(marketService.getIsConnected());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const refresh = useCallback(() => {
    marketService.fetchInitialData();
  }, []);

  return {
    coins,
    isConnected,
    refresh,
  };
};

export default useMarketData;
