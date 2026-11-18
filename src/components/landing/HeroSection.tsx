import React from 'react';
import { Link } from 'react-router-dom';
import { useRealUsers } from '../../hooks/useRealUsers';

export const HeroSection: React.FC = () => {
  const { metrics } = useRealUsers();

  return (
    <div className="flex flex-col space-y-6 max-w-2xl">
      {/* Brand Badge */}
      <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-yellow/10 border border-brand-yellow/30 text-brand-yellow text-xs font-semibold tracking-wider uppercase w-max backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-brand-yellow animate-pulse" />
        <span className="bg-gradient-to-r dark:from-[#ffe599] dark:to-[#d4af37] from-amber-700 to-amber-600 bg-clip-text text-transparent font-bold">
          SOVEREIGN DIGITAL ASSET TERMINAL
        </span>
      </div>

      {/* Main Headline */}
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <span className="text-4xl sm:text-5xl font-extrabold text-amber-600 dark:text-brand-yellow font-sans tracking-tight">
            100%
          </span>
          <span className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30">
            Real Proof of Reserves
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] leading-tight font-extrabold text-text-primary tracking-tight">
          Next-Gen Institutional Trading & Signals
        </h1>

        <p className="text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
          Real-time trade signals, multi-exchange liquidity aggregation, and sub-millisecond execution with sovereign cryptographic custody.
        </p>
      </div>

      {/* Verified Institutional Performance Metrics */}
      <div className="grid grid-cols-3 gap-4 py-2 border-y border-border/70 backdrop-blur-sm">
        <div className="flex flex-col">
          <span className="text-lg sm:text-xl font-bold text-amber-600 dark:text-brand-yellow font-mono">
            {metrics.reserveBackingRatio.split(' ')[0]}
          </span>
          <span className="text-text-secondary text-xs mt-0.5">Reserve Ratio</span>
        </div>

        <div className="flex flex-col">
          <span className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-400 font-mono">
            0.72 ms
          </span>
          <span className="text-text-secondary text-xs mt-0.5">Execution Latency</span>
        </div>

        <div className="flex flex-col">
          <span className="text-lg sm:text-xl font-bold text-text-primary font-mono">
            7 Venues
          </span>
          <span className="text-text-secondary text-xs mt-0.5">SOR Aggregation</span>
        </div>
      </div>

      {/* Clean Call to Action Buttons */}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Link
          to="/trade"
          className="h-12 px-7 flex items-center justify-center bg-brand-yellow text-slate-950 font-bold rounded-xl hover:bg-yellow-400 transition-all duration-200 shadow-lg shadow-brand-yellow/15 text-sm"
        >
          Open Trading Terminal →
        </Link>
        <Link
          to="/markets"
          className="h-12 px-6 flex items-center justify-center bg-bg-panel/90 border border-border/90 text-sm font-semibold text-text-secondary hover:text-text-primary hover:border-brand-yellow/40 rounded-xl transition-all duration-200 backdrop-blur-md shadow-sm"
        >
          Explore Live Markets
        </Link>
      </div>
    </div>
  );
};

export default HeroSection;
