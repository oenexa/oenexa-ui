import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRealMarketData } from '../../hooks/useRealMarketData';

interface CoreAsset {
  symbol: string;
  name: string;
  category: 'majors' | 'l1' | 'trending';
  defaultPrice: string;
  defaultChange: number;
  badge?: string;
  sparkline: number[];
}

export const AssetGatewaySection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'majors' | 'l1' | 'trending'>('majors');
  const { coins } = useRealMarketData();

  const assets: CoreAsset[] = [
    {
      symbol: 'BTC',
      name: 'Bitcoin',
      category: 'majors',
      defaultPrice: '$91,240.00',
      defaultChange: +3.42,
      sparkline: [88000, 88500, 89200, 88900, 90100, 91240],
    },
    {
      symbol: 'ETH',
      name: 'Ethereum',
      category: 'majors',
      defaultPrice: '$3,180.50',
      defaultChange: +2.18,
      sparkline: [3050, 3080, 3120, 3100, 3150, 3180],
    },
    {
      symbol: 'ONXC',
      name: 'OENEXA Coin',
      category: 'l1',
      defaultPrice: '$2.450',
      defaultChange: +12.40,
      badge: 'NATIVE L1',
      sparkline: [2.10, 2.15, 2.22, 2.30, 2.38, 2.45],
    },
    {
      symbol: 'SOL',
      name: 'Solana',
      category: 'l1',
      defaultPrice: '$218.40',
      defaultChange: +5.74,
      sparkline: [202, 205, 210, 208, 214, 218],
    },
    {
      symbol: 'BNB',
      name: 'BNB Chain',
      category: 'majors',
      defaultPrice: '$642.10',
      defaultChange: -0.84,
      sparkline: [650, 648, 645, 644, 643, 642],
    },
    {
      symbol: 'XRP',
      name: 'Ripple',
      category: 'trending',
      defaultPrice: '$1.140',
      defaultChange: +8.62,
      sparkline: [0.98, 1.02, 1.05, 1.08, 1.10, 1.14],
    },
  ];

  // Merge live coin prices if available
  const getAssetPriceAndChange = (asset: CoreAsset) => {
    const live = coins.find((c) => c.symbol.toUpperCase() === asset.symbol.toUpperCase());
    if (live) {
      return {
        price: `$${live.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`,
        change: live.price_change_percentage_24h,
      };
    }
    return { price: asset.defaultPrice, change: asset.defaultChange };
  };

  const filteredAssets = activeTab === 'majors'
    ? assets.filter((a) => a.category === 'majors' || a.symbol === 'ONXC')
    : assets.filter((a) => a.category === activeTab);

  return (
    <section className="w-full py-16 bg-[#000000] border-b border-[#1F242D] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold text-[#00F0FF] mb-2 uppercase tracking-wider">
              <span>Multi-Asset Liquidity Pool</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Your Gateway to Global Core Assets
            </h2>
            <p className="text-xs sm:text-sm text-[#848E9C] mt-1 max-w-xl">
              Access deep spot and perpetual markets across Bitcoin, Ethereum, and the native ONXC Layer-1 blockchain.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex bg-[#11141A] border border-[#1F242D] rounded-xl p-1 mt-4 md:mt-0 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('majors')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'majors'
                  ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Core Majors
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('l1')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'l1'
                  ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Layer-1 Chains
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('trending')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'trending'
                  ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Trending Alpha
            </button>
          </div>
        </div>

        {/* Asset Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => {
            const { price, change } = getAssetPriceAndChange(asset);
            const isPositive = change >= 0;

            return (
              <div
                key={asset.symbol}
                className="bg-[#0D1015] border border-[#1F242D] hover:border-[#00F0FF]/40 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#141820] border border-[#1F242D] flex items-center justify-center font-bold text-sm text-white group-hover:border-[#00F0FF]/50 transition-colors">
                        {asset.symbol.slice(0, 3)}
                      </div>
                      <div>
                        <div className="font-extrabold text-white text-sm flex items-center space-x-1.5">
                          <span>{asset.symbol}</span>
                          {asset.badge && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-mono font-bold">
                              {asset.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#848E9C]">{asset.name}</div>
                      </div>
                    </div>

                    <div
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        isPositive
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                          : 'bg-[#F6465D]/15 text-[#F6465D]'
                      }`}
                    >
                      {isPositive ? `+${change.toFixed(2)}%` : `${change.toFixed(2)}%`}
                    </div>
                  </div>

                  <div className="font-mono text-xl font-black text-white mb-3">
                    {price}
                  </div>

                  {/* Sparkline Visual */}
                  <div className="w-full h-10 mb-4">
                    <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
                      <polyline
                        fill="none"
                        stroke={isPositive ? '#0ECB81' : '#F6465D'}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points="0,25 20,20 40,22 60,15 80,18 100,5"
                      />
                    </svg>
                  </div>
                </div>

                <Link
                  to={`/trade/${asset.symbol}_USDT`}
                  className="w-full py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] group-hover:bg-[#00F0FF] group-hover:text-black group-hover:border-[#00F0FF] text-white font-bold text-xs text-center transition-all duration-200"
                >
                  Trade {asset.symbol} →
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
