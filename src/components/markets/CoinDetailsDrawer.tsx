import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { RealCoin, DeepCoinMetadata } from '../../services/marketTypes';
import { realMarketService } from '../../services/realMarketService';

interface DrawerProps {
  isOpen: boolean;
  coin: RealCoin | null;
  onClose: () => void;
}

export const CoinDetailsDrawer: React.FC<DrawerProps> = ({ isOpen, coin, onClose }) => {
  const [details, setDetails] = useState<DeepCoinMetadata | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && coin) {
      setLoading(true);
      realMarketService
        .getCoinDetails(coin.id)
        .then((data) => setDetails(data))
        .finally(() => setLoading(false));
    } else {
      setDetails(null);
    }
  }, [isOpen, coin]);

  if (!isOpen || !coin) return null;

  const isPositive = coin.price_change_percentage_24h >= 0;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0D1015] border-l border-[#1F242D] text-white p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
          {/* Header */}
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#1F242D]">
              <div className="flex items-center space-x-3">
                <img src={coin.image} alt={coin.name} className="w-10 h-10 rounded-full" />
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-bold">{coin.name}</h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#1F242D] text-[#848E9C] font-mono">
                      #{coin.market_cap_rank}
                    </span>
                  </div>
                  <div className="text-xs text-[#848E9C] font-mono">{coin.symbol}/USDT</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-[#141820] text-[#848E9C] hover:text-white flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Price Banner */}
            <div className="p-4 rounded-xl bg-[#141820] border border-[#1F242D]">
              <div className="text-xs text-[#848E9C]">Real-Time Price</div>
              <div className="flex items-baseline space-x-3 mt-1">
                <span className="text-2xl font-bold font-mono tracking-tight tabular-nums">
                  ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                </span>
                <span className={`text-sm font-mono font-semibold ${isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                  {isPositive ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
                </span>
              </div>
              <div className="text-xs text-[#848E9C] font-mono mt-1">
                ≈ €{coin.current_price_eur.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} EUR
              </div>
            </div>

            {/* Deep Real Coin Metrics */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">
                Institutional Market Metrics
              </h3>
              {loading ? (
                <div className="space-y-2 py-4">
                  <div className="h-4 bg-[#141820] rounded animate-pulse" />
                  <div className="h-4 bg-[#141820] rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-[#141820] rounded animate-pulse w-1/2" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#141820] border border-[#1F242D]">
                    <div className="text-[#848E9C]">Market Cap</div>
                    <div className="font-mono font-bold mt-1 tabular-nums">
                      ${coin.market_cap.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141820] border border-[#1F242D]">
                    <div className="text-[#848E9C]">24h Volume</div>
                    <div className="font-mono font-bold mt-1 tabular-nums">
                      ${coin.total_volume.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141820] border border-[#1F242D]">
                    <div className="text-[#848E9C]">24h Range</div>
                    <div className="font-mono mt-1 tabular-nums text-[11px]">
                      L: ${coin.low_24h.toLocaleString()} <br />
                      H: ${coin.high_24h.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141820] border border-[#1F242D]">
                    <div className="text-[#848E9C]">All-Time High (ATH)</div>
                    <div className="font-mono font-bold mt-1 tabular-nums text-[#0ECB81]">
                      ${(details?.ath || coin.ath).toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141820] border border-[#1F242D] col-span-2">
                    <div className="text-[#848E9C]">Circulating Supply</div>
                    <div className="font-mono font-bold mt-1 tabular-nums">
                      {coin.circulating_supply.toLocaleString()} {coin.symbol}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Project Summary & Official Links */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">
                Verified Origin & Links
              </h3>
              <p className="text-xs text-[#848E9C] leading-relaxed">
                {details?.description || `${coin.name} is a top sovereign digital asset traded across global spot and derivative markets.`}
              </p>
              <div className="flex items-center space-x-3 pt-2">
                {details?.homepage && (
                  <a
                    href={details.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#00F0FF] hover:underline flex items-center gap-1 font-mono"
                  >
                    Official Site ↗
                  </a>
                )}
                {details?.explorer && (
                  <a
                    href={details.explorer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#848E9C] hover:text-white flex items-center gap-1 font-mono"
                  >
                    Explorer ↗
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Action CTA Button */}
          <div className="pt-6 border-t border-[#1F242D] mt-6">
            <Link
              to={`/trade/${coin.symbol}_USDT`}
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-sm flex items-center justify-center hover:bg-cyan-300 transition-colors shadow-lg shadow-[#00F0FF]/15"
            >
              Trade {coin.symbol}/USDT Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoinDetailsDrawer;
