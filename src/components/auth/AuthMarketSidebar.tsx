import React from 'react';
import { Link } from 'react-router-dom';
import { useMarketList } from '../../hooks/useMarketData';
import { CoinIcon } from '../common/CoinIcon';
import { Sparkline } from '../common/Sparkline';
import { useLanguage } from '../../hooks/useLanguage';

export const AuthMarketSidebar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { coins, isConnected } = useMarketList();
  const { t } = useLanguage();

  // Show top 7 popular coins
  const displayCoins = coins.slice(0, 7);

  return (
    <div
      className={`bg-bg-panel/85 border border-border/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Header with Live Status */}
        <div className="flex items-center justify-between pb-4 border-b border-border/70 mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="relative flex h-2.5 w-2.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isConnected ? 'bg-trade-green' : 'bg-brand-yellow'
                }`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  isConnected ? 'bg-trade-green' : 'bg-brand-yellow'
                }`}
              ></span>
            </div>
            <h3 className="text-base font-bold text-text-primary tracking-wide">
              {t('market.liveMarkets')}
            </h3>
          </div>

          <Link
            to="/markets"
            className="text-xs font-semibold text-brand-yellow hover:underline transition-colors flex items-center space-x-1"
          >
            <span>{t('market.viewAll')}</span>
            <span>→</span>
          </Link>
        </div>

        {/* Live Market List */}
        <div className="space-y-2.5">
          {displayCoins.map((coin) => {
            const isPositive = coin.change24h >= 0;
            return (
              <Link
                key={coin.symbol}
                to={`/trade?pair=${coin.symbol}`}
                className="group flex items-center justify-between p-2.5 rounded-xl bg-bg-base/50 hover:bg-bg-hover/80 border border-border/40 hover:border-brand-yellow/30 transition-all duration-200"
              >
                {/* Coin Icon & Symbol */}
                <div className="flex items-center space-x-3 min-w-[110px]">
                  <CoinIcon symbol={coin.symbol} size="sm" />
                  <div>
                    <div className="text-xs font-bold text-text-primary group-hover:text-brand-yellow transition-colors flex items-center space-x-1">
                      <span>{coin.symbol}</span>
                      <span className="text-[10px] text-text-muted font-normal">/USDT</span>
                    </div>
                    <div className="text-[10px] text-text-secondary truncate max-w-[85px]">
                      {coin.name}
                    </div>
                  </div>
                </div>

                {/* Mini Sparkline Chart */}
                <div className="hidden sm:block w-16 h-7">
                  <Sparkline
                    data={coin.sparkline}
                    isPositive={isPositive}
                    width={64}
                    height={28}
                  />
                </div>

                {/* Price and 24h Change */}
                <div className="text-right">
                  <div className="text-xs font-mono font-bold text-text-primary">
                    ${coin.price >= 1 ? coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : coin.price.toFixed(4)}
                  </div>
                  <div
                    className={`text-[11px] font-mono font-semibold inline-flex items-center space-x-0.5 ${
                      isPositive ? 'text-trade-green' : 'text-trade-red'
                    }`}
                  >
                    <span>{isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer Info Banner */}
      <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between text-[11px] text-text-muted">
        <span>⚡ Institutional Matching: &lt;10μs</span>
        <span className="text-text-secondary font-mono">Binance WebSocket L2</span>
      </div>
    </div>
  );
};

export default AuthMarketSidebar;
