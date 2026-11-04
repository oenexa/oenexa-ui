import React from 'react';
import { Link } from 'react-router-dom';
import { OenexaLogo } from '../common/OenexaLogo';
import { RealUsersTrust } from '../common/RealUsersTrust';
import { useRealUsers } from '../../hooks/useRealUsers';

export const HeroSection: React.FC = () => {
  const { userCount, metrics } = useRealUsers();

  return (
    <div className="flex flex-col space-y-7 max-w-xl">
      {/* Brand Badge */}
      <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-brand-yellow/15 via-[#e5c172]/10 to-transparent border border-brand-yellow/30 text-brand-yellow text-xs font-semibold tracking-wider uppercase w-max backdrop-blur-sm">
        <OenexaLogo variant="icon" size={22} glow={false} />
        <span className="text-text-secondary/60 font-medium">|</span>
        <span className="bg-gradient-to-r from-[#ffe599] to-[#d4af37] bg-clip-text text-transparent font-bold">
          SOVEREIGN DIGITAL ASSET TERMINAL
        </span>
      </div>

      {/* Real Users Trust Headline */}
      <div className="space-y-2">
        <div className="flex items-baseline space-x-3">
          <span className="text-[3.2rem] sm:text-[3.8rem] leading-none font-extrabold text-brand-yellow font-sans tracking-tight">
            100%
          </span>
          <span className="text-lg font-bold text-emerald-400 uppercase tracking-widest px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30">
            Real Proof of Reserves
          </span>
        </div>

        <h1 className="text-[2.6rem] sm:text-[3.2rem] leading-tight font-extrabold text-text-primary uppercase tracking-tight">
          Own Users<br />Trust OENEXA
        </h1>

        <p className="text-base sm:text-lg text-text-secondary mt-3 max-w-lg leading-relaxed">
          Sub-millisecond institutional order matching, 1:1 cryptographic reserve backing, and sovereign non-custodial architecture.
        </p>
      </div>

      {/* Real Users Community Trust Stack */}
      <div className="p-3.5 rounded-xl bg-bg-panel border border-border/80 backdrop-blur-md shadow-lg transition-colors">
        <RealUsersTrust variant="compact" />
      </div>

      {/* Verified System Metrics */}
      <div className="grid grid-cols-3 gap-4 pt-1">
        <div className="flex flex-col">
          <div className="flex items-center text-brand-yellow">
            <span className="font-bold text-lg">{metrics.reserveBackingRatio.split(' ')[0]}</span>
          </div>
          <span className="text-text-secondary text-xs mt-0.5">Asset Reserve Ratio</span>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center text-trade-green">
            <span className="font-bold text-lg">{metrics.securityBreaches} Breaches</span>
          </div>
          <span className="text-text-secondary text-xs mt-0.5">Security Record</span>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center text-text-primary">
            <span className="font-bold text-lg">{metrics.matchingLatency}</span>
          </div>
          <span className="text-text-secondary text-xs mt-0.5">Order Matching</span>
        </div>
      </div>

      {/* CTA Box */}
      <div className="flex items-center space-x-4 pt-2 bg-bg-panel backdrop-blur-md border border-border p-2 rounded-xl shadow-lg transition-colors">
        <div className="flex-1 flex items-center px-4 bg-bg-base border border-border/60 rounded-lg text-xs text-text-secondary h-12 transition-colors">
          <span className="mr-2.5 text-base">🛡️</span>
          Verified OENEXA Member Directory ({userCount} Traders)
        </div>
        <Link
          to="/register"
          className="h-12 flex items-center px-8 bg-brand-yellow text-bg-panel font-bold rounded-lg hover:bg-yellow-400 transition-colors shadow-md text-sm shrink-0"
        >
          Join Community
        </Link>
      </div>

      {/* Social / Auth Quick Access */}
      <div className="flex items-center space-x-3 pt-1">
        <Link
          to="/trade"
          className="px-4 py-2 rounded-lg bg-bg-panel border border-border/80 text-xs font-semibold text-text-primary hover:text-brand-yellow hover:border-brand-yellow/40 transition-colors shadow-sm"
        >
          Open Trading Terminal →
        </Link>
        <Link
          to="/markets"
          className="px-4 py-2 rounded-lg bg-bg-panel border border-border/80 text-xs font-semibold text-text-secondary hover:text-text-primary hover:border-brand-yellow/40 transition-colors shadow-sm"
        >
          Explore Live Markets
        </Link>
      </div>
    </div>
  );
};

export default HeroSection;
