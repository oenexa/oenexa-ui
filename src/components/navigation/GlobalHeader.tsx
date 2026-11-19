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

  return (
    <header className="sticky top-0 z-40 h-16 w-full bg-black/95 backdrop-blur-md border-b border-[#1F242D] px-4 sm:px-6 flex items-center justify-between select-none">
      {/* Left Navigation Cluster */}
      <div className="flex items-center space-x-6 sm:space-x-8">
        {/* Brand Logo & Wordmark */}
        <Link to="/" className="flex items-center space-x-2.5 group">
          <OenexaLogo variant="icon" size={26} glow={true} />
          <span className="font-extrabold text-base tracking-wider text-white group-hover:text-[#00F0FF] transition-colors">
            OENEXA
          </span>
        </Link>

        {/* Primary Navigation Links */}
        <nav className="flex items-center space-x-5 text-xs font-semibold">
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

      {/* Right Utility Cluster */}
      <div className="flex items-center space-x-3.5">
        {/* Real-time Global Coin Search Trigger (⌘K) */}
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 text-xs transition-colors cursor-pointer"
          >
            <span>Search coin / pair...</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[#161A22] border border-[#1F242D] text-[10px] font-mono text-[#848E9C]">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Quote Currency Switcher */}
        {onCurrencyChange && (
          <div className="flex items-center bg-[#11141A] border border-[#1F242D] rounded-lg p-0.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => onCurrencyChange('USD')}
              className={`px-2 py-0.5 rounded ${
                currency === 'USD' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              USD
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange('EUR')}
              className={`px-2 py-0.5 rounded ${
                currency === 'EUR' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
              }`}
            >
              EUR
            </button>
          </div>
        )}

        {/* Auth State */}
        {isAuthenticated ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#11141A] border border-[#1F242D] text-xs font-mono text-white hover:border-[#00F0FF] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
              <span className="max-w-[120px] truncate">{userEmail || 'Trader'}</span>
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
          <div className="flex items-center space-x-2">
            <Link
              to="/login"
              className="px-3 py-1.5 text-xs font-semibold text-[#848E9C] hover:text-white transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="px-4 py-1.5 rounded-full bg-white text-black font-extrabold text-xs hover:bg-slate-200 transition-colors shadow-sm"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default GlobalHeader;
