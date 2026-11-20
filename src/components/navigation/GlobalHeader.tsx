import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { OenexaLogo } from '../common/OenexaLogo';
import { useAuth } from '../../hooks/useAuth';
import type { QuoteCurrency } from '../../services/marketTypes';

interface HeaderProps {
  onOpenSearch?: () => void;
  currency?: QuoteCurrency;
  onCurrencyChange?: (c: QuoteCurrency) => void;
}

export const GlobalHeader: React.FC<HeaderProps> = ({
  onOpenSearch,
  currency = 'USD',
  onCurrencyChange,
}) => {
  const location = useLocation();
  const { isAuthenticated, userEmail, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 h-14 md:h-16 w-full bg-black/95 backdrop-blur-md border-b border-[#1F242D] px-3 sm:px-6 flex items-center justify-between select-none">
        {/* Left Cluster */}
        <div className="flex items-center space-x-3 sm:space-x-8">
          {/* Brand Logo & Wordmark */}
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="icon" size={24} glow={true} />
            <span className="font-extrabold text-sm sm:text-base tracking-wider text-white group-hover:text-[#00F0FF] transition-colors">
              OENEXA
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-xs font-semibold">
            <Link
              to="/markets"
              className={`transition-colors whitespace-nowrap ${
                location.pathname === '/markets' ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Markets
            </Link>

            <Link
              to="/trade/BTC_USDT"
              className={`transition-colors whitespace-nowrap ${
                location.pathname.startsWith('/trade') ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Trade
            </Link>

            <Link
              to="/portfolio"
              className={`transition-colors whitespace-nowrap ${
                location.pathname === '/portfolio' ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              Portfolio
            </Link>
          </nav>
        </div>

        {/* Right Cluster */}
        <div className="flex items-center space-x-2 sm:space-x-3.5">
          {/* Real-time Global Coin Search Trigger (⌘K) */}
          {onOpenSearch && (
            <button
              type="button"
              aria-label="Search coin"
              onClick={onOpenSearch}
              className="flex items-center space-x-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 text-xs transition-colors cursor-pointer"
            >
              <span className="text-xs">🔍</span>
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden sm:inline px-1 py-0.5 rounded bg-[#161A22] border border-[#1F242D] text-[10px] font-mono text-[#848E9C]">
                ⌘K
              </kbd>
            </button>
          )}

          {/* Quote Currency Switcher */}
          {onCurrencyChange && (
            <div className="flex items-center bg-[#11141A] border border-[#1F242D] rounded-lg p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                className={`px-1.5 sm:px-2 py-0.5 rounded ${
                  currency === 'USD' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('EUR')}
                className={`px-1.5 sm:px-2 py-0.5 rounded ${
                  currency === 'EUR' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                EUR
              </button>
            </div>
          )}

          {/* Auth State Desktop */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full bg-[#11141A] border border-[#1F242D] text-xs font-mono text-white hover:border-[#00F0FF] transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
                <span className="max-w-[80px] sm:max-w-[120px] truncate">{userEmail || 'Trader'}</span>
                <span className="text-[10px] text-[#848E9C]">⌄</span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-[#0D1015] border border-[#1F242D] rounded-xl shadow-2xl p-1 z-50 text-xs">
                  <Link
                    to="/portfolio"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-white hover:bg-[#141820] hover:text-[#00F0FF] transition-colors"
                  >
                    Portfolio & Balances
                  </Link>
                  <Link
                    to="/kyc"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-white hover:bg-[#141820] hover:text-[#00F0FF] transition-colors"
                  >
                    KYC Verification
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-[#F6465D] hover:bg-[#141820] transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center space-x-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-semibold text-[#848E9C] hover:text-white transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="px-3.5 py-1.5 rounded-full bg-white text-black font-extrabold text-xs hover:bg-slate-200 transition-colors shadow-sm"
              >
                Sign up
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Drawer Trigger */}
          <button
            type="button"
            aria-label="Open Navigation Menu"
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-2 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 text-sm"
          >
            ☰
          </button>
        </div>
      </header>

      {/* Slide-over Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="absolute inset-y-0 right-0 w-3/4 max-w-xs bg-[#0D1015] border-l border-[#1F242D] p-5 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#1F242D]">
                <div className="flex items-center space-x-2">
                  <OenexaLogo variant="icon" size={22} glow={true} />
                  <span className="font-extrabold text-sm tracking-wider text-white">OENEXA</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#141820] text-[#848E9C] hover:text-white flex items-center justify-center text-sm"
                >
                  ✕
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col space-y-2 text-sm font-semibold">
                <Link
                  to="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
                >
                  Home
                </Link>
                <Link
                  to="/markets"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
                >
                  Markets Screener
                </Link>
                <Link
                  to="/trade/BTC_USDT"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
                >
                  Spot Terminal
                </Link>
                <Link
                  to="/portfolio"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
                >
                  Portfolio & Balances
                </Link>
                <Link
                  to="/kyc"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-[#848E9C] hover:text-white transition-colors"
                >
                  KYC Hub
                </Link>
                <Link
                  to="/security"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-[#848E9C] hover:text-white transition-colors"
                >
                  Security Center
                </Link>
                <Link
                  to="/docs"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#141820] text-[#848E9C] hover:text-white transition-colors"
                >
                  Developer Docs
                </Link>
              </nav>
            </div>

            {/* Bottom Auth Action */}
            <div className="pt-4 border-t border-[#1F242D]">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 rounded-xl bg-red-950/40 border border-red-500/40 text-[#F6465D] font-bold text-xs"
                >
                  Sign Out
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] text-center text-xs font-bold text-white hover:bg-[#1A1F2B]"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="py-2.5 rounded-xl bg-[#00F0FF] text-center text-xs font-extrabold text-black hover:bg-cyan-300"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalHeader;
