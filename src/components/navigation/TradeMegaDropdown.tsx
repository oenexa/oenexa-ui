import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface QuickPair {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  tab: 'USDT' | 'USDC' | 'EUR' | 'BTC';
}

const QUICK_PAIRS: QuickPair[] = [
  { symbol: 'BTC/USDT', name: 'Bitcoin', price: '$68,420.50', change: '+3.42%', isPositive: true, tab: 'USDT' },
  { symbol: 'ETH/USDT', name: 'Ethereum', price: '$3,540.80', change: '+2.15%', isPositive: true, tab: 'USDT' },
  { symbol: 'SOL/USDT', name: 'Solana', price: '$182.40', change: '+5.62%', isPositive: true, tab: 'USDT' },
  { symbol: 'DNY/USDT', name: 'Duniyani', price: '$14.82', change: '+18.40%', isPositive: true, tab: 'USDT' },
  { symbol: 'BTC/USDC', name: 'Bitcoin', price: '$68,425.00', change: '+3.39%', isPositive: true, tab: 'USDC' },
  { symbol: 'ETH/USDC', name: 'Ethereum', price: '$3,541.20', change: '+2.18%', isPositive: true, tab: 'USDC' },
  { symbol: 'BTC/EUR', name: 'Bitcoin EUR', price: '€63,105.10', change: '+3.15%', isPositive: true, tab: 'EUR' },
  { symbol: 'ETH/EUR', name: 'Ethereum EUR', price: '€3,265.40', change: '+1.92%', isPositive: true, tab: 'EUR' },
  { symbol: 'ETH/BTC', name: 'Ether / BTC', price: '0.05175', change: '-1.12%', isPositive: false, tab: 'BTC' },
  { symbol: 'SOL/BTC', name: 'Solana / BTC', price: '0.00266', change: '+2.14%', isPositive: true, tab: 'BTC' },
];

export const TradeMegaDropdown: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [activeQuote, setActiveQuote] = useState<'USDT' | 'USDC' | 'EUR' | 'BTC'>('USDT');
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredPairs = QUICK_PAIRS.filter((p) => p.tab === activeQuote).filter(
    (p) =>
      p.symbol.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      onMouseLeave={onClose}
      className="absolute top-full left-0 mt-0 w-[840px] bg-[#11141A] border border-[#1F242D] rounded-2xl shadow-2xl p-6 grid grid-cols-12 gap-6 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-top-1 duration-150"
    >
      {/* Column 1: Core Trade Execution */}
      <div className="col-span-4 border-r border-[#1F242D]/80 pr-5 space-y-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
          Core Trade
        </div>
        <div className="space-y-1">
          <Link
            to="/trade?type=spot"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors flex items-center justify-between">
              <span>Spot Trading</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00F0FF]/15 text-[#00F0FF]">Deep Depth</span>
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Buy & sell crypto with ultra-low slippage and sub-ms latency.
            </p>
          </Link>

          <Link
            to="/trade?type=margin"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors flex items-center justify-between">
              <span>Margin Trading</span>
              <span className="text-[10px] font-mono text-emerald-400">Up to 10x</span>
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Leverage your portfolio with isolated and cross risk modes.
            </p>
          </Link>

          <Link
            to="/trade?type=dex"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors">
              Onchain DEX Terminal
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Trade emerging on-chain tokens directly from your Spot balance.
            </p>
          </Link>

          <Link
            to="/trade?type=convert"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors">
              Convert & Block Trade
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Zero-fee instant conversion & high-volume institutional OTC.
            </p>
          </Link>
        </div>
      </div>

      {/* Column 2: Explore & Automation */}
      <div className="col-span-4 border-r border-[#1F242D]/80 pr-5 space-y-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
          Explore & Alpha
        </div>
        <div className="space-y-1">
          <Link
            to="/markets"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors flex items-center justify-between">
              <span>OENEXA Launchhub</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">New</span>
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Early-stage seed access to vetted AI, DePIN & L1 protocols.
            </p>
          </Link>

          <Link
            to="/trade?tab=copy"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors">
              Copy Trading
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Auto-replicate trades from verified institutional managers.
            </p>
          </Link>

          <Link
            to="/trade?tab=bots"
            onClick={onClose}
            className="group flex flex-col p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors flex items-center justify-between">
              <span>AI Trading Bots</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono">24/7 Swarm</span>
            </div>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Automated Spot Grid, DCA, and sub-ms arbitrage algorithms.
            </p>
          </Link>
        </div>
      </div>

      {/* Column 3: Quick Pair Search Panel */}
      <div className="col-span-4 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C] flex items-center justify-between">
          <span>Quick Market Pairs</span>
          <span className="text-[10px] text-[#00F0FF] font-mono">Live WebSocket</span>
        </div>

        {/* Search input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search coin / pair..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#090B0E] border border-[#1F242D] rounded-lg px-3 py-1.5 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
          />
        </div>

        {/* Currency Tabs */}
        <div className="flex items-center space-x-1 border-b border-[#1F242D] pb-1">
          {(['USDT', 'USDC', 'EUR', 'BTC'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveQuote(tab)}
              className={`px-2 py-1 text-[11px] font-bold rounded transition-colors ${
                activeQuote === tab ? 'text-[#00F0FF] bg-[#00F0FF]/10' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Live Pair List */}
        <div className="space-y-1 max-h-48 overflow-y-auto no-scrollbar">
          {filteredPairs.map((pair) => (
            <Link
              key={pair.symbol}
              to={`/trade?symbol=${pair.symbol.replace('/', '')}`}
              onClick={onClose}
              className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[#161A22] transition-colors text-xs"
            >
              <div>
                <span className="font-bold text-white">{pair.symbol}</span>
                <span className="text-[10px] text-[#848E9C] block">{pair.name}</span>
              </div>
              <div className="text-right tabular-nums">
                <span className="font-mono text-white text-xs">{pair.price}</span>
                <span
                  className={`text-[10px] font-mono font-bold block ${
                    pair.isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {pair.change}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TradeMegaDropdown;
