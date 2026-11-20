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
      <div className="p-3 sm:p-4 border-b border-[#1F242D] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Left Filter Tabs */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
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
        <div className="flex items-center space-x-2 sm:space-x-3 w-full sm:w-auto">
          {/* Quote Currency Switcher */}
          <div className="flex items-center bg-[#141820] border border-[#1F242D] rounded-lg p-0.5 text-xs font-mono shrink-0">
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

      {/* ADAPTIVE MOBILE COIN LIST (< 768px) */}
      <div className="md:hidden divide-y divide-[#1F242D]/40">
        {loading && coins.length === 0 ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-3.5 flex items-center justify-between animate-pulse">
              <div className="h-4 bg-[#141820] rounded w-28" />
              <div className="h-4 bg-[#141820] rounded w-20" />
            </div>
          ))
        ) : coins.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#848E9C]">
            No coins matching &quot;{searchQuery}&quot;
          </div>
        ) : (
          coins.map((coin) => {
            const isFav = favorites.has(coin.symbol);
            const isPositive = coin.price_change_percentage_24h >= 0;
            const displayPrice = currency === 'USD' ? coin.current_price : coin.current_price_eur;

            return (
              <div
                key={coin.id}
                onClick={() => onSelectDetails(coin)}
                className="p-3 flex items-center justify-between hover:bg-[#141820]/60 active:bg-[#141820] cursor-pointer transition-colors"
              >
                {/* Left: Star, Icon, Symbol, Tag */}
                <div className="flex items-center space-x-2 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(coin.symbol);
                    }}
                    className="text-xs p-1"
                  >
                    <span className={isFav ? 'text-yellow-400' : 'text-[#848E9C]'}>
                      {isFav ? '★' : '☆'}
                    </span>
                  </button>
                  <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-white text-xs flex items-center space-x-1">
                      <span>{coin.symbol}</span>
                      <span className="text-[#848E9C] text-[10px]">/{currency}</span>
                      {coin.isNativeL1 && (
                        <span className="px-1 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] text-[8px] font-mono font-bold">
                          Native L1
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#848E9C] truncate max-w-[85px]">{coin.name}</div>
                  </div>
                </div>

                {/* Center: Compact SVG 7d Sparkline */}
                <div className="w-16 h-7 mx-1 shrink-0">
                  <TableSparkline
                    data={coin.sparkline_in_7d?.price}
                    isPositive={isPositive}
                    width={64}
                    height={24}
                  />
                </div>

                {/* Right: Price & 24h Change */}
                <div className="text-right shrink-0 font-mono">
                  <div className="text-xs font-bold text-white tabular-nums">
                    {currencySymbol}
                    {displayPrice.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: displayPrice < 1 ? 4 : 2,
                    })}
                  </div>
                  <span
                    className={`inline-block text-[10px] px-1.5 py-0.2 rounded font-semibold tabular-nums mt-0.5 ${
                      isPositive ? 'bg-[#0ECB81]/15 text-[#0ECB81]' : 'bg-[#F6465D]/15 text-[#F6465D]'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {coin.price_change_percentage_24h.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP TABLE VIEW (>= 768px) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1F242D] text-[11px] font-bold text-[#848E9C] uppercase tracking-wider bg-[#090B0E]">
              <th className="py-3 px-4">Asset / Pair</th>
              <th className="py-3 px-4 text-right">Last Price</th>
              <th className="py-3 px-4 text-right">24h Change</th>
              <th className="py-3 px-4 text-right hidden lg:table-cell">24h High</th>
              <th className="py-3 px-4 text-right hidden lg:table-cell">24h Low</th>
              <th className="py-3 px-4 text-right hidden lg:table-cell">24h Volume</th>
              <th className="py-3 px-4 text-center">7d Trend</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F242D]/40 text-xs">
            {coins.map((coin) => {
              const isFav = favorites.has(coin.symbol);
              const isPositive = coin.price_change_percentage_24h >= 0;
              const displayPrice = currency === 'USD' ? coin.current_price : coin.current_price_eur;
              const displayHigh = currency === 'USD' ? coin.high_24h : coin.high_24h * 0.92;
              const displayLow = currency === 'USD' ? coin.low_24h : coin.low_24h * 0.92;

              return (
                <tr key={coin.id} className="hover:bg-[#141820]/80 transition-colors">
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
                          {coin.isNativeL1 && (
                            <span className="px-1.5 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] text-[9px] font-mono font-bold">
                              Native L1
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#848E9C] truncate max-w-[120px]">
                          {coin.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap tabular-nums">
                    {currencySymbol}
                    {displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono whitespace-nowrap tabular-nums">
                    <span className={`font-semibold ${isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                      {isPositive ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] hidden lg:table-cell tabular-nums">
                    {currencySymbol}{displayHigh.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] hidden lg:table-cell tabular-nums">
                    {currencySymbol}{displayLow.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#848E9C] hidden lg:table-cell tabular-nums">
                    ${(coin.total_volume / 1e6).toFixed(2)}M
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex justify-center">
                      <TableSparkline
                        data={coin.sparkline_in_7d?.price}
                        isPositive={isPositive}
                        width={110}
                        height={28}
                      />
                    </div>
                  </td>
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
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-3 sm:p-4 border-t border-[#1F242D] flex items-center justify-between text-xs text-[#848E9C] bg-[#090B0E]">
          <div>
            Page <span className="text-white font-bold">{currentPage}</span> of{' '}
            <span className="text-white font-bold">{totalPages}</span>
          </div>
          <div className="flex items-center space-x-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="px-2.5 py-1 rounded bg-[#141820] border border-[#1F242D] hover:text-white disabled:opacity-40"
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
                    currentPage === p ? 'bg-[#00F0FF] text-black' : 'bg-[#141820] border border-[#1F242D] text-[#848E9C]'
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
              className="px-2.5 py-1 rounded bg-[#141820] border border-[#1F242D] hover:text-white disabled:opacity-40"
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
