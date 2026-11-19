import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface SlideContent {
  title: string;
  highlight: string;
  sub: string;
  badge: string;
}

const HERO_SLIDES: SlideContent[] = [
  {
    title: 'GLOBAL MULTI-ASSET ALPHA IN ONE',
    highlight: 'SPOT • FUTURES • TOKENIZED TRADFI',
    sub: 'Trade unified cryptocurrencies, tokenized US equities, commodities, and perpetual derivatives with sub-millisecond execution and sovereign Post-Quantum custody.',
    badge: 'UNIFIED INSTITUTIONAL EXCHANGE',
  },
  {
    title: 'POST-QUANTUM CRYPTOGRAPHIC SHIELD',
    highlight: 'NIST ML-KEM-768 & DILITHIUM CUSTODY',
    sub: 'Military-grade quantum-resistant key derivation protecting every client vault, settlement rail, and cold-storage asset allocation against quantum computation attacks.',
    badge: 'MILITARY-GRADE SECURITY',
  },
  {
    title: 'AUTONOMOUS AI TRADING AGENTS',
    highlight: '24/7 SWARM ARBITRAGE & GRID BOTS',
    sub: 'Deploy institutional multi-agent algorithmic swarms with verified 30-day performance records, sub-ms triangular arbitrage, and 1-click strategy replication.',
    badge: 'DUNIYANI DNY COMPUTE NETWORK',
  },
];

export const CinematicHero: React.FC = () => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [authInput, setAuthInput] = useState('');
  const navigate = useNavigate();

  const current = HERO_SLIDES[slideIndex];

  const handleNext = () => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  const handlePrev = () => setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authInput.trim()) {
      navigate(`/register?account=${encodeURIComponent(authInput.trim())}`);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="relative w-full bg-[#000000] text-white overflow-hidden py-10 lg:py-16 border-b border-[#1F242D]/80">
      {/* Cinematic Moody Studio Background with Multi-Monitor Ambient Lighting */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-[#00F0FF]/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 -right-40 w-[550px] h-[550px] bg-purple-600/10 rounded-full blur-[140px]" />
        {/* Subtle Cyber Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#161A22_1px,transparent_1px),linear-gradient(to_bottom,#161A22_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Bold Display Headline & Carousel */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#00F0FF] text-[11px] font-bold tracking-wider uppercase w-max backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-ping" />
            <span>{current.badge}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-black tracking-tight text-white font-sans">
              {current.title}
            </h1>
            <div className="text-xs sm:text-sm font-bold tracking-widest text-[#00F0FF] uppercase font-mono">
              {current.highlight}
            </div>
            <p className="text-sm sm:text-base text-[#848E9C] max-w-xl leading-relaxed">
              {current.sub}
            </p>
          </div>

          {/* Carousel Navigation Arrows & Slide Dots */}
          <div className="flex items-center space-x-4 pt-2">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handlePrev}
                className="w-9 h-9 rounded-full bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF] text-[#848E9C] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous slide"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="w-9 h-9 rounded-full bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF] text-[#848E9C] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next slide"
              >
                ›
              </button>
            </div>

            <div className="flex space-x-1.5">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSlideIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    slideIndex === i ? 'w-6 bg-[#00F0FF]' : 'w-2 bg-[#1F242D]'
                  }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>

            <div className="text-[11px] font-mono text-[#848E9C]">
              0{slideIndex + 1} / 0{HERO_SLIDES.length}
            </div>
          </div>
        </div>

        {/* Right Column: High-Conversion Sign-up Widget */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-md bg-[#11141A]/95 border border-[#1F242D] rounded-2xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative overflow-hidden">
            {/* Top Cyan Ambient Glow */}
            <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#00F0FF]/15 rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-2 mb-6">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#00F0FF]">
                Instant Onboarding
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Sign up to claim a 6,200 USDT welcome pack
              </h2>
              <p className="text-xs text-[#848E9C]">
                Get zero-fee trades for 30 days and unlock institutional liquidity.
              </p>
            </div>

            {/* Seamless Inline Input + Cyan Action Button */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  placeholder="Email / Phone number"
                  value={authInput}
                  onChange={(e) => setAuthInput(e.target.value)}
                  className="flex-1 bg-[#090B0E] border border-[#1F242D] rounded-xl px-4 py-3 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
                />
                <button
                  type="submit"
                  className="h-11 sm:h-auto px-6 bg-[#00F0FF] hover:bg-[#00DFC0] text-black font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-[#00F0FF]/20 cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
                >
                  <span>Start now</span>
                  <span>→</span>
                </button>
              </div>

              {/* Single-Click OAuth & Web3 Login Options */}
              <div className="pt-2">
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-[#1F242D]" />
                  <span className="flex-shrink mx-3 text-[10px] text-[#848E9C] uppercase font-bold tracking-wider">
                    Or continue with
                  </span>
                  <div className="flex-grow border-t border-[#1F242D]" />
                </div>

                <div className="grid grid-cols-4 gap-2.5 mt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/login?provider=google')}
                    className="h-10 rounded-xl bg-[#161A22] border border-[#1F242D] hover:border-[#00F0FF]/40 text-xs font-semibold text-white flex items-center justify-center transition-all cursor-pointer hover:bg-[#1F242D]"
                    title="Sign up with Google"
                  >
                    Google
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/login?provider=apple')}
                    className="h-10 rounded-xl bg-[#161A22] border border-[#1F242D] hover:border-[#00F0FF]/40 text-xs font-semibold text-white flex items-center justify-center transition-all cursor-pointer hover:bg-[#1F242D]"
                    title="Sign up with Apple"
                  >
                    Apple
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/login?provider=telegram')}
                    className="h-10 rounded-xl bg-[#161A22] border border-[#1F242D] hover:border-[#00F0FF]/40 text-xs font-semibold text-white flex items-center justify-center transition-all cursor-pointer hover:bg-[#1F242D]"
                    title="Sign up with Telegram"
                  >
                    Telegram
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/login?provider=web3')}
                    className="h-10 rounded-xl bg-[#161A22] border border-[#1F242D] hover:border-[#00F0FF]/40 text-xs font-semibold text-[#00F0FF] flex items-center justify-center transition-all cursor-pointer hover:bg-[#1F242D]"
                    title="Connect Web3 Wallet / QR"
                  >
                    Web3
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CinematicHero;
