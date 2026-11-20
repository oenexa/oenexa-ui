import React from 'react';
import type { QuoteCurrency } from '../../services/marketTypes';

export type CategoryFilter = 'all' | 'onxc' | 'l1' | 'defi' | 'favorites';
export type MarketMode = 'spot' | 'futures' | 'margin';

interface TableFilterBarProps {
  category: CategoryFilter;
  onSelectCategory: (c: CategoryFilter) => void;
  marketMode: MarketMode;
  onSelectMarketMode: (m: MarketMode) => void;
  currency: QuoteCurrency;
  onSelectCurrency: (c: QuoteCurrency) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const TableFilterBar: React.FC<TableFilterBarProps> = ({
  category,
  onSelectCategory,
  marketMode,
  onSelectMarketMode,
  currency,
  onSelectCurrency,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="p-3 sm:p-4 border-b border-[#1F242D] flex flex-col lg:flex-row items-center justify-between gap-3 select-none">
      {/* Left: Category Filter Tabs & Market Mode Pills */}
      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
        {/* Market Mode Pills */}
        <div className="flex items-center bg-[#141820] border border-[#1F242D] rounded-lg p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onSelectMarketMode('spot')}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              marketMode === 'spot' ? 'bg-[#00F0FF] text-black font-extrabold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Spot
          </button>
          <button
            type="button"
            onClick={() => onSelectMarketMode('futures')}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              marketMode === 'futures' ? 'bg-[#00F0FF] text-black font-extrabold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Futures
          </button>
          <button
            type="button"
            onClick={() => onSelectMarketMode('margin')}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              marketMode === 'margin' ? 'bg-[#00F0FF] text-black font-extrabold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Margin
          </button>
        </div>

        {/* Separator */}
        <span className="hidden sm:inline text-[#1F242D]">|</span>

        {/* Category Tabs */}
        <div className="flex items-center space-x-1 text-xs font-semibold overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              category === 'all'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                : 'text-[#848E9C] hover:text-white hover:bg-[#141820]'
            }`}
          >
            All Crypto
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('onxc')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 ${
              category === 'onxc'
                ? 'bg-[#00F0FF]/20 text-[#00F0FF] font-bold border border-[#00F0FF]/30'
                : 'text-[#848E9C] hover:text-[#00F0FF] hover:bg-[#141820]'
            }`}
          >
            <span>Native L1 (ONXC)</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('l1')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              category === 'l1'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                : 'text-[#848E9C] hover:text-white hover:bg-[#141820]'
            }`}
          >
            Layer-1
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('defi')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              category === 'defi'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                : 'text-[#848E9C] hover:text-white hover:bg-[#141820]'
            }`}
          >
            DeFi
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('favorites')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
              category === 'favorites'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                : 'text-[#848E9C] hover:text-white hover:bg-[#141820]'
            }`}
          >
            <span className="text-yellow-400">★</span>
            <span>Favorites</span>
          </button>
        </div>
      </div>

      {/* Right: Currency & Search */}
      <div className="flex items-center space-x-2 sm:space-x-3 w-full lg:w-auto">
        <div className="flex items-center bg-[#141820] border border-[#1F242D] rounded-lg p-0.5 text-xs font-mono shrink-0">
          <button
            type="button"
            onClick={() => onSelectCurrency('USD')}
            className={`px-2 py-1 rounded cursor-pointer ${
              currency === 'USD' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            USD
          </button>
          <button
            type="button"
            onClick={() => onSelectCurrency('EUR')}
            className={`px-2 py-1 rounded cursor-pointer ${
              currency === 'EUR' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            EUR
          </button>
        </div>

        <div className="relative flex-1 lg:w-56">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search coin / symbol..."
            className="w-full bg-[#141820] border border-[#1F242D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] font-sans"
          />
          <span className="absolute left-2.5 top-2 text-xs text-[#848E9C]">🔍</span>
        </div>
      </div>
    </div>
  );
};
