import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MarketHeatmapTreemap } from './MarketHeatmapTreemap';
import { HeroAnalyticsBackdrop } from './HeroAnalyticsBackdrop';

export const InstitutionalHero: React.FC = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [inputValue, setInputValue] = useState('');

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % 3);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? 2 : prev - 1));

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      navigate(`/signup?contact=${encodeURIComponent(inputValue.trim())}`);
    } else {
      navigate('/signup');
    }
  };

  return (
    <section className="relative w-full border-b border-[#1F242D] bg-[#000000] overflow-hidden py-12 sm:py-20 select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00F0FF]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Carousel Showcase (3 Slides) */}
          <div className="lg:col-span-7 flex flex-col justify-between min-h-[460px]">
            {/* Slide Carousel Controls */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      currentSlide === idx ? 'w-8 bg-[#00F0FF]' : 'w-2 bg-[#1F242D] hover:bg-slate-600'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  className="w-8 h-8 rounded-full bg-[#11141A] border border-[#1F242D] text-white hover:border-[#00F0FF] hover:text-[#00F0FF] flex items-center justify-center text-xs transition-colors cursor-pointer"
                  aria-label="Previous Slide"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="w-8 h-8 rounded-full bg-[#11141A] border border-[#1F242D] text-white hover:border-[#00F0FF] hover:text-[#00F0FF] flex items-center justify-center text-xs transition-colors cursor-pointer"
                  aria-label="Next Slide"
                >
                  ▶
                </button>
              </div>
            </div>

            {/* Slide 0: Institutional Vision */}
            {currentSlide === 0 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#11141A] border border-[#1F242D] text-xs">
                  <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse" />
                  <span className="text-[#00F0FF] font-mono font-semibold">Tier-1 Live Market Ingestion Active</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                  REAL-TIME <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-[#00F0FF]">
                    DIGITAL ASSET
                  </span> <br />
                  EXCHANGE
                </h1>

                <p className="text-sm sm:text-base text-[#848E9C] max-w-xl leading-relaxed">
                  Execute spot and perpetual orders with sub-second WebSocket feeds, deep market liquidity,
                  and direct USD / EUR settlement on institutional-grade infrastructure. Zero synthetic assets.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/markets"
                    className="px-6 py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs sm:text-sm hover:bg-cyan-300 transition-colors shadow-lg shadow-[#00F0FF]/20"
                  >
                    Explore Markets
                  </Link>
                  <Link
                    to="/trade/BTC_USDT"
                    className="px-6 py-3 rounded-xl bg-[#141820] text-white border border-[#1F242D] font-bold text-xs sm:text-sm hover:border-[#00F0FF]/40 hover:bg-[#1A1F2B] transition-colors"
                  >
                    Launch Spot Terminal
                  </Link>
                </div>

                {/* Quick Metrics */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#1F242D]/60 max-w-md">
                  <div>
                    <div className="text-lg font-bold font-mono text-white">100+</div>
                    <div className="text-[11px] text-[#848E9C]">Real Coins Tracked</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold font-mono text-white">&lt;15ms</div>
                    <div className="text-[11px] text-[#848E9C]">Feed Latency</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold font-mono text-white">0.00%</div>
                    <div className="text-[11px] text-[#848E9C]">Maker Fee Tier</div>
                  </div>
                </div>
              </div>
            )}

            {/* Slide 1: Live Analytics & Order Flow */}
            {currentSlide === 1 && (
              <div className="bg-[#0D1015] border border-[#1F242D] rounded-2xl h-[400px] animate-fadeIn overflow-hidden">
                <HeroAnalyticsBackdrop />
              </div>
            )}

            {/* Slide 2: Real 24h Change Heatmap Treemap */}
            {currentSlide === 2 && (
              <div className="bg-[#0D1015] border border-[#1F242D] rounded-2xl h-[400px] animate-fadeIn overflow-hidden">
                <MarketHeatmapTreemap />
              </div>
            )}
          </div>

          {/* Right Column: High-Conversion Onboarding Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#0D1015] border border-[#1F242D] rounded-3xl p-6 sm:p-8 shadow-2xl relative">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold text-[#00F0FF] uppercase tracking-wider">
                  Create Account
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0ECB81]/15 text-[#0ECB81] font-mono font-bold">
                  Instant Access
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white mb-2">
                Create your OENEXA account
              </h2>
              <p className="text-xs text-[#848E9C] mb-6">
                Join thousands of institutional quants and active retail traders on OENEXA.
              </p>

              <form onSubmit={handleStart} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#848E9C] mb-1.5 uppercase tracking-wider">
                    Email or Mobile Number
                  </label>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="name@domain.com / +1234567890"
                    className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-4 py-3 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  aria-label="Start now - Continue to signup"
                  className="w-full py-3.5 rounded-xl bg-[#00F0FF] text-black font-extrabold text-sm hover:bg-cyan-300 transition-colors shadow-lg shadow-[#00F0FF]/20 cursor-pointer"
                >
                  Start now
                </button>
              </form>

              {/* OAuth Providers */}
              <div className="mt-6 pt-5 border-t border-[#1F242D]">
                <div className="text-[11px] text-[#848E9C] text-center mb-3">
                  Or continue seamlessly with
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] hover:border-white/40 flex items-center justify-center text-xs font-bold text-white transition-colors cursor-pointer"
                    title="Google"
                  >
                    G
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] hover:border-white/40 flex items-center justify-center text-xs font-bold text-white transition-colors cursor-pointer"
                    title="Apple"
                  >
                    
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] hover:border-white/40 flex items-center justify-center text-xs font-bold text-white transition-colors cursor-pointer"
                    title="Telegram"
                  >
                    ✈
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] hover:border-[#00F0FF]/40 flex items-center justify-center text-xs font-bold text-[#00F0FF] transition-colors cursor-pointer"
                    title="Web3 Wallet"
                  >
                    ⬡
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Bottom Trust Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 pt-8 border-t border-[#1F242D]">
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#0D1015] border border-[#1F242D]">
            <span className="text-xl">🛡️</span>
            <div>
              <div className="text-xs font-bold text-white">100% Proof of Reserves</div>
              <div className="text-[10px] text-[#848E9C]">Merkle-tree audited client balances</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#0D1015] border border-[#1F242D]">
            <span className="text-xl">⚡</span>
            <div>
              <div className="text-xs font-bold text-white">&lt;15ms Matching Engine</div>
              <div className="text-[10px] text-[#848E9C]">High-throughput ultra-low latency</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#0D1015] border border-[#1F242D]">
            <span className="text-xl">🔒</span>
            <div>
              <div className="text-xs font-bold text-white">Post-Quantum Security</div>
              <div className="text-[10px] text-[#848E9C]">Lattice-based hardware custody</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#0D1015] border border-[#1F242D]">
            <span className="text-xl">🤝</span>
            <div>
              <div className="text-xs font-bold text-white">24/7 VIP Concierge</div>
              <div className="text-[10px] text-[#848E9C]">Institutional SLA & dedicated support</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
