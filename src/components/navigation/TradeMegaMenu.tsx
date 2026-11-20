import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface TradeMegaMenuProps {
  onClose: () => void;
}

export const TradeMegaMenu: React.FC<TradeMegaMenuProps> = ({ onClose }) => {
  const [botTab, setBotTab] = useState<'spot' | 'futures'>('spot');

  return (
    <div
      role="menu"
      className="absolute left-0 top-full mt-2 w-[780px] bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-2xl p-5 z-50 grid grid-cols-12 gap-5 text-xs animate-fadeIn select-none"
    >
      {/* Column 1: Core Spot Trading */}
      <div className="col-span-4 border-r border-[#1F242D] pr-4 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
          Trading Modes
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
              <div className="font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                Spot Trading
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Ultra-low latency matching engine with deep L2 orderbook
              </p>
            </div>
          </Link>

          <Link
            to="/trade/ONXC_USDT"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#00F0FF]/5 border border-[#00F0FF]/20 hover:bg-[#00F0FF]/10 transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#00F0FF]/20 flex items-center justify-center text-xs font-mono font-black text-[#00F0FF]">
              O
            </div>
            <div>
              <div className="font-bold text-[#00F0FF] flex items-center space-x-1.5">
                <span>ONXC Native Market</span>
                <span className="px-1.5 py-0.2 bg-[#00F0FF]/20 text-[9px] rounded font-mono font-black">
                  L1
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Direct Layer-1 native settlement with 0 bridge risk
              </p>
            </div>
          </Link>

          <Link
            to="/trade/BTC_USDT"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-[#0ECB81] group-hover:border-[#0ECB81]">
              📈
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-[#0ECB81] transition-colors flex items-center space-x-1.5">
                <span>Margin Trading</span>
                <span className="px-1.5 py-0.2 bg-[#0ECB81]/15 text-[#0ECB81] text-[9px] rounded font-mono">
                  10x Max
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Isolated & cross margin with competitive hourly borrowing rates
              </p>
            </div>
          </Link>

          <Link
            to="/portfolio"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-slate-300 group-hover:border-white">
              🔄
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-white transition-colors">
                Convert & Block OTC
              </div>
              <p className="text-[11px] text-[#848E9C]">
                0-fee instant swaps & large RFQ institutional liquidity
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Column 2: Explore & Social */}
      <div className="col-span-4 border-r border-[#1F242D] pr-4 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
          Explore & Social
        </div>

        <div className="space-y-1.5">
          <Link
            to="/prime"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-amber-400 group-hover:border-amber-400">
              🚀
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-amber-400 transition-colors flex items-center space-x-1.5">
                <span>OENEXA Prime</span>
                <span className="px-1.5 py-0.2 bg-amber-400/15 text-amber-400 text-[9px] rounded font-mono font-bold">
                  HOT
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Early-stage token launches & native ecosystem staking
              </p>
            </div>
          </Link>

          <Link
            to="/markets"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-indigo-400 group-hover:border-indigo-400">
              👥
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-indigo-400 transition-colors">
                Copy Trading
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Automatically mirror trades of verified top-performing quants
              </p>
            </div>
          </Link>

          <Link
            to="/markets"
            onClick={onClose}
            className="flex items-start space-x-2.5 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-xs text-pink-400 group-hover:border-pink-400">
              🌐
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-pink-400 transition-colors">
                Onchain DEX Liquidity
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Trade trending decentralized tokens directly from exchange wallet
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Column 3: Tabbed Trading Bots Panel */}
      <div className="col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
            Trading Bots
          </span>
          <div className="flex bg-[#11141A] border border-[#1F242D] rounded-lg p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => setBotTab('spot')}
              className={`px-2 py-0.5 rounded transition-colors ${
                botTab === 'spot'
                  ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Spot Bots
            </button>
            <button
              type="button"
              onClick={() => setBotTab('futures')}
              className={`px-2 py-0.5 rounded transition-colors ${
                botTab === 'futures'
                  ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Futures Bots
            </button>
          </div>
        </div>

        {botTab === 'spot' ? (
          <div className="space-y-2">
            <Link
              to="/trade/BTC_USDT"
              onClick={onClose}
              className="block p-2.5 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Spot Grid Bot</span>
                <span className="text-[10px] text-[#0ECB81] font-mono">+42.8% APY</span>
              </div>
              <p className="text-[10px] text-[#848E9C] mt-0.5">
                Automated buy-low sell-high ladder in ranging market conditions
              </p>
            </Link>

            <Link
              to="/trade/ETH_USDT"
              onClick={onClose}
              className="block p-2.5 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Infinity Grid</span>
                <span className="text-[10px] text-[#0ECB81] font-mono">+31.2% APY</span>
              </div>
              <p className="text-[10px] text-[#848E9C] mt-0.5">
                Never miss an upside breakout with infinite progressive scaling
              </p>
            </Link>

            <Link
              to="/trade/SOL_USDT"
              onClick={onClose}
              className="block p-2.5 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">DCA Martingale</span>
                <span className="text-[10px] text-[#0ECB81] font-mono">+28.5% APY</span>
              </div>
              <p className="text-[10px] text-[#848E9C] mt-0.5">
                Scale in on pullbacks and exit with dynamic profit targets
              </p>
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            <Link
              to="/trade/BTC_USDT"
              onClick={onClose}
              className="block p-2.5 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Futures Grid Bot</span>
                <span className="text-[10px] text-[#0ECB81] font-mono">+89.4% APY</span>
              </div>
              <p className="text-[10px] text-[#848E9C] mt-0.5">
                Leveraged long and short grid trading with automated risk stops
              </p>
            </Link>

            <Link
              to="/trade/ETH_USDT"
              onClick={onClose}
              className="block p-2.5 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Funding Arbitrage</span>
                <span className="text-[10px] text-[#0ECB81] font-mono">+18.7% APY</span>
              </div>
              <p className="text-[10px] text-[#848E9C] mt-0.5">
                Delta-neutral funding rate capture between Spot and Perp markets
              </p>
            </Link>

            <Link
              to="/trade/BTC_USDT"
              onClick={onClose}
              className="block p-2.5 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Institutional TWAP</span>
                <span className="text-[10px] text-[#00F0FF] font-mono">Algorithmic</span>
              </div>
              <p className="text-[10px] text-[#848E9C] mt-0.5">
                Execute large institutional orders over time to minimize market impact
              </p>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
