import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export const InstitutionalHero: React.FC = () => {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      navigate(`/signup?contact=${encodeURIComponent(inputValue.trim())}`);
    } else {
      navigate('/signup');
    }
  };

  return (
    <section className="relative w-full border-b border-[#1F242D] bg-[#000000] overflow-hidden py-16 sm:py-24">
      {/* Subtle Background Radial Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00F0FF]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Value Proposition & Hero Statement */}
        <div className="lg:col-span-7 space-y-6">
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

          <p className="text-base sm:text-lg text-[#848E9C] max-w-xl leading-relaxed">
            Execute spot orders with sub-second WebSocket feeds, deep market liquidity,
            and direct USD / EUR settlement on institutional-grade infrastructure. Zero synthetic assets.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/markets"
              className="px-6 py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-sm hover:bg-cyan-300 transition-colors shadow-lg shadow-[#00F0FF]/20"
            >
              Explore Markets
            </Link>
            <Link
              to="/trade/BTC_USDT"
              className="px-6 py-3 rounded-xl bg-[#141820] text-white border border-[#1F242D] font-bold text-sm hover:border-[#00F0FF]/40 hover:bg-[#1A1F2B] transition-colors"
            >
              Launch Terminal
            </Link>
          </div>

          {/* Quick Metrics Proof */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#1F242D]/60 max-w-md">
            <div>
              <div className="text-lg font-bold font-mono text-white">100+</div>
              <div className="text-xs text-[#848E9C]">Real Coins Tracked</div>
            </div>
            <div>
              <div className="text-lg font-bold font-mono text-white">&lt;15ms</div>
              <div className="text-xs text-[#848E9C]">Stream Latency</div>
            </div>
            <div>
              <div className="text-lg font-bold font-mono text-white">0.00%</div>
              <div className="text-xs text-[#848E9C]">Maker Fee Tier</div>
            </div>
          </div>
        </div>

        {/* Right Column: Direct Onboarding Card */}
        <div className="lg:col-span-5">
          <div className="bg-[#0D1015] border border-[#1F242D] rounded-2xl p-6 sm:p-8 shadow-2xl relative">
            <h2 className="text-xl font-bold text-white mb-2">Create your OENEXA account</h2>
            <p className="text-xs text-[#848E9C] mb-6">
              Sign up in seconds to access live market streams, paper trading, and institutional portfolio tools.
            </p>

            <form onSubmit={handleContinue} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#848E9C] mb-1.5 uppercase tracking-wider">
                  Email / Phone number
                </label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="name@domain.com / +1234567890"
                  className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-4 py-3 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-white text-black font-extrabold text-sm hover:bg-slate-200 transition-colors shadow-md"
              >
                Continue
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#1F242D] flex items-center justify-between text-xs text-[#848E9C]">
              <span>Already have an account?</span>
              <Link to="/login" className="text-[#00F0FF] font-semibold hover:underline">
                Log in →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstitutionalHero;
