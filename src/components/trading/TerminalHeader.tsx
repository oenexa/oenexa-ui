import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RealCoin } from '../../services/marketTypes';

interface HeaderProps {
  currentPair: string;
  coins: RealCoin[];
  livePrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

export const TerminalHeader: React.FC<HeaderProps> = ({
  currentPair,
  coins,
  livePrice,
  change24h,
  high24h,
  low24h,
  volume24h,
}) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [base, quote] = currentPair.split(/[_/]/);
  const isPositive = change24h >= 0;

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
    <div className="h-14 bg-[#0D1015] border-b border-[#1F242D] px-4 flex items-center justify-between text-xs font-mono relative z-30">
      {/* Left Pair Selector Dropdown */}
      <div className="flex items-center space-x-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#141820] border border-[#1F242D] hover:border-[#00F0FF] transition-colors"
          >
            <span className="font-bold text-white text-sm">
              {base}/{quote}
            </span>
            <span className="text-[10px] text-[#848E9C]">⌄</span>
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-64 bg-[#0D1015] border border-[#1F242D] rounded-xl shadow-2xl p-2 z-50">
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search market..."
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
                    <span className="text-white font-bold">{c.symbol}/{quote}</span>
                    <span className="text-white tabular-nums">${c.current_price.toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Price Display */}
        <div className="flex items-baseline space-x-2">
          <span
            className={`text-base font-bold tabular-nums ${
              isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            ${livePrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
          </span>
          <span className={`text-xs ${isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
            {isPositive ? '+' : ''}{change24h.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Right Metrics Strip */}
      <div className="hidden md:flex items-center space-x-6 text-[#848E9C]">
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
    </div>
  );
};

export default TerminalHeader;
