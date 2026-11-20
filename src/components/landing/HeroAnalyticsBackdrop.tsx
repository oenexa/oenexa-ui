import React from 'react';
import { Link } from 'react-router-dom';

export const HeroAnalyticsBackdrop: React.FC = () => {
  return (
    <div className="w-full h-full p-4 flex flex-col justify-between select-none">
      <div className="flex items-center justify-between mb-3 border-b border-[#1F242D] pb-2">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
          <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            Institutional Flow & Analytics (BTC/USDT)
          </span>
        </div>
        <span className="text-[10px] text-[#00F0FF] font-mono bg-[#00F0FF]/10 px-2 py-0.5 rounded">
          Real-Time Aggregator
        </span>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-12 gap-3 flex-1">
        {/* Left: Long/Short Ratio & Metrics */}
        <div className="col-span-12 sm:col-span-5 bg-[#11141A] border border-[#1F242D] rounded-xl p-3 flex flex-col justify-between space-y-3">
          <div>
            <div className="text-[11px] text-[#848E9C] font-semibold mb-1">
              Top Trader Long / Short Ratio
            </div>
            <div className="flex items-center justify-between text-xs font-mono font-bold mb-1">
              <span className="text-[#0ECB81]">Long 56.4%</span>
              <span className="text-[#F6465D]">Short 43.6%</span>
            </div>
            {/* Visual ratio bar */}
            <div className="w-full h-2 rounded-full bg-[#1F242D] overflow-hidden flex">
              <div className="bg-[#0ECB81] h-full" style={{ width: '56.4%' }} />
              <div className="bg-[#F6465D] h-full" style={{ width: '43.6%' }} />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#1F242D]/60">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#848E9C]">24h Taker Buy Volume</span>
              <span className="font-mono text-white font-bold">$3,842,910,240</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#848E9C]">24h Taker Sell Volume</span>
              <span className="font-mono text-white font-bold">$3,120,490,110</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#848E9C]">Net Aggregated Delta</span>
              <span className="font-mono text-[#0ECB81] font-bold">+$722,420,130</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#848E9C]">Funding Rate (8h)</span>
              <span className="font-mono text-[#00F0FF] font-bold">+0.0100%</span>
            </div>
          </div>

          <Link
            to="/trade/BTC_USDT"
            className="w-full py-2 rounded-lg bg-[#1F242D] hover:bg-[#00F0FF] hover:text-black text-center text-xs font-bold text-white transition-colors"
          >
            Launch L2 Depth Chart →
          </Link>
        </div>

        {/* Right: Simulated Candlestick / Order Flow Visual */}
        <div className="col-span-12 sm:col-span-7 bg-[#11141A] border border-[#1F242D] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-mono font-bold text-white">BTC/USDT Perp</span>
            <span className="font-mono text-[#0ECB81] font-bold">$91,240.00 (+3.42%)</span>
          </div>

          {/* SVG Candlestick & Volume Chart Graphic */}
          <div className="w-full h-36 flex items-center justify-center">
            <svg viewBox="0 0 300 120" className="w-full h-full">
              {/* Grid lines */}
              <line x1="0" y1="30" x2="300" y2="30" stroke="#1F242D" strokeDasharray="3,3" />
              <line x1="0" y1="60" x2="300" y2="60" stroke="#1F242D" strokeDasharray="3,3" />
              <line x1="0" y1="90" x2="300" y2="90" stroke="#1F242D" strokeDasharray="3,3" />

              {/* Candlesticks */}
              {/* 1 */}
              <line x1="20" y1="50" x2="20" y2="90" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="15" y="60" width="10" height="20" fill="#0ECB81" rx="1" />
              {/* 2 */}
              <line x1="45" y1="55" x2="45" y2="85" stroke="#F6465D" strokeWidth="1.5" />
              <rect x="40" y="65" width="10" height="15" fill="#F6465D" rx="1" />
              {/* 3 */}
              <line x1="70" y1="45" x2="70" y2="80" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="65" y="50" width="10" height="22" fill="#0ECB81" rx="1" />
              {/* 4 */}
              <line x1="95" y1="40" x2="95" y2="75" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="90" y="45" width="10" height="20" fill="#0ECB81" rx="1" />
              {/* 5 */}
              <line x1="120" y1="35" x2="120" y2="65" stroke="#F6465D" strokeWidth="1.5" />
              <rect x="115" y="42" width="10" height="18" fill="#F6465D" rx="1" />
              {/* 6 */}
              <line x1="145" y1="30" x2="145" y2="60" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="140" y="35" width="10" height="20" fill="#0ECB81" rx="1" />
              {/* 7 */}
              <line x1="170" y1="25" x2="170" y2="55" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="165" y="28" width="10" height="22" fill="#0ECB81" rx="1" />
              {/* 8 */}
              <line x1="195" y1="20" x2="195" y2="50" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="190" y="22" width="10" height="20" fill="#0ECB81" rx="1" />
              {/* 9 */}
              <line x1="220" y1="25" x2="220" y2="48" stroke="#F6465D" strokeWidth="1.5" />
              <rect x="215" y="27" width="10" height="15" fill="#F6465D" rx="1" />
              {/* 10 */}
              <line x1="245" y1="15" x2="245" y2="40" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="240" y="18" width="10" height="18" fill="#0ECB81" rx="1" />
              {/* 11 */}
              <line x1="270" y1="10" x2="270" y2="35" stroke="#0ECB81" strokeWidth="1.5" />
              <rect x="265" y="12" width="10" height="16" fill="#0ECB81" rx="1" />

              {/* EMA trendline */}
              <path
                d="M 20 75 Q 80 65 145 45 T 270 18"
                fill="none"
                stroke="#00F0FF"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Micro depth bar */}
          <div className="pt-2 border-t border-[#1F242D] flex items-center justify-between text-[10px] text-[#848E9C]">
            <span className="text-[#0ECB81] font-mono">Bids: 1,480 BTC</span>
            <span className="font-mono">Spread: 0.01 USDT</span>
            <span className="text-[#F6465D] font-mono">Asks: 1,320 BTC</span>
          </div>
        </div>
      </div>
    </div>
  );
};
