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
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-sm flex justify-center items-end md:items-stretch md:justify-end animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md max-h-[90vh] md:max-h-full bg-[#0D1015] border-t md:border-t-0 md:border-l border-[#1F242D] rounded-t-2xl md:rounded-none p-5 sm:p-6 text-white flex flex-col justify-between shadow-2xl overflow-y-auto"
      >
        {/* Mobile Pull Handle */}
        <div className="w-12 h-1.5 bg-[#1F242D] rounded-full mx-auto mb-3 md:hidden" />

        {/* Content Section */}
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]">
            <div className="flex items-center space-x-3">
              <img src={coin.image} alt={coin.name} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full" />
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg sm:text-xl font-bold">{coin.name}</h2>
                  <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded bg-[#1F242D] text-[#848E9C] font-mono">
                    #{coin.market_cap_rank}
                  </span>
                  {coin.isNativeL1 && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-bold">
                      Native L1
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#848E9C] font-mono">{coin.symbol}/USDT</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#141820] text-[#848E9C] hover:text-white flex items-center justify-center transition-colors text-sm"
            >
              ✕
            </button>
          </div>

          {/* Price Banner */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-[#141820] border border-[#1F242D]">
            <div className="text-xs text-[#848E9C]">Real-Time Market Rate</div>
            <div className="flex items-baseline space-x-2.5 mt-1">
              <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight tabular-nums">
                ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
              </span>
              <span className={`text-xs font-mono font-semibold ${isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                {isPositive ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
              </span>
            </div>
            <div className="text-[11px] text-[#848E9C] font-mono mt-1">
              ≈ €{coin.current_price_eur.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EUR
            </div>
          </div>

          {/* Deep Real Coin Metrics */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">
              {coin.isNativeL1 ? 'ONXC Layer-1 Blockchain Telemetry' : 'Institutional Market Metrics'}
            </h3>
            {loading ? (
              <div className="space-y-2 py-3">
                <div className="h-4 bg-[#141820] rounded animate-pulse" />
                <div className="h-4 bg-[#141820] rounded animate-pulse w-3/4" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D]">
                  <div className="text-[#848E9C] text-[11px]">Market Cap</div>
                  <div className="font-mono font-bold mt-0.5 tabular-nums">
                    ${coin.market_cap.toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D]">
                  <div className="text-[#848E9C] text-[11px]">24h Volume</div>
                  <div className="font-mono font-bold mt-0.5 tabular-nums">
                    ${coin.total_volume.toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D]">
                  <div className="text-[#848E9C] text-[11px]">24h Range</div>
                  <div className="font-mono mt-0.5 tabular-nums text-[10px]">
                    L: ${coin.low_24h.toLocaleString()} <br />
                    H: ${coin.high_24h.toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D]">
                  <div className="text-[#848E9C] text-[11px]">All-Time High</div>
                  <div className="font-mono font-bold mt-0.5 tabular-nums text-[#0ECB81]">
                    ${(details?.ath || coin.ath).toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D] col-span-2">
                  <div className="text-[#848E9C] text-[11px]">Circulating Supply</div>
                  <div className="font-mono font-bold mt-0.5 tabular-nums">
                    {coin.circulating_supply.toLocaleString()} {coin.symbol}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Project Summary & Verified Links */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[#848E9C] uppercase tracking-wider">
              Network Origin &amp; Links
            </h3>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              {details?.description || `${coin.name} multi-asset sovereign trading instrument.`}
            </p>
            <div className="flex items-center space-x-3 pt-1">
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
                  Block Explorer ↗
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Action CTA Button */}
        <div className="pt-4 border-t border-[#1F242D] mt-5">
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
  );
};

export default CoinDetailsDrawer;
