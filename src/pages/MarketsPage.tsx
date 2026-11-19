import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import GlobalHeader from '../components/navigation/GlobalHeader';
import GlobalIndexTickerStrip from '../components/markets/GlobalIndexTickerStrip';
import MarketOverviewCards from '../components/markets/MarketOverviewCards';
import MarketsTable from '../components/markets/MarketsTable';
import AssetDetailsDrawer from '../components/markets/AssetDetailsDrawer';
import MacroEconomicCalendar from '../components/markets/MacroEconomicCalendar';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { QuickSearchModal } from '../components/common/QuickSearchModal';
import { useMultiAssetMarket } from '../hooks/useMultiAssetMarket';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { AssetCategory } from '../services/multiAssetMarketData';

export const MarketsPage: React.FC = () => {
  useDocumentTitle('Multi-Asset Markets Screener · OENEXA Global Exchange');
  const [searchParams] = useSearchParams();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const market = useMultiAssetMarket();

  // Handle URL category query param ?category=Stocks etc.
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat && ['Crypto', 'Stocks', 'Commodities', 'Indices', 'Forex', 'Onchain'].includes(cat)) {
      market.setActiveCategory(cat as AssetCategory);
    }
  }, [searchParams]);

  // Global Ctrl+K / Cmd+K shortcut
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
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans overflow-x-hidden relative selection:bg-[#00F0FF] selection:text-black">
      {/* Quick Search Modal */}
      <QuickSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Global Header & Navigation */}
      <GlobalHeader onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Top Global Index Ticker Strip */}
      <GlobalIndexTickerStrip />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 relative z-10">
        {/* Header Hero Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <div className="text-[11px] font-bold text-[#00F0FF] uppercase tracking-wider">
              Real-Time Institutional Screener
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5">
              Markets Overview & Multi-Asset Screener
            </h1>
          </div>

          <div className="text-xs text-[#848E9C] font-mono">
            <span>Aggregating 7 Venues · </span>
            <strong className="text-emerald-400">0.72ms Tick Latency</strong>
          </div>
        </div>

        {/* 4-Card Market Overview Grid */}
        <MarketOverviewCards />

        {/* Comprehensive Multi-Asset Market Screener Table */}
        <MarketsTable
          items={market.paginatedItems}
          activeCategory={market.activeCategory}
          onSelectCategory={market.setActiveCategory}
          activeMarketType={market.activeMarketType}
          onSelectMarketType={market.setActiveMarketType}
          quoteFilter={market.quoteFilter}
          onSelectQuoteFilter={market.setQuoteFilter}
          searchQuery={market.searchQuery}
          onSearchChange={market.setSearchQuery}
          favorites={market.favorites}
          onToggleFavorite={market.toggleFavorite}
          onOpenDetails={market.openDetails}
          sortField={market.sortField}
          sortDirection={market.sortDirection}
          onSort={market.setSort}
          currentPage={market.currentPage}
          onPageChange={market.setCurrentPage}
          totalPages={market.totalPages}
          flashingSymbol={market.lastFlashingSymbol}
        />

        {/* Macro Economic Calendar Strip */}
        <MacroEconomicCalendar />
      </main>

      {/* Asset Details Slide-Over Drawer */}
      <AssetDetailsDrawer
        isOpen={market.isDrawerOpen}
        asset={market.selectedAsset}
        onClose={market.closeDetails}
      />

      {/* Enterprise Dark Footer */}
      <EnterpriseFooter />
    </div>
  );
};

export default MarketsPage;
