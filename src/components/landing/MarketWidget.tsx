import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMarketList } from '../../hooks/useMarketData';
import { CoinIcon } from '../common/CoinIcon';
import { Sparkline } from '../common/Sparkline';

type MarketTab = 'Popular' | 'Gainers' | 'Volume' | 'Layer 1' | 'Meme & AI';

export const MarketWidget: React.FC = () => {
  const { coins, isConnected, refresh } = useMarketList();
  const [activeTab, setActiveTab] = useState<MarketTab>('Popular');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Filter and sort coins based on active tab and search
  const displayedCoins = useMemo(() => {
    let list = [...coins];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return list.filter(
        (c) => c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
      );
    }

    switch (activeTab) {
      case 'Popular':
        // Top 7 popular market leaders
        return list.filter((c) => ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'SUI'].includes(c.symbol));

      case 'Gainers':
        // Sorted by highest 24h change
        return list.sort((a, b) => b.change24h - a.change24h).slice(0, 7);

      case 'Volume':
        // Sorted by highest 24h quote volume
        return list.sort((a, b) => b.volume24h - a.volume24h).slice(0, 7);

      case 'Layer 1':
        return list.filter((c) => c.category === 'Layer 1').slice(0, 7);

      case 'Meme & AI':
        return list.filter((c) => c.category === 'Meme' || c.category === 'AI').slice(0, 7);

      default:
        return list.slice(0, 7);
    }
  }, [coins, activeTab, searchQuery]);

  const formatPrice = (price: number, precision: number) => {
    return '$' + price.toLocaleString(undefined, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1_000_000_000) {
      return `$${(vol / 1_000_000_000).toFixed(2)}B`;
    }
    if (vol >= 1_000_000) {
      return `$${(vol / 1_000_000).toFixed(1)}M`;
    }
    return `$${(vol / 1_000).toFixed(0)}K`;
  };

  return (
    <div className="bg-bg-panel/90 border border-border/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl mb-6 relative overflow-hidden transition-all duration-300">
      {/* Decorative ambient background flare */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header with Tabs and Live Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-border/50 pb-3">
        {/* Category Tabs */}
        <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto no-scrollbar">
          {(['Popular', 'Gainers', 'Volume', 'Layer 1', 'Meme & AI'] as MarketTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSearchQuery('');
              }}
              className={`text-xs sm:text-sm font-semibold pb-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab && !searchQuery
                  ? 'text-brand-cyan border-brand-cyan drop-shadow-[0_0_8px_rgba(0,240,255,0.4)]'
                  : 'text-text-secondary border-transparent hover:text-text-primary'
              }`}
            >
              {tab === 'Gainers' ? '🚀 Top Gainers' : tab === 'Volume' ? '📊 Top Volume' : tab}
            </button>
          ))}
        </div>

        {/* Live Status Pill & All Markets link */}
        <div className="flex items-center space-x-3 shrink-0">
          <div
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border transition-colors ${
              isConnected
                ? 'bg-trade-green/10 border-trade-green/30 text-trade-green'
                : 'bg-trade-red/10 border-trade-red/30 text-trade-red'
            }`}
            title={isConnected ? 'Live WebSocket Feed Active' : 'Connecting to Live Market Feed'}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isConnected ? 'bg-trade-green animate-ping' : 'bg-trade-red'
              }`}
            />
            <span>{isConnected ? 'LIVE FEED' : 'SYNCING'}</span>
          </div>

          <Link
            to="/markets"
            className="text-xs font-semibold text-text-secondary hover:text-brand-yellow flex items-center transition-colors group"
          >
            View All <span className="ml-1 group-hover:translate-x-0.5 transition-transform">›</span>
          </Link>
        </div>
      </div>

      {/* Search Input Filter */}
      <div className="mb-4 relative">
        <span className="absolute inset-y-0 left-3 flex items-center text-text-secondary text-sm pointer-events-none">
          🔍
        </span>
        <input
          type="text"
          placeholder="Search coin by name or symbol (e.g. BTC, Solana)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-bg-base border border-border/80 rounded-xl pl-9 pr-4 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-yellow transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-3 flex items-center text-xs text-text-secondary hover:text-text-primary"
          >
            ✕
          </button>
        )}
      </div>

      {/* Table Headers */}
      <div className="grid grid-cols-12 text-[11px] font-semibold text-text-secondary/80 px-3 py-1.5 border-b border-border/30 uppercase tracking-wider">
        <span className="col-span-5 sm:col-span-4">Asset</span>
        <span className="col-span-4 sm:col-span-3 text-right">Last Price</span>
        <span className="hidden sm:block sm:col-span-2 text-center">24h Trend</span>
        <span className="col-span-3 sm:col-span-3 text-right">24h Change</span>
      </div>

      {/* Coins List */}
      <div className="flex flex-col divide-y divide-border/20 mt-1">
        {displayedCoins.length === 0 ? (
          <div className="py-8 text-center text-xs text-text-secondary">
            No matching crypto assets found for "{searchQuery}".
          </div>
        ) : (
          displayedCoins.map((coin) => {
            const isPositive = coin.change24h >= 0;

            return (
              <div
                key={coin.pair}
                onClick={() => navigate(`/trade?symbol=${coin.pair}`)}
                className="grid grid-cols-12 items-center px-3 py-3 rounded-xl hover:bg-bg-hover transition-all cursor-pointer group"
              >
                {/* Coin Icon & Info */}
                <div className="col-span-5 sm:col-span-4 flex items-center space-x-3">
                  <CoinIcon symbol={coin.symbol} size="sm" />
                  <div className="flex flex-col">
                    <span className="font-bold text-sm text-text-primary group-hover:text-brand-yellow transition-colors leading-tight">
                      {coin.symbol}
                    </span>
                    <span className="text-[11px] text-text-secondary/70 truncate max-w-[85px] sm:max-w-[120px] leading-tight">
                      {coin.name}
                    </span>
                  </div>
                </div>

                {/* Last Price */}
                <div className="col-span-4 sm:col-span-3 text-right">
                  <div className="font-semibold text-sm text-text-primary group-hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]">
                    {formatPrice(coin.price, coin.precision)}
                  </div>
                  <div className="text-[10px] text-text-secondary/60">
                    Vol: {formatVolume(coin.volume24h)}
                  </div>
                </div>

                {/* 24h Trend Sparkline */}
                <div className="hidden sm:flex sm:col-span-2 justify-center items-center">
                  <Sparkline data={coin.sparkline} isPositive={isPositive} width={75} height={26} />
                </div>

                {/* 24h Change Pill & Quick Trade Link */}
                <div className="col-span-3 sm:col-span-3 flex items-center justify-end space-x-2">
                  <div
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-transform group-hover:scale-105 inline-flex items-center space-x-0.5 ${
                      isPositive
                        ? 'bg-trade-green/15 text-trade-green border border-trade-green/30'
                        : 'bg-trade-red/15 text-trade-red border border-trade-red/30'
                    }`}
                  >
                    <span>{isPositive ? '+' : ''}</span>
                    <span>{coin.change24h.toFixed(2)}%</span>
                  </div>
                  <span className="hidden lg:inline-flex text-[11px] font-bold text-brand-cyan opacity-0 group-hover:opacity-100 transition-opacity">
                    Trade ›
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-[11px] text-text-secondary/70">
        <span>Real-time Binance institutional liquidity feed</span>
        <button
          onClick={refresh}
          className="hover:text-brand-yellow transition-colors cursor-pointer flex items-center gap-1"
        >
          <span>↻ Refresh</span>
        </button>
      </div>
    </div>
  );
};

export default MarketWidget;
