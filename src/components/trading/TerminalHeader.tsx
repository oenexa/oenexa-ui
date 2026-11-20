import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RealCoin, ChartPosition } from '../../services/marketTypes';

interface HeaderProps {
  currentPair: string;
  coins: RealCoin[];
  livePrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  chartPos: ChartPosition;
  onChartPosChange: (pos: ChartPosition) => void;
}

export const TerminalHeader: React.FC<HeaderProps> = ({
  currentPair,
  coins,
  livePrice,
  change24h,
  high24h,
  low24h,
  volume24h,
  chartPos,
  onChartPosChange,
}) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [base, quote] = currentPair.split(/[_/]/);
  const isPositive = change24h >= 0;
  const isNativeL1 = base.toUpperCase() === 'ONXC';

  const filteredCoins = search.trim()
    ? coins.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.symbol.toLowerCase().includes(search.toLowerCase())
      )
    : coins.slice(0, 15);

  const handleSelectPair = (sym: string) => {
    setDropdownOpen(false);
    navigate(`/trade/${sym}_${quote || 'USDT'}`);
  };

  return (
    <div className="h-13 md:h-14 bg-[#0D1015] border-b border-[#1F242D] px-3 sm:px-4 flex items-center justify-between text-xs font-mono relative z-30 select-none">
      {/* Left Pair Selector Dropdown & Live Price */}
      <div className="flex items-center space-x-2.5 sm:space-x-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center space-x-1.5 sm:space-x-2 px-2.5 py-1.5 rounded-lg bg-[#141820] border border-[#1F242D] hover:border-[#00F0FF] transition-colors"
          >
            <span className="font-bold text-white text-xs sm:text-sm">
              {base}/{quote}
            </span>
            {isNativeL1 && (
              <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-[#00F0FF]/15 text-[#00F0FF] text-[9px] font-bold">
                Native L1
              </span>
            )}
            <span className="text-[10px] text-[#848E9C]">⌄</span>
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-64 bg-[#0D1015] border border-[#1F242D] rounded-xl shadow-2xl p-2 z-50">
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search market (BTC, ONXC, ETH)..."
                className="w-full bg-[#141820] border border-[#1F242D] rounded-lg px-2.5 py-1 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] mb-2 font-sans"
              />
              <div className="max-h-60 overflow-y-auto divide-y divide-[#1F242D]/40">
                {filteredCoins.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectPair(c.symbol)}
                    className="w-full py-1.5 px-2 flex items-center justify-between hover:bg-[#141820] rounded text-left transition-colors"
                  >
                    <div className="flex items-center space-x-1.5">
                      <span className="text-white font-bold">{c.symbol}/{quote}</span>
                      {c.isNativeL1 && (
                        <span className="text-[8px] px-1 rounded bg-[#00F0FF]/20 text-[#00F0FF]">
                          L1
                        </span>
                      )}
                    </div>
                    <span className="text-white tabular-nums">${c.current_price.toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Price Display & 24h Pill */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          <span
            className={`text-xs sm:text-base font-bold tabular-nums ${
              isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            ${livePrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
          </span>
          <span
            className={`text-[10px] sm:text-xs px-1.5 py-0.5 rounded font-semibold tabular-nums ${
              isPositive ? 'bg-[#0ECB81]/15 text-[#0ECB81]' : 'bg-[#F6465D]/15 text-[#F6465D]'
            }`}
          >
            {isPositive ? '+' : ''}{change24h.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Center/Right: Dynamic Chart Position Switcher Control */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Desktop Metrics */}
        <div className="hidden xl:flex items-center space-x-5 text-[#848E9C]">
          <div>
            <span className="text-[10px] uppercase block">24h High</span>
            <span className="text-white font-bold tabular-nums">${high24h.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase block">24h Low</span>
            <span className="text-white font-bold tabular-nums">${low24h.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase block">24h Volume</span>
            <span className="text-white font-bold tabular-nums">${(volume24h / 1e6).toFixed(2)}M</span>
          </div>
        </div>

        {/* Chart Position Switcher: Chart Up | Chart Below | Hide */}
        <div className="flex items-center bg-[#141820] border border-[#1F242D] rounded-lg p-0.5 text-[11px] font-mono">
          <span className="hidden sm:inline px-2 text-[10px] text-[#848E9C] uppercase font-semibold">
            Chart:
          </span>
          <button
            type="button"
            onClick={() => onChartPosChange('top')}
            className={`px-2 py-1 rounded transition-colors ${
              chartPos === 'top'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold shadow-sm'
                : 'text-[#848E9C] hover:text-white'
            }`}
            title="Dock chart above order execution"
          >
            <span className="hidden sm:inline">Up (Top)</span>
            <span className="sm:hidden">↑ Up</span>
          </button>
          <button
            type="button"
            onClick={() => onChartPosChange('bottom')}
            className={`px-2 py-1 rounded transition-colors ${
              chartPos === 'bottom'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold shadow-sm'
                : 'text-[#848E9C] hover:text-white'
            }`}
            title="Dock chart below order execution"
          >
            <span className="hidden sm:inline">Below</span>
            <span className="sm:hidden">↓ Below</span>
          </button>
          <button
            type="button"
            onClick={() => onChartPosChange(chartPos === 'hidden' ? 'top' : 'hidden')}
            className={`px-1.5 sm:px-2 py-1 rounded transition-colors ${
              chartPos === 'hidden'
                ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                : 'text-[#848E9C] hover:text-white'
            }`}
            title={chartPos === 'hidden' ? 'Show chart' : 'Hide chart'}
          >
            <span className="hidden sm:inline">{chartPos === 'hidden' ? 'Show' : 'Hide'}</span>
            <span className="sm:hidden">{chartPos === 'hidden' ? '📊' : '✕'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TerminalHeader;
