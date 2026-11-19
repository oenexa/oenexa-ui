import React from 'react';
import { Link } from 'react-router-dom';

export const BitgetTrustSection: React.FC = () => {
  const trustFeatures = [
    {
      icon: '🛡️',
      title: '$350M+ Protection Fund',
      desc: 'Dedicated sovereign cold-storage asset pool safeguarding user deposits against market volatility.',
      linkText: 'View Protection Fund Wallet',
      linkTo: '/admin',
    },
    {
      icon: '📊',
      title: '100% Proof of Reserves',
      desc: 'Cryptographically verifiable Merkle tree reserves ensuring 1:1 backing for every client asset.',
      linkText: 'Audit Merkle Proof',
      linkTo: '/markets',
    },
    {
      icon: '⚛️',
      title: 'Post-Quantum Security',
      desc: 'NIST-certified ML-KEM & ML-DSA algorithms shielding key pairs and settlement from quantum attacks.',
      linkText: 'Quantum Explorer',
      linkTo: '/docs',
    },
    {
      icon: '⚡',
      title: '0.72ms Execution Engine',
      desc: 'Institutional smart order routing across 7 top global liquidity venues with zero slippage.',
      linkText: 'Terminal Performance',
      linkTo: '/trade',
    },
  ];

  return (
    <div className="w-full bg-bg-panel/70 border border-border/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 shadow-xl">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-cyan">
          INSTITUTIONAL TRUST & TRANSPARENCY
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary mt-1.5 tracking-tight">
          Your Assets, Backed 1:1 & Sovereignly Protected
        </h2>
        <p className="text-xs sm:text-sm text-text-secondary mt-2 leading-relaxed">
          Oenexa combines Bitget-grade liquidity standards with military-grade post-quantum cryptography.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {trustFeatures.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between p-5 rounded-xl bg-bg-base/60 border border-border/70 hover:border-brand-cyan/40 transition-all duration-200 group"
          >
            <div>
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-bold text-base text-text-primary group-hover:text-brand-cyan transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-text-secondary mt-2 leading-relaxed">
                {item.desc}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40">
              <Link
                to={item.linkTo}
                className="text-xs font-semibold text-brand-cyan hover:underline inline-flex items-center gap-1"
              >
                <span>{item.linkText}</span>
                <span>›</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BitgetTrustSection;
