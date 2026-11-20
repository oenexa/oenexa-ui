import React from 'react';

export const GlobalIndexTickerStrip: React.FC = () => {
  const indices = [
    { label: 'Total Market Cap', value: '$3.28T', change: '+2.84%', positive: true },
    { label: '24h Global Volume', value: '$142.6B', change: '+5.12%', positive: true },
    { label: 'BTC Dominance', value: '58.4%', change: '-0.32%', positive: false },
    { label: 'ETH Gas', value: '11 Gwei', change: 'Normal', positive: true },
    { label: 'ONXC L1 Height', value: '#1,482,920', change: 'Finalized', positive: true },
    { label: 'L1 Network TPS', value: '4,850 TPS', change: '0.4s Finality', positive: true },
    { label: 'Fear & Greed Index', value: '82 (Extreme Greed)', change: '+4 pts', positive: true },
  ];

  return (
    <div className="w-full bg-[#090B0E] border-b border-[#1F242D] px-4 py-2 overflow-x-auto select-none no-scrollbar">
      <div className="flex items-center space-x-6 min-w-max text-[11px] font-mono">
        <div className="flex items-center space-x-1.5 text-[#00F0FF] font-bold">
          <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
          <span className="uppercase tracking-wider">Global Macro Index</span>
        </div>

        {indices.map((idx) => (
          <div key={idx.label} className="flex items-center space-x-1.5 text-[#848E9C]">
            <span>{idx.label}:</span>
            <span className="text-white font-bold">{idx.value}</span>
            <span
              className={`text-[10px] ${
                idx.positive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
              }`}
            >
              ({idx.change})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
