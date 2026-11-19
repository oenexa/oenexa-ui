import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { OenexaLogo } from '../common/OenexaLogo';
import { PQSecuredBadge } from './PQSecuredBadge';
import { TradeMegaDropdown } from './TradeMegaDropdown';
import { InstitutionMegaDropdown } from './InstitutionMegaDropdown';
import { AppDownloadPopover } from './AppDownloadPopover';
import { useAuth } from '../../hooks/useAuth';
import { LanguageSelector } from '../common/LanguageSelector';
import { ThemeToggle } from '../common/ThemeToggle';

export const GlobalHeader: React.FC<{ onOpenSearch?: () => void }> = ({ onOpenSearch }) => {
  const [activeDropdown, setActiveDropdown] = useState<'trade' | 'institution' | 'app' | null>(null);
  const location = useLocation();
  const { isAuthenticated, userEmail, username, logout } = useAuth();
  const displayName = username || (userEmail ? userEmail.split('@')[0] : 'Trader');

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#000000]/95 backdrop-blur-md border-b border-[#1F242D] px-4 lg:px-6 flex items-center justify-between select-none">
      {/* Left Navigation Cluster */}
      <div className="flex items-center space-x-6 xl:space-x-7">
        {/* Brand Emblem + Wordmark + PQ-Secured badge */}
        <div className="flex items-center space-x-3">
          <Link to="/" className="flex items-center space-x-2.5 group">
            <OenexaLogo variant="icon" size={26} glow={true} />
            <span className="font-extrabold text-base tracking-wider text-white group-hover:text-[#00F0FF] transition-colors">
              OENEXA
            </span>
          </Link>
          <PQSecuredBadge className="hidden sm:inline-flex" />
        </div>

        {/* Primary Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-5 text-xs font-semibold">
          <Link
            to="/trade?tab=buy"
            className="text-[#848E9C] hover:text-white transition-colors whitespace-nowrap"
          >
            Buy Crypto
          </Link>

          <Link
            to="/markets"
            className={`transition-colors whitespace-nowrap ${
              location.pathname === '/markets' ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Markets
          </Link>

          {/* Trade Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setActiveDropdown('trade')}
          >
            <button
              type="button"
              className={`flex items-center gap-1 transition-colors py-2 cursor-pointer ${
                activeDropdown === 'trade' || location.pathname.startsWith('/trade')
                  ? 'text-[#00F0FF]'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              <span>Trade</span>
              <span className={`text-[9px] transition-transform ${activeDropdown === 'trade' ? 'rotate-180' : ''}`}>
                ⌄
              </span>
            </button>
            <TradeMegaDropdown
              isOpen={activeDropdown === 'trade'}
              onClose={() => setActiveDropdown(null)}
            />
          </div>

          <Link
            to="/trade?type=futures"
            className="text-[#848E9C] hover:text-white transition-colors whitespace-nowrap"
          >
            Futures
          </Link>

          <Link
            to="/markets?category=Stocks"
            className="text-[#848E9C] hover:text-white transition-colors whitespace-nowrap flex items-center gap-1"
          >
            <span>Stocks & TradFi</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-cyan-900/40 text-[#00F0FF] font-mono">24/7</span>
          </Link>

          <Link
            to="/markets?category=Commodities"
            className="text-[#848E9C] hover:text-white transition-colors whitespace-nowrap"
          >
            Earn
          </Link>

          {/* Institution Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setActiveDropdown('institution')}
          >
            <button
              type="button"
              className={`flex items-center gap-1 transition-colors py-2 cursor-pointer ${
                activeDropdown === 'institution'
                  ? 'text-[#00F0FF]'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              <span>Institution</span>
              <span className={`text-[9px] transition-transform ${activeDropdown === 'institution' ? 'rotate-180' : ''}`}>
                ⌄
              </span>
            </button>
            <InstitutionMegaDropdown
              isOpen={activeDropdown === 'institution'}
              onClose={() => setActiveDropdown(null)}
            />
          </div>

          <a
            href="https://ai.oenexa.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#848E9C] hover:text-[#00F0FF] transition-colors whitespace-nowrap flex items-center gap-0.5"
          >
            <span>AI & Ecosystem</span>
            <span className="text-[9px] opacity-70">↗</span>
          </a>

          {/* Glowing Promo Badge */}
          <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-[#00F0FF]/15 to-purple-500/20 text-[#00F0FF] border border-[#00F0FF]/30 animate-pulse">
            DNY LISTING
          </span>
        </nav>
      </div>

      {/* Right Utility Cluster */}
      <div className="flex items-center space-x-3.5">
        {/* Global Search Trigger (⌘K) */}
        {onOpenSearch && (
          <button
            onClick={onOpenSearch}
            type="button"
            aria-label="Search markets and assets"
            className="hidden sm:flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#848E9C] text-xs transition-colors cursor-pointer"
            title="Global Market Search (⌘K / Ctrl+K)"
          >
            <span>🔍</span>
            <span className="text-[11px] text-[#848E9C]">Search</span>
            <kbd className="text-[10px] bg-[#161A22] border border-[#1F242D] px-1 rounded font-mono">⌘K</kbd>
          </button>
        )}

        {/* App Download QR Popover */}
        <div
          className="relative"
          onMouseEnter={() => setActiveDropdown('app')}
        >
          <button
            type="button"
            className="text-[#848E9C] hover:text-white p-1 text-sm transition-colors cursor-pointer"
            title="Download OENEXA App"
          >
            📱
          </button>
          <AppDownloadPopover
            isOpen={activeDropdown === 'app'}
            onClose={() => setActiveDropdown(null)}
          />
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          className="text-[#848E9C] hover:text-white p-1 text-sm transition-colors cursor-pointer"
          title="System Notifications"
        >
          🔔
        </button>

        {/* Authentication State / Buttons */}
        {isAuthenticated ? (
          <div className="flex items-center space-x-3">
            <Link
              to="/trade"
              className="text-xs font-bold bg-[#00F0FF] text-black px-3.5 py-1.5 rounded-full hover:bg-[#00DFC0] transition-colors shadow-sm"
            >
              Terminal
            </Link>
            <div className="hidden md:flex items-center space-x-1.5 bg-[#161A22] px-2.5 py-1 rounded-full border border-[#1F242D] text-xs text-white">
              <span className="w-4 h-4 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] flex items-center justify-center font-bold text-[10px]">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[80px] truncate">{displayName}</span>
            </div>
            <button
              onClick={logout}
              className="text-xs text-[#848E9C] hover:text-red-400 cursor-pointer"
            >
              Log out
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Link
              to="/login"
              className="text-xs font-semibold text-white hover:text-[#00F0FF] px-3 py-1.5 transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="text-xs font-bold bg-white text-black hover:bg-slate-200 px-4 py-1.5 rounded-full transition-colors shadow-sm"
            >
              Sign up
            </Link>
          </div>
        )}

        {/* Language & Theme Controls */}
        <div className="flex items-center space-x-1.5 border-l border-[#1F242D] pl-2.5">
          <LanguageSelector compact={true} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default GlobalHeader;
