import React from 'react';
import { Link } from 'react-router-dom';
import type { RealCoin, QuoteCurrency } from '../../services/marketTypes';
import TableSparkline from '../common/TableSparkline';

interface TableProps {
  coins: RealCoin[];
  loading: boolean;
  currency: QuoteCurrency;
  onSelectCurrency: (c: QuoteCurrency) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onlyFavorites: boolean;
  onToggleOnlyFavorites: () => void;
  favorites: Set<string>;
  onToggleFavorite: (symbol: string) => void;
  onSelectDetails: (coin: RealCoin) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

export const RealCoinsTable: React.FC<TableProps> = ({
  coins,
  loading,
  currency,
  onSelectCurrency,
  searchQuery,
  onSearchChange,
  onlyFavorites,
  onToggleOnlyFavorites,
  favorites,
  onToggleFavorite,
  onSelectDetails,
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const currencySymbol = currency === 'USD' ? '$' : '€';

  return (
    <div className="bg-[#0D1015] border border-[#1F242D] rounded-xl overflow-hidden shadow-xl">
      {/* Control Bar */}
      <div className="p-4 border-b border-[#1F242D] flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left Filter Tabs */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => onlyFavorites && onToggleOnlyFavorites()}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              !onlyFavorites
                ? 'bg-[#1F242D] text-[#00F0FF]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#141820]'
            }`}
          >
            All Crypto
          </button>
          <button
            type="button"
            onClick={() => !onlyFavorites && onToggleOnlyFavorites()}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
              onlyFavorites
                ? 'bg-[#1F242D] text-[#00F0FF]'
                : 'text-[#848E9C] hover:text-white hover:bg-[#141820]'
            }`}
          >
            <span className="text-yellow-400">★</span>
            <span>Favorites</span>
          </button>
        </div>

        {/* Right Search & Currency Controls */}
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* Quote Currency Switcher */}
          <div className="flex items-center bg-[#141820] border border-[#1F242D] rounded-lg p-0.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => onSelectCurrency('USD')}
              className={`px-2 py-1 rounded ${
                currency === 'USD' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              USD
            </button>
            <button
              type="button"
              onClick={() => onSelectCurrency('EUR')}
              className={`px-2 py-1 rounded ${
                currency === 'EUR' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              EUR
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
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

      {/* Table Element */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1F242D] text-[11px] font-bold text-[#848E9C] uppercase tracking-wider bg-[#090B0E]">
              <th className="py-3 px-4">Asset / Pair</th>
              <th className="py-3 px-4 text-right">Last Price</th>
              <th className="py-3 px-4 text-right">24h Change</th>
              <th className="py-3 px-4 text-right hidden md:table-cell">24h High</th>
              <th className="py-3 px-4 text-right hidden md:table-cell">24h Low</th>
              <th className="py-3 px-4 text-right hidden lg:table-cell">24h Volume</th>
              <th className="py-3 px-4 text-center hidden sm:table-cell">7d Trend</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F242D]/40 text-xs">
            {loading && coins.length === 0 ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="py-4 px-4">
                    <div className="h-4 bg-[#141820] rounded w-28" />
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="h-4 bg-[#141820] rounded w-16 ml-auto" />
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="h-4 bg-[#141820] rounded w-12 ml-auto" />
                  </td>
                  <td className="py-4 px-4 hidden md:table-cell">
                    <div className="h-4 bg-[#141820] rounded w-16 ml-auto" />
                  </td>
                  <td className="py-4 px-4 hidden md:table-cell">
                    <div className="h-4 bg-[#141820] rounded w-16 ml-auto" />
                  </td>
                  <td className="py-4 px-4 hidden lg:table-cell">
                    <div className="h-4 bg-[#141820] rounded w-20 ml-auto" />
                  </td>
                  <td className="py-4 px-4 hidden sm:table-cell text-center">
                    <div className="h-6 bg-[#141820] rounded w-24 mx-auto" />
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="h-6 bg-[#141820] rounded w-16 mx-auto" />
                  </td>
                </tr>
              ))
            ) : coins.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#848E9C]">
                  No real market assets found matching &quot;{searchQuery}&quot;
                </td>
              </tr>
            ) : (
              coins.map((coin) => {
                const isFav = favorites.has(coin.symbol);
                const isPositive = coin.price_change_percentage_24h >= 0;
                const displayPrice = currency === 'USD' ? coin.current_price : coin.current_price_eur;
                const displayHigh = currency === 'USD' ? coin.high_24h : coin.high_24h * 0.92;
                const displayLow = currency === 'USD' ? coin.low_24h : coin.low_24h * 0.92;

                return (
                  <tr key={coin.id} className="hover:bg-[#141820]/80 transition-colors">
                    {/* Asset / Pair */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(coin.symbol)}
                          className="text-xs transition-colors hover:scale-110"
                        >
                          <span className={isFav ? 'text-yellow-400' : 'text-[#848E9C]'}>
                            {isFav ? '★' : '☆'}
                          </span>
                        </button>
                        <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                        <div>
                          <div className="font-bold text-white flex items-center space-x-1.5">
                            <span>{coin.symbol}</span>
                            <span className="text-[#848E9C] font-normal text-[11px]">/{currency}</span>
                          </div>
                          <div className="text-[11px] text-[#848E9C] truncate max-w-[120px]">
                            {coin.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Last Price */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap tabular-nums">
                      {currencySymbol}
                      {displayPrice.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: displayPrice < 1 ? 6 : 2,
                      })}
                    </td>

                    {/* 24h Change */}
                    <td className="py-3.5 px-4 text-right font-mono whitespace-nowrap tabular-nums">
                      <span
                        className={`font-semibold ${
                          isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {coin.price_change_percentage_24h.toFixed(2)}%
                      </span>
                    </td>

                    {/* 24h High */}
                    <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] hidden md:table-cell tabular-nums">
                      {currencySymbol}{displayHigh.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>

                    {/* 24h Low */}
                    <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] hidden md:table-cell tabular-nums">
                      {currencySymbol}{displayLow.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>

                    {/* 24h Volume */}
                    <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] hidden lg:table-cell tabular-nums">
                      ${(coin.total_volume / 1e6).toFixed(2)}M
                    </td>

                    {/* 7d Trend Sparkline */}
                    <td className="py-3.5 px-4 hidden sm:table-cell text-center">
                      <div className="flex justify-center">
                        <TableSparkline
                          data={coin.sparkline_in_7d?.price}
                          isPositive={isPositive}
                          width={110}
                          height={28}
                        />
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          type="button"
                          onClick={() => onSelectDetails(coin)}
                          className="px-2.5 py-1 rounded bg-[#1F242D] text-[#848E9C] hover:text-white hover:bg-[#28303C] text-xs font-semibold transition-colors"
                        >
                          Details
                        </button>
                        <Link
                          to={`/trade/${coin.symbol}_USDT`}
                          className="px-3 py-1 rounded bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 transition-colors shadow-sm"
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

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-[#1F242D] flex items-center justify-between text-xs text-[#848E9C] bg-[#090B0E]">
          <div>
            Page <span className="text-white font-bold">{currentPage}</span> of{' '}
            <span className="text-white font-bold">{totalPages}</span>
          </div>
          <div className="flex items-center space-x-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="px-2.5 py-1 rounded bg-[#141820] border border-[#1F242D] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ‹
            </button>
            {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`w-7 h-7 rounded text-xs font-mono font-bold transition-colors ${
                    currentPage === p ? 'bg-[#00F0FF] text-black' : 'bg-[#141820] border border-[#1F242D] text-[#848E9C] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="px-2.5 py-1 rounded bg-[#141820] border border-[#1F242D] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RealCoinsTable;
