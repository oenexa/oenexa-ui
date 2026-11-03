import React from 'react';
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

const LandingPage: React.FC = () => {
  useDocumentTitle();
  const { t } = useLanguage();
  const { isAuthenticated, userEmail, username, logout } = useAuth();
  const displayName = username || (userEmail ? userEmail.split('@')[0] : 'Trader');

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col font-sans overflow-x-hidden relative">
      {/* Cinematic Studio Background & Particle Embers */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.85} />

      {/* Navbar (Landing Page specific) */}
      <header className="h-16 flex items-center px-6 justify-between shrink-0 relative z-20 backdrop-blur-md bg-bg-base/70 border-b border-border/40">
        <div className="flex items-center space-x-8">
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="full" size="sm" />
          </Link>
          
          <nav className="hidden lg:flex space-x-6">
            <Link to="/buy" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Buy Crypto</Link>
            <Link to="/markets" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Markets</Link>
            <Link to="/trade" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Trade ⌄</Link>
            <Link to="/futures" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Futures ⌄</Link>
            <Link to="/earn" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Earn ⌄</Link>
            <Link to="/square" className="text-sm font-semibold hover:text-brand-yellow transition-colors">Square ⌄</Link>
            <Link to="/more" className="text-sm font-semibold hover:text-brand-yellow transition-colors">More ⌄</Link>
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <button className="text-xl text-text-primary hover:text-brand-yellow transition-colors">
            <span role="img" aria-label="search">🔍</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <Link
                to="/trade"
                className="text-sm font-semibold bg-brand-yellow text-bg-panel px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors shadow-md"
              >
                Go to Terminal
              </Link>
              <div className="flex items-center space-x-2 bg-bg-hover/80 backdrop-blur px-3 py-1.5 rounded-lg border border-border">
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
              <Link to="/login" className="text-sm font-semibold bg-bg-hover/80 backdrop-blur px-4 py-2 rounded-lg hover:bg-border transition-colors">
                Log In
              </Link>
              <Link to="/register" className="text-sm font-semibold bg-brand-yellow text-bg-panel px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors shadow-md">
                {t('nav.register')}
              </Link>
            </>
          )}

          <div className="flex items-center space-x-2 border-l border-border/60 pl-3">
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

            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="w-full relative rounded-3xl bg-gradient-to-b from-white/[0.06] via-white/[0.02] to-transparent p-[1px] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-sm overflow-hidden">
                <CinematicLogo scale={0.88} showControls={true} className="h-[460px] md:h-[520px]" />
              </div>
            </div>
          </div>

          {/* Markets & News Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <MarketWidget />
            </div>
            <div className="lg:col-span-4">
              <NewsWidget />
            </div>
          </div>

        </div>

        {/* Bottom Trust & Compliance Banners */}
        <div className="mt-16">
          <TrustBanner />
        </div>
      </main>

    </div>
  );
};

export default LandingPage;
