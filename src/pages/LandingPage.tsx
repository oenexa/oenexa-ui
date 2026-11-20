import React, { useState, useEffect } from 'react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import { InstitutionalHero } from '../components/landing/InstitutionalHero';
import LiveMarketStrip from '../components/landing/LiveMarketStrip';
import { AssetGatewaySection } from '../components/landing/AssetGatewaySection';
import { CrossPlatformShowcase } from '../components/landing/CrossPlatformShowcase';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import QuickSearchModal from '../components/common/QuickSearchModal';
import { useRealMarketData } from '../hooks/useRealMarketData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const LandingPage: React.FC = () => {
  useDocumentTitle('OENEXA · Sovereign Real-Time Digital Asset Exchange');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { coins, loading, currency, setCurrency } = useRealMarketData();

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
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans overflow-x-hidden selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        coins={coins}
      />

      <GlobalHeader
        onOpenSearch={() => setIsSearchOpen(true)}
        currency={currency}
        onCurrencyChange={setCurrency}
      />

      {/* Multi-Slide Split Hero with Carousel & Heatmap */}
      <InstitutionalHero />

      {/* Live Market Snapshot Strip */}
      <LiveMarketStrip coins={coins} loading={loading} />

      {/* Gateway to Global Core Assets */}
      <AssetGatewaySection />

      {/* Cross-Platform Suite Showcase */}
      <CrossPlatformShowcase />

      {/* Institutional Enterprise Footer */}
      <EnterpriseFooter />

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default LandingPage;
