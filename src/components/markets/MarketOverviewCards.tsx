import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface OverviewPair {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  sparkline: number[];
}

const MiniSparkline: React.FC<{ data: number[]; isPositive: boolean }> = ({ data, isPositive }) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 60;
  const height = 20;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={isPositive ? '#0ECB81' : '#F6465D'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export const MarketOverviewCards: React.FC = () => {
  const [onchainTab, setOnchainTab] = useState<'Trending' | 'Latest'>('Trending');

  const cryptoPairs: OverviewPair[] = [
    { symbol: 'BTC/USDT', name: 'Bitcoin', price: '$68,420.50', change: '+3.42%', isPositive: true, sparkline: [66800, 67200, 67500, 68100, 68420] },
    { symbol: 'ETH/USDT', name: 'Ethereum', price: '$3,540.80', change: '+2.15%', isPositive: true, sparkline: [3450, 3480, 3510, 3530, 3540] },
    { symbol: 'XRP/USDT', name: 'XRP Ledger', price: '$1.1450', change: '+12.40%', isPositive: true, sparkline: [0.98, 1.04, 1.08, 1.12, 1.145] },
  ];

  const stockPairs: OverviewPair[] = [
    { symbol: 'TSLAon/USDT', name: 'Tesla Inc.', price: '$342.10', change: '+4.85%', isPositive: true, sparkline: [324, 332, 336, 340, 342.1] },
    { symbol: 'NVDAon/USDT', name: 'NVIDIA Corp.', price: '$146.80', change: '+3.12%', isPositive: true, sparkline: [141, 143, 145, 146, 146.8] },
    { symbol: 'MSTRon/USDT', name: 'MicroStrategy', price: '$384.50', change: '+8.94%', isPositive: true, sparkline: [350, 364, 372, 381, 384.5] },
  ];

  const commodityPairs: OverviewPair[] = [
    { symbol: 'XAU/USD', name: 'Spot Gold', price: '$2,742.60', change: '+0.84%', isPositive: true, sparkline: [2728, 2735, 2739, 2745, 2742.6] },
    { symbol: 'XAG/USD', name: 'Spot Silver', price: '$31.85', change: '-1.24%', isPositive: false, sparkline: [32.4, 32.0, 31.6, 31.9, 31.85] },
    { symbol: 'WTI/USD', name: 'Crude Oil', price: '$69.45', change: '+1.65%', isPositive: true, sparkline: [68.1, 68.9, 69.2, 69.8, 69.45] },
  ];

  const onchainPairs: OverviewPair[] = onchainTab === 'Trending'
    ? [
        { symbol: 'DNY/USDT', name: 'Duniyani AI', price: '$14.82', change: '+18.40%', isPositive: true, sparkline: [12.1, 13.2, 14.5, 14.82] },
        { symbol: 'QBC/USDT', name: 'Quantum Block', price: '$4.65', change: '+9.20%', isPositive: true, sparkline: [4.15, 4.45, 4.6, 4.65] },
        { symbol: 'ONXC/USDT', name: 'Oenexa Native', price: '$2.58', change: '+6.18%', isPositive: true, sparkline: [2.39, 2.46, 2.54, 2.58] },
      ]
    : [
        { symbol: 'RAY/USDT', name: 'Raydium', price: '$5.40', change: '+4.12%', isPositive: true, sparkline: [5.1, 5.25, 5.35, 5.4] },
        { symbol: 'JUP/USDT', name: 'Jupiter DEX', price: '$1.12', change: '+3.85%', isPositive: true, sparkline: [1.05, 1.08, 1.11, 1.12] },
        { symbol: 'DEPIN/USDT', name: 'DePIN Index', price: '$0.84', change: '-0.95%', isPositive: false, sparkline: [0.86, 0.85, 0.83, 0.84] },
      ];

  const renderCard = (title: string, pairs: OverviewPair[], headerExtra?: React.ReactNode) => (
    <div className="bg-[#0D1015] border border-[#1F242D] rounded-xl p-4 flex flex-col justify-between hover:border-[#00F0FF]/30 transition-all">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#1F242D]/70 mb-2">
        <span className="font-extrabold text-xs text-white uppercase tracking-wider">
          {title}
        </span>
        {headerExtra}
      </div>

      <div className="space-y-2.5">
        {pairs.map((p) => (
          <Link
            key={p.symbol}
            to={`/trade?symbol=${p.symbol.replace('/', '')}`}
            className="flex items-center justify-between p-1.5 rounded-lg hover:bg-[#161A22] transition-colors group"
          >
            <div>
              <span className="font-bold text-xs text-white group-hover:text-[#00F0FF] transition-colors block">
                {p.symbol}
              </span>
              <span className="text-[10px] text-[#848E9C]">{p.name}</span>
            </div>

            <div className="flex items-center space-x-3">
              <MiniSparkline data={p.sparkline} isPositive={p.isPositive} />
              <div className="text-right tabular-nums w-20">
                <div className="text-xs font-mono font-bold text-white">{p.price}</div>
                <div
                  className={`text-[10px] font-mono font-bold ${
                    p.isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {p.change}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {renderCard('Crypto Hot', cryptoPairs)}
      {renderCard('Stocks (Tokenized)', stockPairs)}
      {renderCard('Commodities', commodityPairs)}
      {renderCard(
        'Onchain & DePIN',
        onchainPairs,
        <div className="flex space-x-1 bg-[#161A22] p-0.5 rounded-lg border border-[#1F242D]">
          {(['Trending', 'Latest'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setOnchainTab(t)}
              className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all cursor-pointer ${
                onchainTab === t ? 'bg-[#00F0FF] text-black' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketOverviewCards;
