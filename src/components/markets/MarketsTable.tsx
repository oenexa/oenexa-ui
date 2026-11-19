import React from 'react';
import { Link } from 'react-router-dom';
import type { MultiAssetItem, AssetCategory, MarketType } from '../../services/multiAssetMarketData';
import TableSparkline from './TableSparkline';

interface TableProps {
  items: MultiAssetItem[];
  activeCategory: AssetCategory;
  onSelectCategory: (cat: AssetCategory) => void;
  activeMarketType: MarketType | 'All';
  onSelectMarketType: (type: MarketType | 'All') => void;
  quoteFilter: string;
  onSelectQuoteFilter: (quote: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  favorites: Set<string>;
  onToggleFavorite: (symbol: string) => void;
  onOpenDetails: (item: MultiAssetItem) => void;
  sortField: string;
  sortDirection: 'asc' | 'desc';
  onSort: (field: any) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  totalPages: number;
  flashingSymbol: { symbol: string; dir: 'up' | 'down' } | null;
}

const formatAmount = (num: number) => {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(0)}K`;
  return `$${num.toFixed(0)}`;
};

export const MarketsTable: React.FC<TableProps> = ({
  items,
  activeCategory,
  onSelectCategory,
  activeMarketType,
  onSelectMarketType,
  quoteFilter,
  onSelectQuoteFilter,
  searchQuery,
  onSearchChange,
  favorites,
  onToggleFavorite,
  onOpenDetails,
  sortField,
  sortDirection,
  onSort,
  currentPage,
  onPageChange,
  totalPages,
  flashingSymbol,
}) => {
  const categories: AssetCategory[] = ['Crypto', 'Stocks', 'Commodities', 'Indices', 'Forex', 'Onchain'];

  return (
    <div className="w-full bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-xl overflow-hidden">
      {/* Category Tabs Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#1F242D] px-5 pt-4 pb-3 gap-4">
        {/* Category Pills */}
        <div className="flex items-center space-x-1 sm:space-x-3 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-white text-black shadow-sm'
                  : 'text-[#848E9C] hover:text-white hover:bg-[#161A22]'
              }`}
            >
              {cat === 'Stocks' ? 'Stocks (TradFi)' : cat}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search coin / pair / sector..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#090B0E] border border-[#1F242D] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
          />
          <span className="absolute left-3 top-2.5 text-xs text-[#848E9C]">🔍</span>
        </div>
      </div>

      {/* Sub-Tabs: Spot, Futures, Margin & Quote Dropdowns */}
      <div className="flex flex-wrap items-center justify-between px-5 py-3 border-b border-[#1F242D]/70 bg-[#090B0E]/60 gap-3 text-xs">
        <div className="flex items-center space-x-2">
          {(['All', 'Spot', 'Futures', 'Margin'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onSelectMarketType(type)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeMarketType === type
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/30'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-[11px] text-[#848E9C]">
            <span>Quote:</span>
            <select
              value={quoteFilter}
              onChange={(e) => onSelectQuoteFilter(e.target.value)}
              className="bg-[#11141A] border border-[#1F242D] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
            >
              <option value="All">All Quotes</option>
              <option value="USDT">USDT</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="BTC">BTC</option>
            </select>
          </div>
        </div>
      </div>

      {/* Market Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-[#090B0E] text-[#848E9C] border-b border-[#1F242D] text-[11px] font-bold uppercase tracking-wider select-none">
            <tr>
              <th className="py-3 px-4 w-10">★</th>
              <th
                onClick={() => onSort('symbol')}
                className="py-3 px-4 cursor-pointer hover:text-white"
              >
                Pair {sortField === 'symbol' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th
                onClick={() => onSort('price')}
                className="py-3 px-4 text-right cursor-pointer hover:text-white"
              >
                Last price {sortField === 'price' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th
                onClick={() => onSort('change24h')}
                className="py-3 px-4 text-right cursor-pointer hover:text-white"
              >
                24h change {sortField === 'change24h' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th className="py-3 px-4 text-right">Max. (24h)</th>
              <th className="py-3 px-4 text-right">Min. (24h)</th>
              <th
                onClick={() => onSort('volumeQuote')}
                className="py-3 px-4 text-right cursor-pointer hover:text-white"
              >
                Amount (24h) {sortField === 'volumeQuote' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th className="py-3 px-4 text-center">24h Trend</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#1F242D]/50 text-white">
            {items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-[#848E9C] text-xs">
                  No matching assets found. Try adjusting filters or search query.
                </td>
              </tr>
            ) : (
              items.map((coin) => {
                const isFav = favorites.has(coin.symbol);
                const isPositive = coin.change24h >= 0;
                const isFlashing = flashingSymbol?.symbol === coin.symbol;

                return (
                  <tr
                    key={coin.symbol}
                    className="hover:bg-[#161A22]/90 transition-colors group"
                  >
                    {/* Favorite Star */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(coin.symbol)}
                        className={`text-sm cursor-pointer transition-colors ${
                          isFav ? 'text-amber-400' : 'text-[#848E9C]/50 hover:text-white'
                        }`}
                      >
                        {isFav ? '★' : '☆'}
                      </button>
                    </td>

                    {/* Pair & Tags */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#161A22] border border-[#1F242D] flex items-center justify-center font-bold text-xs text-[#00F0FF]">
                          {coin.base.slice(0, 3)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors">
                              {coin.symbol}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#161A22] text-[#848E9C] border border-[#1F242D] font-mono">
                              {coin.isPerp ? 'Perpetual' : 'Spot'}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#848E9C] block">
                            {coin.name} · {coin.sector}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Last Price */}
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      <div
                        className={`font-mono text-sm font-bold transition-all ${
                          isFlashing
                            ? flashingSymbol.dir === 'up'
                              ? 'text-emerald-400 scale-105'
                              : 'text-rose-400 scale-105'
                            : 'text-white'
                        }`}
                      >
                        ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </div>
                      <div className="text-[10px] text-[#848E9C] font-mono">
                        ≈ €{coin.priceEur.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </div>
                    </td>

                    {/* 24h Change */}
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      <span
                        className={`font-mono font-bold text-xs ${
                          isPositive ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%
                      </span>
                    </td>

                    {/* Max & Min */}
                    <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] tabular-nums">
                      ${coin.high24h.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] tabular-nums">
                      ${coin.low24h.toLocaleString()}
                    </td>

                    {/* 24h Amount / Volume */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white tabular-nums">
                      {formatAmount(coin.volumeQuote)}
                    </td>

                    {/* Mini Sparkline */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex justify-center">
                        <TableSparkline data={coin.sparkline} isPositive={isPositive} />
                      </div>
                    </td>

                    {/* Actions: Details Drawer + Trade Button */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => onOpenDetails(coin)}
                          className="px-2.5 py-1 rounded-lg text-xs text-[#848E9C] hover:text-white hover:bg-[#161A22] border border-transparent hover:border-[#1F242D] transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        <Link
                          to={`/trade?symbol=${coin.symbol}`}
                          className="px-3.5 py-1 rounded-lg bg-[#00F0FF] hover:bg-[#00DFC0] text-black font-extrabold text-xs transition-colors shadow-sm"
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

      {/* Numbered Pagination Bar */}
      <div className="px-5 py-4 border-t border-[#1F242D] flex items-center justify-between text-xs text-[#848E9C]">
        <div>
          Showing page <strong className="text-white">{currentPage}</strong> of <strong className="text-white">{totalPages}</strong>
        </div>

        <div className="flex items-center space-x-1.5 select-none font-mono">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="w-7 h-7 rounded-lg border border-[#1F242D] hover:border-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
          >
            ‹
          </button>

          {[1, 2, 3, 4, 5].slice(0, totalPages).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`w-7 h-7 rounded-lg font-bold transition-all ${
                currentPage === p
                  ? 'bg-white text-black'
                  : 'border border-[#1F242D] text-[#848E9C] hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}

          {totalPages > 5 && (
            <>
              <span className="px-1 text-[#848E9C]">...</span>
              <button
                type="button"
                onClick={() => onPageChange(totalPages)}
                className={`w-7 h-7 rounded-lg font-bold transition-all ${
                  currentPage === totalPages
                    ? 'bg-white text-black'
                    : 'border border-[#1F242D] text-[#848E9C] hover:text-white'
                }`}
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="w-7 h-7 rounded-lg border border-[#1F242D] hover:border-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
};

export default MarketsTable;
