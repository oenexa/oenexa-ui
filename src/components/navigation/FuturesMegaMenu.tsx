import React from 'react';
import { Link } from 'react-router-dom';

interface FuturesMegaMenuProps {
  onClose: () => void;
}

export const FuturesMegaMenu: React.FC<FuturesMegaMenuProps> = ({ onClose }) => {
  const hotPairs = [
    { symbol: 'BTCUSDT', name: 'Bitcoin Perp', price: '$91,240', change: '+3.42%', positive: true, lev: '125x' },
    { symbol: 'ETHUSDT', name: 'Ethereum Perp', price: '$3,180.50', change: '+2.18%', positive: true, lev: '100x' },
    { symbol: 'SOLUSDT', name: 'Solana Perp', price: '$218.40', change: '+5.74%', positive: true, lev: '50x' },
    { symbol: 'ONXCUSDT', name: 'ONXC Native Perp', price: '$2.450', change: '+12.40%', positive: true, lev: '20x' },
  ];

  return (
    <div
      role="menu"
      className="absolute left-0 top-full mt-2 w-[620px] bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-2xl p-5 z-50 grid grid-cols-12 gap-5 text-xs animate-fadeIn select-none"
    >
      {/* Column 1: Contract Types */}
      <div className="col-span-6 border-r border-[#1F242D] pr-4 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
          Derivative Contracts
        </div>

        <div className="space-y-1.5">
          <Link
            to="/trade/BTC_USDT"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-[#00F0FF] group-hover:border-[#00F0FF]">
              ⚡
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1.5">
                <span>USDT-M Perpetual</span>
                <span className="px-1.5 py-0.2 bg-[#00F0FF]/15 text-[#00F0FF] text-[9px] rounded font-mono font-bold">
                  125x
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Linear contracts settled in USDT with cross/isolated margin
              </p>
            </div>
          </Link>

          <Link
            to="/trade/BTC_USDT"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-amber-400 group-hover:border-amber-400">
              🪙
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-amber-400 transition-colors flex items-center space-x-1.5">
                <span>Coin-M Perpetual</span>
                <span className="px-1.5 py-0.2 bg-amber-400/15 text-amber-400 text-[9px] rounded font-mono font-bold">
                  100x
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Inverse contracts margined and settled in underlying crypto
              </p>
            </div>
          </Link>

          <Link
            to="/trade/BTC_USDT"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-[#0ECB81] group-hover:border-[#0ECB81]">
              🛡️
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-[#0ECB81] transition-colors">
                USDC-M Futures
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Audited stablecoin derivatives for corporate balance sheet hedging
              </p>
            </div>
          </Link>

          <Link
            to="/docs"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-slate-300 group-hover:border-white">
              📖
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-white transition-colors">
                Funding Rates & Guide
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Real-time 8-hour funding rates, mark price logic, and liquidation index
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Column 2: Hot Perpetual Markets */}
      <div className="col-span-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
            Top Perpetual Markets
          </span>
          <Link
            to="/markets"
            onClick={onClose}
            className="text-[11px] text-[#00F0FF] hover:underline"
          >
            View all 150+ →
          </Link>
        </div>

        <div className="space-y-1.5">
          {hotPairs.map((pair) => (
            <Link
              key={pair.symbol}
              to={`/trade/${pair.symbol.replace('USDT', '_USDT')}`}
              onClick={onClose}
              className="flex items-center justify-between p-2 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors group"
            >
              <div>
                <div className="font-bold text-white group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1.5">
                  <span className="font-mono">{pair.symbol}</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-[#1F242D] text-[#848E9C] font-mono">
                    {pair.lev}
                  </span>
                </div>
                <div className="text-[10px] text-[#848E9C]">{pair.name}</div>
              </div>

              <div className="text-right">
                <div className="font-mono font-bold text-white">{pair.price}</div>
                <div
                  className={`text-[10px] font-mono ${
                    pair.positive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {pair.change}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
