import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/landing/HeroSection';
import MarketWidget from '../components/landing/MarketWidget';
import LiveSignalTerminal from '../components/landing/LiveSignalTerminal';
import BitgetTickerRibbon from '../components/landing/BitgetTickerRibbon';
import AiStrategySwarmShowcase from '../components/landing/AiStrategySwarmShowcase';
import BitgetTrustSection from '../components/landing/BitgetTrustSection';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { TradingFloor3DBackdrop } from '../components/cinematic/TradingFloor3DBackdrop';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useLanguage } from '../hooks/useLanguage';
import { QuickSearchModal } from '../components/common/QuickSearchModal';
import { OenexaEcosystemBar } from '../components/navigation/OenexaEcosystemBar';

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
      {/* 3D Trading Floor & Live Signal Command Center Background */}
      <TradingFloor3DBackdrop intensity={1.1} />

      {/* Quick Search Modal */}
      <QuickSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Global OENEXA Unified Ecosystem Navigation */}
      <OenexaEcosystemBar activeProduct="portal" />

      {/* Navbar (Bitget-Style Pro Header) */}
      <header className="h-16 flex items-center px-4 sm:px-6 justify-between shrink-0 relative z-20 backdrop-blur-md bg-bg-panel/75 border-b border-border/70 transition-colors duration-200">
        <div className="flex items-center space-x-6 lg:space-x-8">
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="full" size="sm" />
          </Link>
          
          <nav className="hidden lg:flex items-center space-x-6">
            <Link to="/markets" className="text-sm font-semibold hover:text-brand-cyan transition-colors">Markets</Link>
            <Link to="/coins" className="text-sm font-semibold hover:text-brand-cyan transition-colors">Coins</Link>
            <Link to="/kyc" className="text-sm font-semibold hover:text-brand-cyan transition-colors">KYC</Link>
            <Link to="/trade" className="text-sm font-semibold hover:text-brand-cyan transition-colors">Trade ⌄</Link>
            
            {/* Separate Standalone Ecosystem Links */}
            <div className="relative group">
              <button
                type="button"
                className="text-sm font-semibold hover:text-brand-cyan transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Ecosystem</span>
                <span className="text-[10px] group-hover:rotate-180 transition-transform">⌄</span>
              </button>
              <div className="absolute top-full left-0 mt-2 w-56 bg-bg-panel border border-border rounded-xl shadow-2xl p-2 hidden group-hover:flex flex-col gap-1 z-50 backdrop-blur-xl">
                <a
                  href="https://ai.oenexa.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-text-primary hover:text-brand-cyan hover:bg-bg-hover transition-colors flex items-center justify-between"
                >
                  <span>🤖 AI Agent Studio</span>
                  <span className="text-[10px] text-text-muted">↗</span>
                </a>
                <a
                  href="https://explorer.oenexa.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-text-primary hover:text-brand-cyan hover:bg-bg-hover transition-colors flex items-center justify-between"
                >
                  <span>⛓️ L1 Explorer</span>
                  <span className="text-[10px] text-text-muted">↗</span>
                </a>
                <a
                  href="https://pay.oenexa.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-text-primary hover:text-brand-cyan hover:bg-bg-hover transition-colors flex items-center justify-between"
                >
                  <span>💳 Pay Gateway</span>
                  <span className="text-[10px] text-text-muted">↗</span>
                </a>
                <a
                  href="https://wallet.oenexa.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-text-primary hover:text-brand-cyan hover:bg-bg-hover transition-colors flex items-center justify-between"
                >
                  <span>🛡️ Sovereign Wallet</span>
                  <span className="text-[10px] text-text-muted">↗</span>
                </a>
                <a
                  href="https://oengo.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-text-primary hover:text-brand-cyan hover:bg-bg-hover transition-colors flex items-center justify-between"
                >
                  <span>🛍️ OENGO Commerce</span>
                  <span className="text-[10px] text-text-muted">↗</span>
                </a>
              </div>
            </div>

            <Link to="/docs" className="text-sm font-semibold hover:text-brand-cyan transition-colors">Docs</Link>
            <Link to="/admin" className="text-sm font-semibold hover:text-brand-cyan transition-colors">Admin</Link>
          </nav>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Functional Universal Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            type="button"
            aria-label="Search markets and assets"
            className="text-xl text-text-primary hover:text-brand-cyan transition-colors cursor-pointer"
            title="Search any coin, pair, or asset (Ctrl+K)"
          >
            <span role="img" aria-label="search">🔍</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <Link
                to="/trade"
                className="text-xs sm:text-sm font-bold bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 px-3 sm:px-4 py-2 rounded-lg transition-colors shadow-md shadow-brand-cyan/20"
              >
                Go to Terminal
              </Link>
              <div className="hidden sm:flex items-center space-x-2 bg-bg-hover/80 backdrop-blur px-3 py-1.5 rounded-lg border border-border">
                <div className="w-5 h-5 rounded-full bg-brand-cyan/20 text-brand-cyan flex items-center justify-center text-xs font-bold">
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
              <Link to="/register" className="text-xs sm:text-sm font-bold bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 px-3 sm:px-4 py-2 rounded-lg transition-colors shadow-md shadow-brand-cyan/20">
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
      <main className="flex-1 flex flex-col pt-6 pb-16 relative z-10">
        <div className="max-w-7xl w-full mx-auto px-4 flex flex-col space-y-10">
          
          {/* Top Showcase: Hero Left + Live Signal Terminal HUD Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-2 lg:pt-4">
            <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center">
              <HeroSection />
            </div>

            <div className="lg:col-span-6 xl:col-span-5 flex justify-center items-center">
              <LiveSignalTerminal />
            </div>
          </div>

          {/* Bitget-Style Live Multi-Coin Ticker Ribbon */}
          <div className="w-full">
            <BitgetTickerRibbon />
          </div>

          {/* Clean Real-Time Market Overview & Ticker Feed */}
          <div className="w-full">
            <MarketWidget />
          </div>

          {/* Bitget-Style Copy Trading & AI Swarm Strategy Showcase */}
          <div className="w-full">
            <AiStrategySwarmShowcase />
          </div>

          {/* Bitget-Style 100% Proof of Reserves & $350M Protection Fund */}
          <div className="w-full">
            <BitgetTrustSection />
          </div>
        </div>
      </main>

      {/* Clean Institutional Footer */}
      <footer className="border-t border-border/70 py-8 px-6 bg-bg-panel/85 backdrop-blur-md relative z-10 mt-auto transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
          <div className="flex items-center space-x-2">
            <OenexaLogo variant="icon" size={18} glow={false} />
            <span>&copy; {new Date().getFullYear()} OENEXA Sovereign Ecosystem. All rights reserved.</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/markets" className="hover:text-brand-cyan transition-colors">Markets</Link>
            <Link to="/trade" className="hover:text-brand-cyan transition-colors">Trading Terminal</Link>
            <Link to="/login" className="hover:text-brand-cyan transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-brand-cyan transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
