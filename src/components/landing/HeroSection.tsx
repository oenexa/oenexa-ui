import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRealUsers } from '../../hooks/useRealUsers';

export const HeroSection: React.FC = () => {
  const { metrics } = useRealUsers();
  const [quickInput, setQuickInput] = useState('');
  const navigate = useNavigate();

  const handleQuickRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickInput.trim()) {
      navigate(`/register?account=${encodeURIComponent(quickInput.trim())}`);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="flex flex-col space-y-6 max-w-2xl">
      {/* Bitget-Style Brand Header Pill */}
      <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-cyan/10 border border-brand-cyan/30 text-xs font-semibold tracking-wider uppercase w-max backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
        <span className="bg-gradient-to-r dark:from-[#00f0ff] dark:to-[#00dfc0] from-teal-700 to-cyan-700 bg-clip-text text-transparent font-bold">
          SOVEREIGN DIGITAL ASSET TERMINAL • BITGET-GRADE EXCHANGE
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

        <h1 className="text-3xl sm:text-5xl lg:text-[3.3rem] leading-tight font-extrabold text-text-primary tracking-tight">
          Trade Smarter with AI & Quantum Security
        </h1>

        <p className="text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
          Sub-millisecond matching engine, autonomous AI copy trading swarms, and sovereign multi-exchange smart order routing with post-quantum custody.
        </p>
      </div>

      {/* Bitget-Style Quick Register Action Box */}
      <form
        onSubmit={handleQuickRegister}
        className="bg-bg-panel/90 border border-border/80 rounded-2xl p-2.5 sm:p-3 shadow-xl backdrop-blur-md max-w-xl transition-all hover:border-brand-cyan/40"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            placeholder="Email or Mobile Phone Number"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            className="flex-1 bg-bg-base/80 border border-border/80 rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-cyan transition-colors"
          />
          <button
            type="submit"
            className="h-11 sm:h-auto px-6 bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 font-bold text-sm rounded-xl transition-all shadow-md shadow-brand-cyan/20 whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Claim $1,000 Bonus</span>
            <span className="text-xs">→</span>
          </button>
        </div>

        {/* Bonus Callout Strip */}
        <div className="flex items-center justify-between text-[11px] text-text-secondary mt-2 px-1">
          <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
            <span>✓</span> 0% Fee on First 30 Days
          </span>
          <span className="flex items-center gap-1 text-amber-600 dark:text-brand-yellow font-medium">
            <span>🎁</span> New User Welcome Pack
          </span>
          <span className="text-xs text-text-muted font-medium">Instant KYB/KYC</span>
        </div>
      </form>

      {/* Verified Institutional Performance Metrics */}
      <div className="grid grid-cols-3 gap-4 py-2 border-y border-border/70 backdrop-blur-sm max-w-xl">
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

      {/* Action Navigation Links */}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Link
          to="/trade"
          className="h-11 px-6 flex items-center justify-center bg-brand-yellow text-slate-950 font-bold rounded-xl hover:bg-yellow-400 transition-all duration-200 shadow-lg shadow-brand-yellow/15 text-sm"
        >
          Open Trading Terminal →
        </Link>
        <Link
          to="/markets"
          className="h-11 px-5 flex items-center justify-center bg-bg-panel/90 border border-border/90 text-sm font-semibold text-text-secondary hover:text-text-primary hover:border-brand-cyan/40 rounded-xl transition-all duration-200 backdrop-blur-md shadow-sm"
        >
          Explore Live Markets
        </Link>
      </div>
    </div>
  );
};

export default HeroSection;
