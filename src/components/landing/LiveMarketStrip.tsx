import React from 'react';
import { Link } from 'react-router-dom';
import type { RealCoin } from '../../services/marketTypes';
import TableSparkline from '../common/TableSparkline';

interface StripProps {
  coins: RealCoin[];
  loading: boolean;
}

export const LiveMarketStrip: React.FC<StripProps> = ({ coins, loading }) => {
  const preferred = ['BTC', 'ETH', 'SOL', 'ONXC'];
  const top4 = [
    ...preferred.map((sym) => coins.find((c) => c.symbol === sym)).filter(Boolean) as RealCoin[],
    ...coins.filter((c) => !preferred.includes(c.symbol)),
  ].slice(0, 4);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">Live Market Snapshot</h2>
          <p className="text-xs text-[#848E9C]">Real-time price ticks from institutional liquidity streams</p>
        </div>
        <Link
          to="/markets"
          className="text-xs font-semibold text-[#00F0FF] hover:underline flex items-center gap-1"
        >
          View All Markets →
        </Link>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-4 pb-3 lg:grid lg:grid-cols-4 no-scrollbar">
        {loading && top4.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="snap-start shrink-0 w-[240px] sm:w-[280px] lg:w-auto h-32 bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 animate-pulse"
              />
            ))
          : top4.map((coin) => {
              const isPositive = coin.price_change_percentage_24h >= 0;

              return (
                <div
                  key={coin.id}
                  className="snap-start shrink-0 w-[240px] sm:w-[280px] lg:w-auto bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 flex flex-col justify-between hover:border-[#00F0FF]/40 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" />
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1.5">
                          <span>{coin.symbol}/USDT</span>
                          {coin.isNativeL1 && (
                            <span className="text-[9px] px-1 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-mono">
                              L1
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#848E9C] truncate max-w-[100px]">{coin.name}</div>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-mono font-bold ${
                        isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {coin.price_change_percentage_24h.toFixed(2)}%
                    </span>
                  </div>

                  {/* Price & Sparkline */}
                  <div className="flex items-end justify-between mt-3 sm:mt-4">
                    <div>
                      <div className="text-sm sm:text-base font-bold font-mono text-white tabular-nums">
                        ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[10px] text-[#848E9C] font-mono">
                        Vol: ${(coin.total_volume / 1e6).toFixed(1)}M
                      </div>
                    </div>
                    <div className="w-20 h-7">
                      <TableSparkline
                        data={coin.sparkline_in_7d?.price}
                        isPositive={isPositive}
                        width={80}
                        height={28}
                      />
                    </div>
                  </div>

                  {/* Instant Trade Link */}
                  <div className="mt-3 sm:mt-4 pt-2.5 border-t border-[#1F242D]/60 flex justify-end">
                    <Link
                      to={`/trade/${coin.symbol}_USDT`}
                      className="text-xs font-bold text-[#00F0FF] hover:text-white transition-colors"
                    >
                      Trade Now →
                    </Link>
                  </div>
                </div>
              );
            })}
      </div>
    </section>
  );
};

export default LiveMarketStrip;
