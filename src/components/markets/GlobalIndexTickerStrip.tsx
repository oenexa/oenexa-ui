import React from 'react';

interface IndexBenchmark {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
}

const BENCHMARKS: IndexBenchmark[] = [
  { symbol: 'BTC', name: 'Bitcoin', price: '$68,420.50', change: '+3.42%', isPositive: true },
  { symbol: 'ETH', name: 'Ethereum', price: '$3,540.80', change: '+2.15%', isPositive: true },
  { symbol: 'DNY', name: 'Duniyani AI', price: '$14.82', change: '+18.40%', isPositive: true },
  { symbol: 'NDX', name: 'NASDAQ 100', price: '$20,680.00', change: '+0.92%', isPositive: true },
  { symbol: 'XAU', name: 'Spot Gold', price: '$2,742.60', change: '+0.84%', isPositive: true },
  { symbol: 'EUR/USD', name: 'Euro / USD', price: '1.0542', change: '-0.28%', isPositive: false },
];

export const GlobalIndexTickerStrip: React.FC = () => {
  return (
    <div className="w-full bg-[#090B0E] border-b border-[#1F242D] py-2 px-4 sm:px-6 overflow-x-auto no-scrollbar">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 whitespace-nowrap text-xs">
        <div className="flex items-center space-x-1.5 text-[#848E9C] text-[11px] font-bold uppercase tracking-wider shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
          <span>Global Indices</span>
        </div>

        <div className="flex items-center space-x-6 sm:space-x-8">
          {BENCHMARKS.map((b) => (
            <div key={b.symbol} className="flex items-center space-x-2 text-xs">
              <span className="font-bold text-white">{b.symbol}</span>
              <span className="font-mono text-white/90 tabular-nums">{b.price}</span>
              <span
                className={`font-mono text-[11px] font-bold ${
                  b.isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {b.change}
              </span>
            </div>
          ))}
        </div>

        <div className="hidden xl:flex items-center text-[10px] text-[#848E9C] font-mono shrink-0">
          Feed: 12ms High-Frequency Tape
        </div>
      </div>
    </div>
  );
};

export default GlobalIndexTickerStrip;
