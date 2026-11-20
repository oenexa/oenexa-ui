import React, { useState, useEffect } from 'react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import { GlobalIndexTickerStrip } from '../components/markets/GlobalIndexTickerStrip';
import MarketOverviewCards from '../components/markets/MarketOverviewCards';
import { MacroEconomicCalendar } from '../components/markets/MacroEconomicCalendar';
import RealCoinsTable from '../components/markets/RealCoinsTable';
import CoinDetailsDrawer from '../components/markets/CoinDetailsDrawer';
import QuickSearchModal from '../components/common/QuickSearchModal';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { useRealMarketData } from '../hooks/useRealMarketData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { RealCoin } from '../services/marketTypes';

export const MarketsPage: React.FC = () => {
  useDocumentTitle('Live Cryptocurrency Markets & Screener · OENEXA');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedDetailsCoin, setSelectedDetailsCoin] = useState<RealCoin | null>(null);

  const market = useRealMarketData();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        coins={market.coins}
      />

      <CoinDetailsDrawer
        isOpen={Boolean(selectedDetailsCoin)}
        coin={selectedDetailsCoin}
        onClose={() => setSelectedDetailsCoin(null)}
      />

      <GlobalHeader
        onOpenSearch={() => setIsSearchOpen(true)}
        currency={market.currency}
        onCurrencyChange={market.setCurrency}
      />

      {/* Global Real-Time Index Ticker Strip */}
      <GlobalIndexTickerStrip />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
            Live Cryptocurrency Markets
          </h1>
          <p className="text-xs sm:text-sm text-[#848E9C] mt-1">
            Real-time market depth, streaming 24h metrics, and institutional spot execution rates.
          </p>
        </div>

        {/* 4 Real-Data Market Overview Cards */}
        <MarketOverviewCards coins={market.coins} />

        {/* Macroeconomic Sensitivity Strip */}
        <MacroEconomicCalendar />

        {/* Interactive Real Coin Screener Table */}
        <RealCoinsTable
          coins={market.paginatedCoins}
          loading={market.loading}
          currency={market.currency}
          onSelectCurrency={market.setCurrency}
          searchQuery={market.searchQuery}
          onSearchChange={market.setSearchQuery}
          onlyFavorites={market.onlyFavorites}
          onToggleOnlyFavorites={() => market.setOnlyFavorites((prev) => !prev)}
          favorites={market.favorites}
          onToggleFavorite={market.toggleFavorite}
          onSelectDetails={(c) => setSelectedDetailsCoin(c)}
          currentPage={market.currentPage}
          totalPages={market.totalPages}
          onPageChange={market.setCurrentPage}
        />
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default MarketsPage;
