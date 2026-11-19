import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMarketList } from '../../hooks/useMarketData';
import { CoinIcon } from '../common/CoinIcon';
import { Sparkline } from '../common/Sparkline';

export const BitgetTickerRibbon: React.FC = () => {
  const { coins } = useMarketList();
  const navigate = useNavigate();

  // Pick top 5 featured coins for Bitget-style ribbon
  const ribbonCoins = React.useMemo(() => {
    if (!coins || coins.length === 0) return [];
    const featuredSymbols = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'];
    const selected = coins.filter((c) => featuredSymbols.includes(c.symbol));
    return selected.length >= 4 ? selected.slice(0, 5) : coins.slice(0, 5);
  }, [coins]);

  const formatPrice = (price: number, precision: number) => {
    return '$' + price.toLocaleString(undefined, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });
  };

  if (ribbonCoins.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {ribbonCoins.map((coin) => {
          const isPositive = coin.change24h >= 0;

          return (
            <div
              key={coin.pair}
              onClick={() => navigate(`/trade?symbol=${coin.pair}`)}
              className="group bg-bg-panel/80 hover:bg-bg-hover/90 border border-border/80 hover:border-brand-cyan/50 dark:hover:border-brand-cyan/40 rounded-xl p-3.5 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg hover:shadow-brand-cyan/5 flex flex-col justify-between"
            >
              {/* Coin Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <CoinIcon symbol={coin.symbol} size="xs" />
                  <span className="font-bold text-xs text-text-primary group-hover:text-brand-cyan transition-colors">
                    {coin.symbol}
                  </span>
                  <span className="text-[10px] text-text-muted">/USDT</span>
                </div>
                <div
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isPositive
                      ? 'bg-trade-green/15 text-trade-green dark:text-trade-green'
                      : 'bg-trade-red/15 text-trade-red dark:text-trade-red'
                  }`}
                >
                  {isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%
                </div>
              </div>

              {/* Price & Sparkline */}
              <div className="flex items-end justify-between mt-1">
                <div>
                  <div className="text-sm font-extrabold text-text-primary font-mono tracking-tight">
                    {formatPrice(coin.price, coin.precision)}
                  </div>
                  <div className="text-[10px] text-text-muted">
                    Vol ${(coin.volume24h / 1_000_000).toFixed(1)}M
                  </div>
                </div>

                <div className="w-16 h-7 opacity-85 group-hover:opacity-100 transition-opacity">
                  <Sparkline
                    data={coin.sparkline}
                    isPositive={isPositive}
                    width={64}
                    height={24}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BitgetTickerRibbon;
