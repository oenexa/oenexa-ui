import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface StrategyBot {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  strategy: string;
  roi30d: number;
  winRate: number;
  copiers: number;
  maxDrawdown: number;
  aum: string;
  recommendedPair: string;
}

export const AiStrategySwarmShowcase: React.FC = () => {
  const navigate = useNavigate();
  const [copiedBotId, setCopiedBotId] = useState<string | null>(null);

  const strategyBots: StrategyBot[] = [
    {
      id: 'bot-quantum-alpha',
      name: 'Quantum Alpha Swarm',
      badge: '★ #1 Ranked AI',
      badgeColor: 'bg-brand-cyan/15 text-brand-cyan border-brand-cyan/30',
      strategy: 'Autonomous Multi-Agent Whale Delta Momentum',
      roi30d: 184.2,
      winRate: 93.8,
      copiers: 4821,
      maxDrawdown: 3.2,
      aum: '$14.2M',
      recommendedPair: 'BTCUSDT',
    },
    {
      id: 'bot-cross-arbitrage',
      name: 'SOR Cross-Venue Arb V3',
      badge: '⚡ 0.72ms Ultra-Low Risk',
      badgeColor: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
      strategy: 'Sub-millisecond Triangular Spread Arbitrage',
      roi30d: 76.4,
      winRate: 99.4,
      copiers: 6140,
      maxDrawdown: 0.8,
      aum: '$28.9M',
      recommendedPair: 'ETHUSDT',
    },
    {
      id: 'bot-pqc-maker',
      name: 'PQC Liquidity Maker',
      badge: '🛡️ Quantum-Safe L1',
      badgeColor: 'bg-brand-yellow/15 text-amber-700 dark:text-brand-yellow border-brand-yellow/30',
      strategy: 'Dynamic Knapsack Orderbook Microstructure',
      roi30d: 112.5,
      winRate: 89.2,
      copiers: 3290,
      maxDrawdown: 2.1,
      aum: '$9.7M',
      recommendedPair: 'SOLUSDT',
    },
  ];

  const handleCopyStrategy = (bot: StrategyBot) => {
    setCopiedBotId(bot.id);
    setTimeout(() => {
      navigate(`/trade?symbol=${bot.recommendedPair}&strategy=${bot.id}`);
    }, 600);
  };

  return (
    <div className="w-full bg-bg-panel/80 border border-border/80 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all">
      {/* Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-48 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-border/60">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-brand-cyan mb-1.5">
            <span>● BITGET-STYLE COPY TRADING HUB</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            Autonomous AI Strategy Bots
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Follow proven AI trading algorithms or auto-replicate institutional orders with 1 click.
          </p>
        </div>

        <Link
          to="/trade"
          className="text-xs sm:text-sm font-semibold text-brand-cyan hover:underline flex items-center gap-1 shrink-0"
        >
          <span>View All 24+ AI Bots</span>
          <span>→</span>
        </Link>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {strategyBots.map((bot) => {
          const isCopied = copiedBotId === bot.id;

          return (
            <div
              key={bot.id}
              className="bg-bg-base/70 hover:bg-bg-hover/80 border border-border/80 hover:border-brand-cyan/40 rounded-xl p-5 flex flex-col justify-between transition-all duration-200 group shadow-sm hover:shadow-xl hover:shadow-brand-cyan/5"
            >
              <div>
                {/* Card Top: Name & Badge */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-extrabold text-base text-text-primary group-hover:text-brand-cyan transition-colors">
                    {bot.name}
                  </h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${bot.badgeColor}`}
                  >
                    {bot.badge}
                  </span>
                </div>

                <p className="text-xs text-text-secondary leading-relaxed mb-4 min-h-[32px]">
                  {bot.strategy}
                </p>

                {/* 30D ROI Highlight */}
                <div className="bg-bg-panel/90 border border-border/60 rounded-xl p-3.5 mb-4">
                  <div className="text-[11px] text-text-secondary uppercase font-semibold">
                    30-Day Verified ROI
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-trade-green font-mono tracking-tight flex items-baseline gap-1 mt-0.5">
                    <span>+{bot.roi30d.toFixed(1)}%</span>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      p.a.
                    </span>
                  </div>
                </div>

                {/* Stats Matrix */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-border/40 text-center mb-4">
                  <div>
                    <div className="text-[10px] text-text-muted">Win Rate</div>
                    <div className="text-xs font-bold text-text-primary mt-0.5">
                      {bot.winRate}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-text-muted">Copiers</div>
                    <div className="text-xs font-bold text-text-primary mt-0.5">
                      {bot.copiers.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-text-muted">Max DD</div>
                    <div className="text-xs font-bold text-text-primary mt-0.5">
                      {bot.maxDrawdown}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => handleCopyStrategy(bot)}
                disabled={isCopied}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                  isCopied
                    ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/20'
                    : 'bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 shadow-brand-cyan/15 hover:scale-[1.02]'
                }`}
              >
                <span>{isCopied ? 'Deploying Bot...' : 'Copy Strategy'}</span>
                <span>{!isCopied && '→'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AiStrategySwarmShowcase;
