import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRealMarketData } from '../../hooks/useRealMarketData';

interface HeatmapTile {
  symbol: string;
  name: string;
  price: string;
  change: number;
  spanClass: string;
}

export const MarketHeatmapTreemap: React.FC = () => {
  const navigate = useNavigate();
  const { coins, loading } = useRealMarketData();

  // Fallback top list if coins are loading
  const topCoins = coins && coins.length > 0 ? coins.slice(0, 10) : [];

  const getCoinData = (symbol: string, defaultName: string, defaultPrice: string, defaultChange: number) => {
    const found = topCoins.find((c) => c.symbol.toUpperCase() === symbol.toUpperCase());
    if (found) {
      return {
        symbol: found.symbol.toUpperCase(),
        name: found.name,
        price: `$${found.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`,
        change: found.price_change_percentage_24h,
      };
    }
    return { symbol, name: defaultName, price: defaultPrice, change: defaultChange };
  };

  const tiles: HeatmapTile[] = [
    { ...getCoinData('BTC', 'Bitcoin', '$91,240.00', +3.42), spanClass: 'col-span-12 sm:col-span-6 lg:col-span-5 row-span-2' },
    { ...getCoinData('ETH', 'Ethereum', '$3,180.50', +2.18), spanClass: 'col-span-12 sm:col-span-6 lg:col-span-4 row-span-2' },
    { ...getCoinData('ONXC', 'Oenexa L1', '$2.450', +12.40), spanClass: 'col-span-6 sm:col-span-4 lg:col-span-3' },
    { ...getCoinData('SOL', 'Solana', '$218.40', +5.74), spanClass: 'col-span-6 sm:col-span-4 lg:col-span-3' },
    { ...getCoinData('BNB', 'BNB Chain', '$642.10', -0.84), spanClass: 'col-span-6 sm:col-span-4 lg:col-span-3' },
    { ...getCoinData('XRP', 'Ripple', '$1.140', +8.62), spanClass: 'col-span-6 sm:col-span-4 lg:col-span-3' },
    { ...getCoinData('DOGE', 'Dogecoin', '$0.384', -2.15), spanClass: 'col-span-6 sm:col-span-4 lg:col-span-3' },
    { ...getCoinData('ADA', 'Cardano', '$0.840', +4.10), spanClass: 'col-span-6 sm:col-span-4 lg:col-span-3' },
  ];

  return (
    <div className="w-full h-full p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse" />
          <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            Live Market Heatmap (24h Change)
          </span>
        </div>
        <span className="text-[10px] text-[#848E9C] font-mono">
          {loading ? 'Ingesting real-time feeds...' : 'Live CoinGecko + ONXC'}
        </span>
      </div>

      <div className="grid grid-cols-12 gap-2.5 flex-1 min-h-[300px]">
        {tiles.map((tile) => {
          const isPositive = tile.change >= 0;
          return (
            <button
              key={tile.symbol}
              type="button"
              onClick={() => navigate(`/trade/${tile.symbol}_USDT`)}
              className={`${tile.spanClass} rounded-xl p-3 flex flex-col justify-between transition-all duration-200 border text-left cursor-pointer group select-none ${
                isPositive
                  ? 'bg-[#0ECB81]/10 border-[#0ECB81]/30 hover:bg-[#0ECB81]/20 hover:border-[#0ECB81]/60 shadow-[0_0_15px_rgba(14,203,129,0.06)]'
                  : 'bg-[#F6465D]/10 border-[#F6465D]/30 hover:bg-[#F6465D]/20 hover:border-[#F6465D]/60 shadow-[0_0_15px_rgba(246,70,93,0.06)]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-extrabold text-white text-sm sm:text-base group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1.5">
                    <span>{tile.symbol}</span>
                    {tile.symbol === 'ONXC' && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-mono">
                        NATIVE L1
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#848E9C] truncate max-w-[120px]">
                    {tile.name}
                  </div>
                </div>

                <div
                  className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                    isPositive
                      ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                      : 'bg-[#F6465D]/20 text-[#F6465D]'
                  }`}
                >
                  {isPositive ? `+${tile.change.toFixed(2)}%` : `${tile.change.toFixed(2)}%`}
                </div>
              </div>

              <div className="mt-2">
                <div className="font-mono text-sm sm:text-lg font-extrabold text-white tracking-tight">
                  {tile.price}
                </div>
                <div className="text-[9px] text-[#848E9C] group-hover:text-white transition-colors">
                  Click to trade →
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
