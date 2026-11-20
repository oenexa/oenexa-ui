import React, { useState } from 'react';

export const CrossPlatformShowcase: React.FC = () => {
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android' | 'desktop'>('ios');

  return (
    <section className="w-full py-20 bg-[#000000] border-b border-[#1F242D] select-none relative overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#00F0FF]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Platform Details & Download Rails */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#11141A] border border-[#1F242D] text-xs">
              <span className="text-[#00F0FF] font-mono font-bold">MULTI-PLATFORM SUITE</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Your One-Stop <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-[#00F0FF]">
                Crypto Trading Platform
              </span>
            </h2>

            <p className="text-sm text-[#848E9C] leading-relaxed max-w-lg">
              Seamlessly switch between institutional desktop terminals and native mobile apps.
              Enjoy synchronized watchlist alerts, lightning-fast order execution, and bank-grade biometric security.
            </p>

            {/* Platform Selector Buttons */}
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActivePlatform('ios')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activePlatform === 'ios'
                    ? 'bg-white text-black shadow-lg shadow-white/10'
                    : 'bg-[#11141A] text-[#848E9C] border border-[#1F242D] hover:text-white'
                }`}
              >
                 iOS App
              </button>
              <button
                type="button"
                onClick={() => setActivePlatform('android')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activePlatform === 'android'
                    ? 'bg-white text-black shadow-lg shadow-white/10'
                    : 'bg-[#11141A] text-[#848E9C] border border-[#1F242D] hover:text-white'
                }`}
              >
                🤖 Android APK
              </button>
              <button
                type="button"
                onClick={() => setActivePlatform('desktop')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activePlatform === 'desktop'
                    ? 'bg-white text-black shadow-lg shadow-white/10'
                    : 'bg-[#11141A] text-[#848E9C] border border-[#1F242D] hover:text-white'
                }`}
              >
                💻 Desktop (Mac/Win)
              </button>
            </div>

            {/* QR Download Card */}
            <div className="flex items-center space-x-4 p-4 rounded-2xl bg-[#0D1015] border border-[#1F242D] max-w-sm">
              <div className="w-20 h-20 bg-white rounded-xl p-1.5 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <rect x="5" y="5" width="28" height="28" fill="#000000" rx="2" />
                  <rect x="9" y="9" width="20" height="20" fill="#FFFFFF" rx="1" />
                  <rect x="13" y="13" width="12" height="12" fill="#000000" />
                  <rect x="67" y="5" width="28" height="28" fill="#000000" rx="2" />
                  <rect x="71" y="9" width="20" height="20" fill="#FFFFFF" rx="1" />
                  <rect x="75" y="13" width="12" height="12" fill="#000000" />
                  <rect x="5" y="67" width="28" height="28" fill="#000000" rx="2" />
                  <rect x="9" y="71" width="20" height="20" fill="#FFFFFF" rx="1" />
                  <rect x="13" y="75" width="12" height="12" fill="#000000" />
                  <rect x="40" y="20" width="8" height="8" fill="#000000" />
                  <rect x="52" y="12" width="6" height="16" fill="#000000" />
                  <rect x="42" y="42" width="16" height="16" fill="#000000" rx="2" />
                  <rect x="70" y="45" width="10" height="10" fill="#000000" />
                  <rect x="42" y="72" width="12" height="8" fill="#000000" />
                  <rect x="65" y="70" width="14" height="14" fill="#000000" />
                </svg>
              </div>
              <div>
                <div className="text-xs font-bold text-white">Scan to Download</div>
                <div className="text-[11px] text-[#848E9C] mt-0.5">
                  Point camera to install OENEXA mobile trading app directly.
                </div>
                <div className="text-[10px] text-[#00F0FF] font-mono mt-1 font-bold">
                  v2.4.0 • Zero Telemetry
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dual Device Mobile Terminal Mockups */}
          <div className="lg:col-span-6 flex items-center justify-center space-x-4 sm:space-x-6">
            {/* Phone Mockup 1: Spot Terminal */}
            <div className="w-[180px] sm:w-[220px] h-[360px] sm:h-[440px] rounded-[36px] bg-[#0A0D12] border-4 border-[#1F242D] shadow-2xl p-2.5 flex flex-col justify-between relative overflow-hidden transform -rotate-2 hover:rotate-0 transition-transform duration-300">
              {/* Notch */}
              <div className="w-16 h-3 bg-[#1F242D] rounded-full mx-auto mb-2" />

              {/* Terminal Screen Header */}
              <div className="flex items-center justify-between px-1 pb-1 border-b border-[#1F242D]">
                <span className="text-[10px] font-mono font-bold text-white">BTC/USDT</span>
                <span className="text-[9px] font-mono text-[#0ECB81]">+3.42%</span>
              </div>

              {/* Mini Chart */}
              <div className="h-20 bg-[#11141A] rounded-lg p-1.5 flex flex-col justify-between my-2">
                <span className="text-[9px] font-mono text-white font-bold">$91,240.00</span>
                <svg viewBox="0 0 100 30" className="w-full h-10">
                  <path d="M0 25 Q 30 15 60 20 T 100 8" fill="none" stroke="#0ECB81" strokeWidth="2" />
                </svg>
              </div>

              {/* Order form mini buttons */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1 text-[9px] font-mono font-bold">
                  <div className="p-1 rounded bg-[#0ECB81] text-black text-center">Buy</div>
                  <div className="p-1 rounded bg-[#1F242D] text-[#848E9C] text-center">Sell</div>
                </div>
                <div className="p-1.5 rounded bg-[#11141A] text-[9px] font-mono text-[#848E9C] text-center">
                  91,240.00 USDT
                </div>
                <div className="p-1.5 rounded bg-[#00F0FF] text-[9px] font-bold text-black text-center">
                  Place Order
                </div>
              </div>

              {/* Home bar */}
              <div className="w-16 h-1 bg-[#848E9C]/40 rounded-full mx-auto mt-2" />
            </div>

            {/* Phone Mockup 2: Portfolio & ONXC L1 Staking */}
            <div className="w-[180px] sm:w-[220px] h-[360px] sm:h-[440px] rounded-[36px] bg-[#0A0D12] border-4 border-[#1F242D] shadow-2xl p-2.5 flex flex-col justify-between relative overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-300">
              {/* Notch */}
              <div className="w-16 h-3 bg-[#1F242D] rounded-full mx-auto mb-2" />

              <div className="flex items-center justify-between px-1 pb-1 border-b border-[#1F242D]">
                <span className="text-[10px] font-bold text-white">Total Assets</span>
                <span className="text-[9px] text-[#00F0FF] font-mono">USD</span>
              </div>

              <div className="my-2 p-2 rounded-xl bg-[#11141A] border border-[#1F242D]">
                <div className="text-[9px] text-[#848E9C]">Net Balance</div>
                <div className="text-sm font-black font-mono text-white mt-0.5">$48,250.80</div>
                <div className="text-[9px] font-mono text-[#0ECB81] mt-0.5">+14.2% (30d)</div>
              </div>

              {/* Asset breakdown */}
              <div className="space-y-1.5 text-[9px] font-mono">
                <div className="flex items-center justify-between p-1.5 rounded bg-[#11141A]">
                  <span className="text-white">ONXC L1</span>
                  <span className="text-[#00F0FF] font-bold">12,400 ONXC</span>
                </div>
                <div className="flex items-center justify-between p-1.5 rounded bg-[#11141A]">
                  <span className="text-white">BTC</span>
                  <span className="text-white font-bold">0.245 BTC</span>
                </div>
                <div className="flex items-center justify-between p-1.5 rounded bg-[#11141A]">
                  <span className="text-white">USDT</span>
                  <span className="text-white font-bold">14,200.00</span>
                </div>
              </div>

              <div className="p-1.5 rounded-lg bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-center text-[9px] text-[#00F0FF] font-bold">
                PQ-Vault Protected
              </div>

              {/* Home bar */}
              <div className="w-16 h-1 bg-[#848E9C]/40 rounded-full mx-auto mt-2" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
