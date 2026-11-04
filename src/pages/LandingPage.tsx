import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/landing/HeroSection';
import MarketWidget from '../components/landing/MarketWidget';
import NewsWidget from '../components/landing/NewsWidget';
import TrustBanner from '../components/landing/TrustBanner';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { StudioBackdrop } from '../components/cinematic/StudioBackdrop';
import { CinematicLogo } from '../components/cinematic/CinematicLogo';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useLanguage } from '../hooks/useLanguage';
import { QuickSearchModal } from '../components/common/QuickSearchModal';

export const LandingPage: React.FC = () => {
  useDocumentTitle();
  const { t } = useLanguage();
  const { isAuthenticated, userEmail, username, logout } = useAuth();
  const displayName = username || (userEmail ? userEmail.split('@')[0] : 'Trader');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col font-sans overflow-x-hidden relative transition-colors duration-200">
      {/* Cinematic Studio Background & Particle Embers */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.85} />

      {/* Quick Search Modal */}
      <QuickSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Navbar (Landing Page specific) */}
      <header className="h-16 flex items-center px-4 sm:px-6 justify-between shrink-0 relative z-20 backdrop-blur-md bg-bg-panel/70 border-b border-border/70 transition-colors duration-200">
        <div className="flex items-center space-x-6 lg:space-x-8">
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="full" size="sm" />
          </Link>
          
          <nav className="hidden lg:flex space-x-6">
            <Link to="/markets" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Markets</Link>
            <Link to="/trade" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Trade ⌄</Link>
            <Link to="/trade?symbol=BTCUSDT" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Spot</Link>
            <Link to="/trade/auth" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Portfolio ⌄</Link>
          </nav>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Functional Quick Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            type="button"
            aria-label="Search markets and assets"
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/80 text-text-secondary hover:text-text-primary transition-all cursor-pointer shadow-sm group"
            title="Search markets and assets (Ctrl+K)"
          >
            <svg
              className="w-4 h-4 group-hover:text-brand-yellow transition-colors shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <span className="hidden sm:inline-block text-xs font-medium">Search...</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-bg-panel border border-border/60 rounded text-text-muted">
              ⌘K
            </kbd>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <Link
                to="/trade"
                className="text-xs sm:text-sm font-semibold bg-brand-yellow text-bg-panel px-3 sm:px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors shadow-md"
              >
                Go to Terminal
              </Link>
              <div className="hidden sm:flex items-center space-x-2 bg-bg-hover/80 backdrop-blur px-3 py-1.5 rounded-lg border border-border">
                <div className="w-5 h-5 rounded-full bg-brand-yellow/20 text-brand-yellow flex items-center justify-center text-xs font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-medium text-text-primary max-w-[120px] truncate">
                  {displayName}
                </span>
              </div>
              <button
                onClick={logout}
                className="text-xs font-medium text-text-secondary hover:text-red-400 border border-border px-3 py-1.5 rounded hover:border-red-400/50 transition-colors cursor-pointer"
              >
                Log Out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="text-xs sm:text-sm font-semibold bg-bg-hover/80 backdrop-blur px-3 sm:px-4 py-2 rounded-lg hover:bg-border transition-colors">
                Log In
              </Link>
              <Link to="/register" className="text-xs sm:text-sm font-semibold bg-brand-yellow text-bg-panel px-3 sm:px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors shadow-md">
                {t('nav.register')}
              </Link>
            </>
          )}

          <div className="flex items-center space-x-2 border-l border-border/60 pl-2 sm:pl-3">
            <LanguageSelector compact={false} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col pt-8 pb-16 relative z-10">
        <div className="max-w-7xl w-full mx-auto px-4 flex flex-col space-y-16">
          
          {/* Top Showcase: Hero Left + 4D Cinematic Logo Rig Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4 lg:pt-8">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <HeroSection />
            </div>

            <div className="lg:col-span-5 flex justify-center items-center py-6">
              <CinematicLogo
                showControls={true}
                scale={1}
                className="w-full max-w-[480px]"
              />
            </div>
          </div>

          {/* Market Overview Widget with Live Ticker Feed */}
          <div className="w-full">
            <MarketWidget />
          </div>

          {/* News & Updates Section */}
          <div className="w-full">
            <NewsWidget />
          </div>

          {/* Institutional Trust Banner & Proof of Reserves */}
          <div className="w-full">
            <TrustBanner />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/70 py-8 px-6 bg-bg-panel/80 backdrop-blur-md relative z-10 mt-auto transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
          <div className="flex items-center space-x-2">
            <OenexaLogo variant="icon" size={18} glow={false} />
            <span>&copy; {new Date().getFullYear()} OENEXA Ecosystem. All rights reserved.</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/markets" className="hover:text-brand-yellow transition-colors">Markets</Link>
            <Link to="/trade" className="hover:text-brand-yellow transition-colors">Trading Terminal</Link>
            <Link to="/login" className="hover:text-brand-yellow transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-brand-yellow transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
