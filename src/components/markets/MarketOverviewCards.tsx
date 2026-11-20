import React from 'react';
import { Link } from 'react-router-dom';
import type { RealCoin } from '../../services/marketTypes';

interface CardsProps {
  coins: RealCoin[];
}

export const MarketOverviewCards: React.FC<CardsProps> = ({ coins }) => {
  // 1. Top Market Cap
  const topCap = [...coins].sort((a, b) => b.market_cap - a.market_cap).slice(0, 3);

  // 2. 24h Top Gainers
  const topGainers = [...coins]
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 3);

  // 3. 24h Volume Leaders
  const volumeLeaders = [...coins].sort((a, b) => b.total_volume - a.total_volume).slice(0, 3);

  // 4. ONXC & Trending Alpha
  const onxcCoin = coins.find((c) => c.symbol.toUpperCase() === 'ONXC');
  const trendingOthers = coins
    .filter((c) => c.symbol.toUpperCase() !== 'ONXC' && ['SOL', 'XRP', 'BTC'].includes(c.symbol.toUpperCase()))
    .slice(0, 2);
  const onxcAndTrending = onxcCoin ? [onxcCoin, ...trendingOthers] : coins.slice(0, 3);

  return (
    <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-4 pb-2 md:grid md:grid-cols-2 lg:grid-cols-4 no-scrollbar select-none">
      {/* Card 1: Top Market Cap */}
      <div className="snap-start shrink-0 w-[260px] sm:w-[280px] md:w-auto bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]/60">
          <span className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">Top Market Cap</span>
          <span className="text-[10px] text-[#00F0FF] font-mono">Rank #1-#3</span>
        </div>
        <div className="space-y-3 mt-3">
          {topCap.map((c) => (
            <Link
              key={c.id}
              to={`/trade/${c.symbol}_USDT`}
              className="flex items-center justify-between hover:bg-[#141820] p-1.5 rounded-lg transition-colors group"
            >
              <div className="flex items-center space-x-2">
                <img src={c.image} alt={c.name} className="w-5 h-5 rounded-full" />
                <span className="text-xs font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                  {c.symbol}/USDT
                </span>
              </div>
              <div className="text-right font-mono">
                <div className="text-xs font-bold text-white tabular-nums">${c.current_price.toLocaleString()}</div>
                <div className={`text-[10px] ${c.price_change_percentage_24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                  {c.price_change_percentage_24h >= 0 ? '+' : ''}{c.price_change_percentage_24h.toFixed(2)}%
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Card 2: 24h Top Gainers */}
      <div className="snap-start shrink-0 w-[260px] sm:w-[280px] md:w-auto bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]/60">
          <span className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">24h Top Gainers</span>
          <span className="text-[10px] text-[#0ECB81] font-mono">Momentum</span>
        </div>
        <div className="space-y-3 mt-3">
          {topGainers.map((c) => (
            <Link
              key={c.id}
              to={`/trade/${c.symbol}_USDT`}
              className="flex items-center justify-between hover:bg-[#141820] p-1.5 rounded-lg transition-colors group"
            >
              <div className="flex items-center space-x-2">
                <img src={c.image} alt={c.name} className="w-5 h-5 rounded-full" />
                <span className="text-xs font-bold text-white group-hover:text-[#0ECB81] transition-colors">
                  {c.symbol}/USDT
                </span>
              </div>
              <div className="text-right font-mono">
                <div className="text-xs font-bold text-white tabular-nums">${c.current_price.toLocaleString()}</div>
                <div className="text-[10px] text-[#0ECB81] font-semibold">
                  +{c.price_change_percentage_24h.toFixed(2)}%
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Card 3: 24h Volume Leaders */}
      <div className="snap-start shrink-0 w-[260px] sm:w-[280px] md:w-auto bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]/60">
          <span className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">24h Volume Leaders</span>
          <span className="text-[10px] text-[#00F0FF] font-mono">Deep Liquidity</span>
        </div>
        <div className="space-y-3 mt-3">
          {volumeLeaders.map((c) => (
            <Link
              key={c.id}
              to={`/trade/${c.symbol}_USDT`}
              className="flex items-center justify-between hover:bg-[#141820] p-1.5 rounded-lg transition-colors group"
            >
              <div className="flex items-center space-x-2">
                <img src={c.image} alt={c.name} className="w-5 h-5 rounded-full" />
                <span className="text-xs font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                  {c.symbol}/USDT
                </span>
              </div>
              <div className="text-right font-mono">
                <div className="text-xs font-bold text-white tabular-nums">${(c.total_volume / 1e6).toFixed(1)}M</div>
                <div className="text-[10px] text-[#848E9C]">24h Turn</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Card 4: ONXC & Trending (EUR Markets) */}
      <div className="snap-start shrink-0 w-[260px] sm:w-[280px] md:w-auto bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]/60">
          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">ONXC & Trending</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-[#1F242D] text-[#848E9C] font-mono">EUR Markets</span>
          </div>
          <span className="text-[10px] text-[#00F0FF] font-mono font-bold">Native L1</span>
        </div>
        <div className="space-y-3 mt-3">
          {onxcAndTrending.map((c) => (
            <Link
              key={c.id}
              to={`/trade/${c.symbol}_USDT`}
              className="flex items-center justify-between hover:bg-[#141820] p-1.5 rounded-lg transition-colors group"
            >
              <div className="flex items-center space-x-2">
                <img src={c.image} alt={c.name} className="w-5 h-5 rounded-full" />
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                    {c.symbol}/USDT
                  </span>
                  {c.symbol.toUpperCase() === 'ONXC' && (
                    <span className="text-[9px] px-1 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-mono font-bold">
                      L1
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-xs font-bold text-white tabular-nums">${c.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                <div className={`text-[10px] ${c.price_change_percentage_24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                  {c.price_change_percentage_24h >= 0 ? '+' : ''}{c.price_change_percentage_24h.toFixed(2)}%
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarketOverviewCards;
