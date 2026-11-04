import React from 'react';
import { RealUsersTrust } from '../common/RealUsersTrust';

export const TrustBanner: React.FC = () => {
  return (
    <div className="w-full mt-16 max-w-7xl mx-auto px-4 pb-12">
      {/* Real Users Trust & Verified Members Showcase */}
      <div className="mb-12">
        <RealUsersTrust variant="widget" />
      </div>

      {/* Sovereign Proof of Reserves Section */}
      <div className="rounded-3xl bg-gradient-to-r from-bg-panel via-bg-base to-bg-panel border border-border/80 p-8 sm:p-12 shadow-2xl relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-yellow/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative z-10">
          <div className="flex flex-col space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider w-max">
              <span>●</span>
              <span>100% Own Users Trust &amp; Cryptographic Solvency</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight font-['Montserrat',sans-serif]">
              Sovereign Asset Protection &amp; Merkle Proof of Reserves
            </h2>

            <p className="text-sm text-text-secondary leading-relaxed">
              Every satoshi and digital asset deposited on OENEXA is held 1:1 in multi-signature cold storage vaults. We never rehypothecate customer assets or operate on fractional reserves. Verify our on-chain solvency independently at any time.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end p-6 rounded-2xl bg-bg-base border border-border/80 shrink-0 w-full lg:w-auto shadow-md transition-colors">
            <span className="text-xs text-text-secondary uppercase tracking-wider font-semibold">
              Cold Vault Reserve Ratio
            </span>
            <span className="text-4xl font-black text-brand-yellow mt-1">100.0%</span>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1">
              <span>✓</span> Cryptographically Verified On-Chain
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrustBanner;
