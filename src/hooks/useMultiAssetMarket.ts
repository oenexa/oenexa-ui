import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  type MultiAssetItem,
  type AssetCategory,
  type MarketType,
  INITIAL_MULTI_ASSET_DATA,
} from '../services/multiAssetMarketData';

export const useMultiAssetMarket = () => {
  const [items, setItems] = useState<MultiAssetItem[]>(INITIAL_MULTI_ASSET_DATA);
  const [activeCategory, setActiveCategory] = useState<AssetCategory>('Crypto');
  const [activeMarketType, setActiveMarketType] = useState<MarketType | 'All'>('Spot');
  const [quoteFilter, setQuoteFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['BTCUSDT', 'TSLAonUSDT', 'DNYUSDT', 'XAUUSD']));
  const [selectedAsset, setSelectedAsset] = useState<MultiAssetItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [sortField, setSortField] = useState<'price' | 'change24h' | 'volumeQuote' | 'symbol'>('volumeQuote');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastFlashingSymbol, setLastFlashingSymbol] = useState<{ symbol: string; dir: 'up' | 'down' } | null>(null);

  // Simulated sub-second tick engine (500ms jitter)
  useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) => {
        const randomIndex = Math.floor(Math.random() * prev.length);
        const target = prev[randomIndex];
        // Jitter by +/- 0.04%
        const deltaPct = (Math.random() - 0.48) * 0.08;
        const newPrice = Number((target.price * (1 + deltaPct / 100)).toFixed(target.price < 10 ? 4 : 2));
        const newPriceEur = Number((target.priceEur * (1 + deltaPct / 100)).toFixed(target.priceEur < 10 ? 4 : 2));
        const dir = deltaPct >= 0 ? 'up' : 'down';

        setLastFlashingSymbol({ symbol: target.symbol, dir });
        setTimeout(() => setLastFlashingSymbol(null), 400);

        const updated = [...prev];
        updated[randomIndex] = {
          ...target,
          price: newPrice,
          priceEur: newPriceEur,
          change24h: Number((target.change24h + deltaPct * 0.1).toFixed(2)),
          sparkline: [...target.sparkline.slice(1), newPrice],
        };
        return updated;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  const toggleFavorite = useCallback((symbol: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) {
        next.delete(symbol);
      } else {
        next.add(symbol);
      }
      return next;
    });
  }, []);

  const openDetails = useCallback((item: MultiAssetItem) => {
    setSelectedAsset(item);
    setIsDrawerOpen(true);
  }, []);

  const closeDetails = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    let result = items.filter((item) => item.category === activeCategory);

    if (activeMarketType !== 'All') {
      result = result.filter((item) => item.marketType === activeMarketType);
    }

    if (quoteFilter !== 'All') {
      result = result.filter((item) => item.quote === quoteFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.base.toLowerCase().includes(q) ||
          item.sector.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'price') comparison = a.price - b.price;
      else if (sortField === 'change24h') comparison = a.change24h - b.change24h;
      else if (sortField === 'volumeQuote') comparison = a.volumeQuote - b.volumeQuote;
      else if (sortField === 'symbol') comparison = a.symbol.localeCompare(b.symbol);

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [items, activeCategory, activeMarketType, quoteFilter, searchQuery, sortField, sortDirection]);

  const itemsPerPage = 8;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage, itemsPerPage]);

  return {
    items,
    filteredItems,
    paginatedItems,
    activeCategory,
    setActiveCategory: (cat: AssetCategory) => {
      setActiveCategory(cat);
      setCurrentPage(1);
    },
    activeMarketType,
    setActiveMarketType: (type: MarketType | 'All') => {
      setActiveMarketType(type);
      setCurrentPage(1);
    },
    quoteFilter,
    setQuoteFilter: (q: string) => {
      setQuoteFilter(q);
      setCurrentPage(1);
    },
    searchQuery,
    setSearchQuery: (s: string) => {
      setSearchQuery(s);
      setCurrentPage(1);
    },
    favorites,
    toggleFavorite,
    selectedAsset,
    isDrawerOpen,
    openDetails,
    closeDetails,
    sortField,
    sortDirection,
    setSort: (field: typeof sortField) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('desc');
      }
    },
    currentPage,
    setCurrentPage,
    totalPages,
    lastFlashingSymbol,
  };
};

export default useMultiAssetMarket;
