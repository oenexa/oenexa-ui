import { useState, useEffect, useMemo, useCallback } from 'react';
import type { RealCoin, QuoteCurrency } from '../services/marketTypes';
import { realMarketService } from '../services/realMarketService';
import { binanceWsService } from '../services/binanceWsService';

const FAVORITES_STORAGE_KEY = 'oenexa_favorite_coins';

export const useRealMarketData = () => {
  const [coins, setCoins] = useState<RealCoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<QuoteCurrency>('USD');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? new Set(JSON.parse(saved)) : new Set(['BTC', 'ETH', 'SOL', 'XRP', 'BNB']);
    } catch {
      return new Set(['BTC', 'ETH', 'SOL', 'XRP', 'BNB']);
    }
  });

  const [sortField, setSortField] = useState<'market_cap_rank' | 'current_price' | 'price_change_percentage_24h' | 'total_volume'>('market_cap_rank');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  // Initial and periodic fetch from Tier-1 REST API
  const loadMarketData = useCallback(async () => {
    try {
      setError(null);
      const data = await realMarketService.getTopCoins(currency);
      setCoins(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load real market data');
    } finally {
      setLoading(false);
    }
  }, [currency]);

  useEffect(() => {
    loadMarketData();
    const interval = setInterval(loadMarketData, 30_000);
    return () => clearInterval(interval);
  }, [loadMarketData]);

  // Connect to Binance Public WebSocket for sub-second price ticks
  useEffect(() => {
    const unsubscribe = binanceWsService.subscribeAllTickers((tick) => {
      setCoins((prevCoins) => {
        if (!prevCoins || prevCoins.length === 0) return prevCoins;
        let modified = false;

        const next = prevCoins.map((coin) => {
          const usdtPair = `${coin.symbol}USDT`;
          if (tick.symbol === usdtPair) {
            modified = true;
            const priceEur = tick.price * realMarketService.getEurRate();
            return {
              ...coin,
              current_price: currency === 'USD' ? tick.price : priceEur,
              current_price_eur: priceEur,
              price_change_percentage_24h: tick.change24h,
              high_24h: currency === 'USD' ? tick.high : tick.high * realMarketService.getEurRate(),
              low_24h: currency === 'USD' ? tick.low : tick.low * realMarketService.getEurRate(),
              total_volume: tick.volume,
              last_updated: new Date().toISOString(),
            };
          }
          return coin;
        });

        return modified ? next : prevCoins;
      });
    });

    return () => unsubscribe();
  }, [currency]);

  const toggleFavorite = useCallback((symbol: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) {
        next.delete(symbol);
      } else {
        next.add(symbol);
      }
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  const handleSort = useCallback((field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'market_cap_rank' ? 'asc' : 'desc');
    }
  }, [sortField]);

  // Filtered and sorted coins
  const filteredCoins = useMemo(() => {
    let result = [...coins];

    if (onlyFavorites) {
      result = result.filter((c) => favorites.has(c.symbol));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      const valA = a[sortField] ?? 0;
      const valB = b[sortField] ?? 0;
      if (sortDirection === 'asc') {
        return valA > valB ? 1 : -1;
      }
      return valA < valB ? 1 : -1;
    });

    return result;
  }, [coins, onlyFavorites, favorites, searchQuery, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredCoins.length / pageSize));
  const paginatedCoins = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCoins.slice(start, start + pageSize);
  }, [filteredCoins, currentPage, pageSize]);

  return {
    coins,
    filteredCoins,
    paginatedCoins,
    loading,
    error,
    currency,
    setCurrency,
    searchQuery,
    setSearchQuery,
    onlyFavorites,
    setOnlyFavorites,
    favorites,
    toggleFavorite,
    sortField,
    sortDirection,
    handleSort,
    currentPage,
    setCurrentPage,
    totalPages,
    refresh: loadMarketData,
  };
};

export default useRealMarketData;
