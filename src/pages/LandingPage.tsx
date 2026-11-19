import React, { useState, useEffect } from 'react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import CinematicHero from '../components/landing/CinematicHero';
import CredibilityPressBar from '../components/landing/CredibilityPressBar';
import BitgetTickerRibbon from '../components/landing/BitgetTickerRibbon';
import MarketWidget from '../components/landing/MarketWidget';
import AiStrategySwarmShowcase from '../components/landing/AiStrategySwarmShowcase';
import BitgetTrustSection from '../components/landing/BitgetTrustSection';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { QuickSearchModal } from '../components/common/QuickSearchModal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const LandingPage: React.FC = () => {
  useDocumentTitle();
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
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans overflow-x-hidden relative selection:bg-[#00F0FF] selection:text-black">
      {/* Quick Search Modal */}
      <QuickSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Global Navigation Bar & Mega-Dropdowns */}
      <GlobalHeader onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Full-Bleed Cinematic Split Hero */}
      <CinematicHero />

      {/* 4-Column Credibility & Press Ticker Bar */}
      <CredibilityPressBar />

      {/* Main Interactive Trading & Market Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-12 relative z-10">
        {/* Live Multi-Coin Market Ticker Ribbon */}
        <div className="w-full">
          <BitgetTickerRibbon />
        </div>

        {/* Live Market Screener & Ticker Feed */}
        <div className="w-full">
          <MarketWidget />
        </div>

        {/* Autonomous AI Strategy Swarm Showcase */}
        <div className="w-full">
          <AiStrategySwarmShowcase />
        </div>

        {/* Proof of Reserves & Sovereign Custody Trust Banner */}
        <div className="w-full">
          <BitgetTrustSection />
        </div>
      </main>

      {/* Enterprise Dark Footer with 5-Column Navigation and System Telemetry */}
      <EnterpriseFooter />
    </div>
  );
};

export default LandingPage;
