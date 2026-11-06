import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMarketList } from '../hooks/useMarketData';
import { CoinIcon } from '../components/common/CoinIcon';
import { Sparkline } from '../components/common/Sparkline';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { StudioBackdrop } from '../components/cinematic/StudioBackdrop';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { QuickSearchModal } from '../components/common/QuickSearchModal';
import { CoinDetailModal } from '../components/common/CoinDetailModal';
import { useLanguage } from '../hooks/useLanguage';

type CategoryFilter = 'All' | 'Popular' | 'Layer 1' | 'DeFi' | 'Meme' | 'AI';
type SortField = 'rank' | 'price' | 'change24h' | 'volume24h';
type SortOrder = 'asc' | 'desc';

export const MarketsPage: React.FC = () => {
  useDocumentTitle('Markets Overview');
  const { t } = useLanguage();
  const { coins, isConnected, refresh } = useMarketList();
  const { isAuthenticated, username, userEmail, logout } = useAuth();
  const displayName = username || (userEmail ? userEmail.split('@')[0] : 'Trader');
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('volume24h');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedCoinForModal, setSelectedCoinForModal] = useState<string | null>(null);

  // Global Ctrl+K / Cmd+K listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Compute market aggregate stats
  const totalVolume = useMemo(() => {
    return coins.reduce((acc, c) => acc + c.volume24h, 0);
  }, [coins]);

  const topGainer = useMemo(() => {
    if (!coins.length) return null;
    return [...coins].sort((a, b) => b.change24h - a.change24h)[0];
  }, [coins]);

  const topVolumeCoin = useMemo(() => {
    if (!coins.length) return null;
    return [...coins].sort((a, b) => b.volume24h - a.volume24h)[0];
  }, [coins]);

  // Filter and sort coins
  const filteredCoins = useMemo(() => {
    let result = [...coins];

    if (activeCategory !== 'All') {
      result = result.filter((c) => c.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.symbol.toLowerCase().includes(q) ||
          c.name.toLowerCase().split(' ').some((word) => word.startsWith(q)) ||
          (q.length >= 4 && c.name.toLowerCase().includes(q))
      );
    }

    result.sort((a, b) => {
      let diff = 0;
      if (sortField === 'price') diff = a.price - b.price;
      else if (sortField === 'change24h') diff = a.change24h - b.change24h;
      else if (sortField === 'volume24h') diff = a.volume24h - b.volume24h;

      return sortOrder === 'desc' ? -diff : diff;
    });

    return result;
  }, [coins, activeCategory, searchQuery, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const formatPrice = (p: number, precision: number) => {
    return '$' + p.toLocaleString(undefined, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1_000_000_000) return `$${(vol / 1_000_000_000).toFixed(2)}B`;
    if (vol >= 1_000_000) return `$${(vol / 1_000_000).toFixed(2)}M`;
    return `$${(vol / 1_000).toFixed(1)}K`;
  };

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col relative overflow-x-hidden selection:bg-brand-yellow selection:text-black">
      {/* Studio Lighting Backdrop */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.65} />

      {/* Top Navbar */}
      <header className="h-16 flex items-center px-6 justify-between shrink-0 relative z-20 backdrop-blur-md bg-bg-base/70 border-b border-border/40">
        <div className="flex items-center space-x-8">
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="full" size="sm" />
          </Link>

          <nav className="hidden lg:flex space-x-6">
            <Link to="/markets" className="text-sm font-semibold text-brand-yellow">Markets</Link>
            <Link to="/trade" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Trade</Link>
            <Link to="/futures" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Futures</Link>
            <Link to="/earn" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Earn</Link>
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <div
            className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase border ${
              isConnected
                ? 'bg-trade-green/10 border-trade-green/30 text-trade-green'
                : 'bg-trade-red/10 border-trade-red/30 text-trade-red'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-trade-green animate-ping' : 'bg-trade-red'}`} />
            <span>{isConnected ? 'LIVE FEED' : 'SYNCING'}</span>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <Link
                to="/trade"
                className="text-xs font-semibold bg-brand-yellow text-bg-panel px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors shadow-md"
              >
                Go to Terminal
              </Link>
              <div className="flex items-center space-x-2 bg-bg-hover/80 px-3 py-1.5 rounded-lg border border-border">
                <span className="text-xs font-medium">{displayName}</span>
              </div>
              <button
                onClick={logout}
                className="text-xs text-text-secondary hover:text-red-400 border border-border px-3 py-1.5 rounded transition-colors"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login" className="text-xs font-semibold bg-bg-hover px-4 py-2 rounded-lg hover:bg-border transition-colors">
                {t('nav.login')}
              </Link>
              <Link to="/register" className="text-xs font-semibold bg-brand-yellow text-bg-panel px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors shadow-md">
                {t('nav.register')}
              </Link>
            </div>
          )}

          <div className="flex items-center space-x-2 border-l border-border/60 pl-3">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-bg-panel/80 hover:bg-bg-hover border border-border text-xs text-text-secondary hover:text-text-primary transition-all cursor-pointer shadow-sm group"
              title="Search coins and pairs (Ctrl+K)"
            >
              <svg className="w-3.5 h-3.5 text-text-secondary group-hover:text-brand-yellow transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden sm:inline text-[11px] font-medium text-text-secondary">Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] font-mono rounded bg-bg-base border border-border text-text-secondary/70">
                ⌘K
              </kbd>
            </button>
            <LanguageSelector compact={false} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 relative z-10 flex flex-col space-y-8">
        
        {/* Market Overview Metrics Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 24h Total Volume */}
          <div className="bg-bg-panel/80 border border-border/70 rounded-2xl p-5 backdrop-blur-xl shadow-xl flex flex-col justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              24h Total Volume (Tracked)
            </span>
            <div className="text-2xl font-black text-text-primary mt-2">
              {formatVolume(totalVolume)}
            </div>
            <span className="text-[11px] text-text-secondary/70 mt-1">
              Across institutional orderbooks and spot liquidity
            </span>
          </div>

          {/* Card 2: Top Gainer */}
          {topGainer && (
            <div
              onClick={() => navigate(`/trade?symbol=${topGainer.pair}`)}
              className="bg-bg-panel/80 border border-border/70 rounded-2xl p-5 backdrop-blur-xl shadow-xl flex items-center justify-between cursor-pointer hover:border-trade-green/50 transition-all group"
            >
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Top Gainer (24h)
                </span>
                <div className="flex items-center space-x-2 mt-2">
                  <CoinIcon symbol={topGainer.symbol} size="sm" />
                  <span className="text-lg font-bold text-text-primary group-hover:text-brand-yellow transition-colors">
                    {topGainer.symbol}
                  </span>
                  <span className="text-xs text-trade-green font-bold px-2 py-0.5 rounded bg-trade-green/10 border border-trade-green/30">
                    +{topGainer.change24h.toFixed(2)}%
                  </span>
                </div>
                <span className="text-xs text-text-secondary mt-1">
                  {formatPrice(topGainer.price, topGainer.precision)}
                </span>
              </div>
              <Sparkline data={topGainer.sparkline} isPositive={true} width={90} height={36} />
            </div>
          )}

          {/* Card 3: Top Traded Pair */}
          {topVolumeCoin && (
            <div
              onClick={() => navigate(`/trade?symbol=${topVolumeCoin.pair}`)}
              className="bg-bg-panel/80 border border-border/70 rounded-2xl p-5 backdrop-blur-xl shadow-xl flex items-center justify-between cursor-pointer hover:border-brand-yellow/50 transition-all group"
            >
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Highest Liquidity Pair
                </span>
                <div className="flex items-center space-x-2 mt-2">
                  <CoinIcon symbol={topVolumeCoin.symbol} size="sm" />
                  <span className="text-lg font-bold text-text-primary group-hover:text-brand-yellow transition-colors">
                    {topVolumeCoin.symbol}/USDT
                  </span>
                </div>
                <span className="text-xs text-brand-yellow font-semibold mt-1">
                  Vol: {formatVolume(topVolumeCoin.volume24h)}
                </span>
              </div>
              <Sparkline data={topVolumeCoin.sparkline} isPositive={topVolumeCoin.change24h >= 0} width={90} height={36} />
            </div>
          )}
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
            {(['All', 'Popular', 'Layer 1', 'DeFi', 'Meme', 'AI'] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-brand-yellow text-bg-panel shadow-md'
                    : 'bg-bg-panel/60 border border-border/60 text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-3 flex items-center text-text-secondary text-sm pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search coin by name or symbol..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-panel/90 border border-border rounded-xl pl-9 pr-8 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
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
        </div>

        {/* Markets Table */}
        <div className="bg-bg-panel/90 border border-border/80 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-bg-base/80 border-b border-border/60 text-text-secondary uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">Asset</th>
                  <th
                    onClick={() => handleSort('price')}
                    className="py-3.5 px-4 text-right cursor-pointer hover:text-text-primary transition-colors select-none"
                  >
                    Last Price {sortField === 'price' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th
                    onClick={() => handleSort('change24h')}
                    className="py-3.5 px-4 text-right cursor-pointer hover:text-text-primary transition-colors select-none"
                  >
                    24h Change {sortField === 'change24h' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="py-3.5 px-4 text-right hidden md:table-cell">24h High / Low</th>
                  <th
                    onClick={() => handleSort('volume24h')}
                    className="py-3.5 px-4 text-right cursor-pointer hover:text-text-primary transition-colors select-none hidden sm:table-cell"
                  >
                    24h Volume {sortField === 'volume24h' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="py-3.5 px-4 text-center hidden lg:table-cell">24h Trend</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {filteredCoins.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-text-secondary text-sm">
                      No matching cryptocurrency assets found.
                    </td>
                  </tr>
                ) : (
                  filteredCoins.map((coin, index) => {
                    const isPositive = coin.change24h >= 0;

                    return (
                      <tr
                        key={coin.pair}
                        onClick={() => navigate(`/trade?symbol=${coin.pair}`)}
                        className="hover:bg-bg-hover/80 transition-colors cursor-pointer group"
                      >
                        <td className="py-4 px-4 text-text-secondary font-medium w-12">
                          {index + 1}
                        </td>

                        <td className="py-4 px-4">
                          <div
                            className="flex items-center space-x-3 cursor-pointer group/asset"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCoinForModal(coin.symbol);
                            }}
                            title={`Click to view in-depth intelligence about ${coin.name}`}
                          >
                            <CoinIcon symbol={coin.symbol} size="sm" />
                            <div className="flex flex-col">
                              <div className="flex items-center space-x-1.5">
                                <span className="font-bold text-sm text-text-primary group-hover/asset:text-brand-yellow transition-colors leading-tight">
                                  {coin.symbol}
                                </span>
                                <span className="text-[10px] text-text-secondary/60 group-hover/asset:text-brand-yellow font-normal">
                                  ℹ️
                                </span>
                              </div>
                              <span className="text-[11px] text-text-secondary/70 leading-tight">
                                {coin.name}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4 text-right font-semibold text-sm text-text-primary">
                          {formatPrice(coin.price, coin.precision)}
                        </td>

                        <td className="py-4 px-4 text-right">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${
                              isPositive
                                ? 'bg-trade-green/15 text-trade-green border border-trade-green/30'
                                : 'bg-trade-red/15 text-trade-red border border-trade-red/30'
                            }`}
                          >
                            {isPositive ? '+' : ''}
                            {coin.change24h.toFixed(2)}%
                          </span>
                        </td>

                        <td className="py-4 px-4 text-right hidden md:table-cell text-text-secondary font-medium">
                          <div>{formatPrice(coin.high24h, coin.precision)}</div>
                          <div className="text-[10px] text-text-secondary/50">
                            {formatPrice(coin.low24h, coin.precision)}
                          </div>
                        </td>

                        <td className="py-4 px-4 text-right hidden sm:table-cell text-text-primary font-medium">
                          {formatVolume(coin.volume24h)}
                        </td>

                        <td className="py-4 px-4 text-center hidden lg:table-cell">
                          <div className="flex justify-center">
                            <Sparkline data={coin.sparkline} isPositive={isPositive} width={80} height={28} />
                          </div>
                        </td>

                        <td className="py-4 px-4 text-center w-36" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center space-x-1.5">
                            <button
                              onClick={() => setSelectedCoinForModal(coin.symbol)}
                              className="px-2.5 py-1.5 rounded-lg bg-bg-hover hover:bg-border text-text-primary border border-border/80 font-bold text-xs transition-all cursor-pointer"
                              title={`View in-depth intelligence about ${coin.name}`}
                            >
                              About
                            </button>
                            <Link
                              to={`/trade?symbol=${coin.pair}`}
                              className="px-3 py-1.5 rounded-lg bg-brand-yellow/15 text-brand-yellow border border-brand-yellow/30 font-bold text-xs hover:bg-brand-yellow hover:text-bg-panel transition-all"
                            >
                              Trade
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-border/40 flex items-center justify-between text-xs text-text-secondary">
            <span>Showing {filteredCoins.length} institutional market assets</span>
            <button
              onClick={refresh}
              className="hover:text-brand-yellow transition-colors cursor-pointer flex items-center gap-1 font-semibold"
            >
              <span>↻ Refresh Live Feeds</span>
            </button>
          </div>
        </div>

      </main>

      {/* Global Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* In-Depth Coin Detail Modal */}
      <CoinDetailModal
        isOpen={!!selectedCoinForModal}
        onClose={() => setSelectedCoinForModal(null)}
        symbol={selectedCoinForModal || 'BTC'}
      />
    </div>
  );
};

export default MarketsPage;
