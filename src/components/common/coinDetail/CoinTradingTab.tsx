import React from 'react';

export interface CoinTradingTabProps {
  cleanSymbol: string;
  onTradeClick: () => void;
  onDepositClick: () => void;
  onWithdrawClick: () => void;
}

const FEE_SCHEDULE = [
  { label: 'Maker Fee', value: '0.00% (Zero Fee)', tone: 'text-brand-yellow' },
  { label: 'Taker Fee', value: '0.05%', tone: 'text-text-primary' },
  { label: 'Execution Speed', value: '< 1 millisecond', tone: 'text-trade-green' },
  { label: 'Custody Reserve', value: '95% Cold Storage', tone: 'text-text-primary' },
] as const;

/**
 * Renders the "Trade & Wallets" tab with quick spot/deposit/withdraw actions
 * and the institutional fee schedule.
 */
export const CoinTradingTab: React.FC<CoinTradingTabProps> = ({
  cleanSymbol,
  onTradeClick,
  onDepositClick,
  onWithdrawClick,
}) => {
  const actionCards = [
    {
      eyebrow: 'Spot Trading',
      eyebrowClass: 'text-brand-yellow',
      title: `${cleanSymbol}/USDT`,
      description: 'Trade with sub-millisecond execution and institutional order routing.',
      cta: `Trade ${cleanSymbol}/USDT`,
      ctaClass:
        'bg-brand-yellow text-slate-950 hover:bg-yellow-400 shadow-md',
      onClick: onTradeClick,
    },
    {
      eyebrow: 'Deposit Asset',
      eyebrowClass: 'text-trade-green',
      title: `Receive ${cleanSymbol}`,
      description: 'Dedicated user deposit address across multi-chain networks.',
      cta: `Deposit ${cleanSymbol}`,
      ctaClass:
        'bg-trade-green/15 text-trade-green border border-trade-green/30 hover:bg-trade-green hover:text-white',
      onClick: onDepositClick,
    },
    {
      eyebrow: 'Withdraw Asset',
      eyebrowClass: 'text-text-secondary',
      title: `Send ${cleanSymbol}`,
      description: 'Institutional cold custody security with multi-sig protection.',
      cta: `Withdraw ${cleanSymbol}`,
      ctaClass:
        'bg-bg-hover hover:bg-border text-text-primary border border-border/80',
      onClick: onWithdrawClick,
    },
  ];

  return (
    <div
      className="space-y-6 animate-fade-in"
      data-testid="trading-section"
      role="tabpanel"
      id="coin-tabpanel-trading"
      aria-labelledby="coin-tab-trading"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {actionCards.map((card) => (
          <div
            key={card.eyebrow}
            className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 flex flex-col justify-between space-y-4"
          >
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${card.eyebrowClass}`}>
                {card.eyebrow}
              </span>
              <div className="text-base font-bold text-text-primary mt-1">{card.title}</div>
              <p className="text-xs text-text-secondary mt-1">{card.description}</p>
            </div>
            <button
              type="button"
              onClick={card.onClick}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-colors cursor-pointer text-center ${card.ctaClass}`}
            >
              {card.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 space-y-3">
        <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">
          Oenexa Institutional Fee Schedule
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {FEE_SCHEDULE.map((item) => (
            <div key={item.label} className="p-3 rounded-xl bg-bg-panel border border-border/40">
              <span className="text-text-secondary text-[11px]">{item.label}</span>
              <div className={`${item.tone} font-bold mt-0.5`}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
