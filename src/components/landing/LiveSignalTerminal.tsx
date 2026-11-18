import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface TradeSignal {
  id: string;
  pair: string;
  type: 'STRONG BUY' | 'ACCUMULATION' | 'MOMENTUM BUY' | 'BREAKOUT';
  price: string;
  target: string;
  stopLoss: string;
  confidence: number;
  timeframe: string;
  rationale: string;
  venueDepth: string;
}

export const LiveSignalTerminal: React.FC = () => {
  const [pulseIndex, setPulseIndex] = useState(0);

  const signals: TradeSignal[] = [
    {
      id: 'sig-btc',
      pair: 'BTC / USDT',
      type: 'STRONG BUY',
      price: '$68,520.00',
      target: '$72,400.00',
      stopLoss: '$66,950.00',
      confidence: 98.4,
      timeframe: '4H / 1D',
      rationale: 'Consolidated VWAP Breakout • +$42M Whale Delta',
      venueDepth: 'Binance + Coinbase + Kraken Depth',
    },
    {
      id: 'sig-eth',
      pair: 'ETH / USDT',
      type: 'ACCUMULATION',
      price: '$3,550.25',
      target: '$3,820.00',
      stopLoss: '$3,420.00',
      confidence: 96.1,
      timeframe: '1H / 4H',
      rationale: 'Institutional Inflow • Ask Wall Absorption',
      venueDepth: 'OKX + Bybit + KuCoin Depth',
    },
    {
      id: 'sig-sol',
      pair: 'SOL / USDT',
      type: 'MOMENTUM BUY',
      price: '$180.40',
      target: '$198.50',
      stopLoss: '$174.00',
      confidence: 94.8,
      timeframe: '15M / 1H',
      rationale: 'Liquidity Vacuum Spike • 12ms Fill Execution',
      venueDepth: 'Direct Smart Order Routing (SOR)',
    },
  ];

  // Rotate flashing active beacon
  useEffect(() => {
    const timer = setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % signals.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [signals.length]);

  return (
    <div className="w-full max-w-lg bg-bg-panel/85 backdrop-blur-xl border border-border/80 rounded-2xl p-5 shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-brand-yellow/40">
      {/* Ambient Top Glow */}
      <div className="absolute -top-16 -right-16 w-44 h-44 bg-brand-yellow/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3.5 border-b border-border/70 relative z-10">
        <div className="flex items-center space-x-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-text-primary">
            Institutional Signal Radar
          </span>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-text-secondary">
          <span className="px-2 py-0.5 rounded bg-bg-base/80 border border-border text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
            0.72ms Latency
          </span>
          <span className="hidden sm:inline-block text-[10px] text-text-muted">
            SOR Multi-Venue
          </span>
        </div>
      </div>

      {/* Live Active Signals Stack */}
      <div className="mt-3.5 space-y-3 relative z-10">
        {signals.map((sig, idx) => {
          const isActive = idx === pulseIndex;
          return (
            <div
              key={sig.id}
              className={`p-3.5 rounded-xl border transition-all duration-300 ${
                isActive
                  ? 'bg-bg-hover/90 border-emerald-500/50 shadow-md shadow-emerald-500/5'
                  : 'bg-bg-base/60 border-border/70 hover:border-border'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-text-primary tracking-tight font-mono">
                    {sig.pair}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                    {sig.type}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                    {sig.price}
                  </span>
                </div>
              </div>

              {/* Rationale & Depth */}
              <div className="text-[11px] text-text-secondary leading-tight mb-2">
                {sig.rationale}
              </div>

              {/* Targets & Confidence Meter */}
              <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[10px]">
                <div className="flex space-x-3 text-text-muted font-mono">
                  <span>Target: <strong className="text-text-primary">{sig.target}</strong></span>
                  <span>SL: <strong className="text-text-secondary">{sig.stopLoss}</strong></span>
                </div>

                <div className="flex items-center space-x-1.5">
                  <div className="w-16 h-1.5 bg-bg-panel rounded-full overflow-hidden border border-border/40">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-brand-yellow rounded-full"
                      style={{ width: `${sig.confidence}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {sig.confidence}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desk Monitoring Status Footer */}
      <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-2 text-[11px] text-text-secondary">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>Active Quants Monitoring Desks: <strong className="text-text-primary">London • NYC • Zurich</strong></span>
        </div>

        <Link
          to="/trade"
          className="text-xs font-bold text-amber-600 dark:text-brand-yellow hover:text-amber-700 dark:hover:text-yellow-400 flex items-center space-x-1 transition-colors"
        >
          <span>Trade Signals</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
};

export default LiveSignalTerminal;
