import React from 'react';

interface PressQuote {
  outlet: string;
  badge: string;
  quote: string;
}

const PRESS_ITEMS: PressQuote[] = [
  {
    outlet: 'Forbes',
    badge: 'FinTech 50 Leader',
    quote: 'The institutional gateway bridging TradFi equities & post-quantum digital assets.',
  },
  {
    outlet: 'Benzinga',
    badge: 'Trading Award Winner',
    quote: 'Sub-millisecond execution engine with zero-slippage smart order routing across 7 global venues.',
  },
  {
    outlet: 'BeInCrypto',
    badge: 'Security Standard',
    quote: 'World-first quantum-resistant cold custody featuring NIST-certified ML-KEM-768 verification.',
  },
  {
    outlet: 'European FinTech Summit',
    badge: 'Best Multi-Asset Platform',
    quote: 'Recognized for pioneering tokenized equities, real-time SEPA Rails, and sovereign matching.',
  },
];

export const CredibilityPressBar: React.FC = () => {
  return (
    <div className="w-full bg-[#090B0E] border-y border-[#1F242D] py-6 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {PRESS_ITEMS.map((item) => (
          <div
            key={item.outlet}
            className="flex flex-col justify-between p-4 rounded-xl bg-[#11141A]/60 border border-[#1F242D] hover:border-[#00F0FF]/30 transition-all group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-black text-sm text-white tracking-wider uppercase font-mono group-hover:text-[#00F0FF] transition-colors">
                  {item.outlet}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#161A22] text-[#848E9C] font-semibold border border-[#1F242D]">
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-[#848E9C] leading-relaxed italic">
                "{item.quote}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CredibilityPressBar;
