import React, { useState, useEffect } from 'react';
import { Outlet, Link, useSearchParams } from 'react-router-dom';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { useAuth } from '../hooks/useAuth';
import { DashboardAuthModal } from '../components/auth/DashboardAuthModal';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { QuickSearchModal } from '../components/common/QuickSearchModal';
import { useLanguage } from '../hooks/useLanguage';
import { useWallet } from '../hooks/useWallet';
import { useKyc } from '../hooks/useKyc';
import { KycVerificationModal } from '../components/kyc/KycVerificationModal';
import { OenexaNodeStatusModal } from '../components/node/OenexaNodeStatusModal';
import { OenexaEcosystemBar } from '../components/navigation/OenexaEcosystemBar';

export const TradingLayout: React.FC = () => {
  const { isAuthenticated, userEmail, username, logout } = useAuth();
  const displayName = username || (userEmail ? userEmail.split('@')[0] : 'Trader');
  const { t } = useLanguage();
  const { available } = useWallet();
  const usdtBalance = available('USDT');
  const onxcBalance = available('ONXC');
  const { isTier2OrAbove, isVerified, isKycModalOpen, openKycModal, closeKycModal } = useKyc();

  const [searchParams, setSearchParams] = useSearchParams();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNodeModalOpen, setIsNodeModalOpen] = useState(false);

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

  // Check URL query parameter ?auth=login or ?auth=register
  useEffect(() => {
    const authQuery = searchParams.get('auth');
    if (authQuery === 'login' || authQuery === 'register') {
      setAuthModalMode(authQuery);
    }
  }, [searchParams]);

  const handleCloseModal = () => {
    setAuthModalMode(null);
    if (searchParams.get('auth')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('auth');
      setSearchParams(nextParams);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-text-primary">
      <OenexaEcosystemBar activeProduct="exchange" />
      {/* Top Navigation Bar */}
      <header className="h-16 flex items-center px-4 bg-bg-panel border-b border-border justify-between shrink-0">
        <div className="flex items-center space-x-6">
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="full" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center space-x-4">
            <Link to="/trade" className="text-sm font-medium hover:text-brand-cyan transition-colors">
              {t('nav.trade')}
            </Link>
            <Link to="/markets" className="text-sm font-medium text-text-secondary hover:text-brand-cyan transition-colors">
              {t('nav.markets')}
            </Link>
            <Link to="/kyc" className="text-sm font-medium text-text-secondary hover:text-brand-cyan transition-colors">KYC</Link>
            
            {/* Separate Standalone Ecosystem Links */}
            <div className="relative group">
              <button
                type="button"
                className="text-sm font-medium text-text-secondary hover:text-brand-cyan transition-colors flex items-center gap-1 cursor-pointer"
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

            <Link to="/trade/auth" className="text-sm font-medium text-text-secondary hover:text-brand-cyan transition-colors">
              {t('nav.account')}
            </Link>
          </nav>
        </div>

        <div className="flex items-center space-x-3">
          {/* Universal Search Button for any coin or pair */}
          <button
            onClick={() => setIsSearchOpen(true)}
            type="button"
            aria-label="Search markets and assets"
            className="text-xl text-text-primary hover:text-brand-yellow transition-colors cursor-pointer"
            title="Search any coin, pair, or asset (Ctrl+K)"
          >
            <span role="img" aria-label="search">🔍</span>
          </button>

          {/* Language Selector & Dark/Day Mode Toggle */}
          <LanguageSelector compact={false} />
          <ThemeToggle />
          {/* Oenexa L1 Node Status Pill */}
          <button
            onClick={() => setIsNodeModalOpen(true)}
            type="button"
            className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
            title="View Oenexa Layer-1 Blockchain Daemon Status"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>ONXC Node :8545</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex items-center space-x-1.5 bg-bg-base/80 border border-border px-2.5 py-1.5 rounded-lg text-xs">
                <span className="text-text-secondary font-medium">USDT:</span>
                <span className="font-mono font-bold text-text-primary">
                  ${usdtBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="hidden xl:flex items-center space-x-1.5 bg-bg-base/80 border border-border px-2.5 py-1.5 rounded-lg text-xs">
                <span className="text-amber-600 dark:text-brand-yellow font-medium">ONXC:</span>
                <span className="font-mono font-bold text-text-primary">
                  {onxcBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <button
                onClick={openKycModal}
                title="Manage Identity Verification (KYC)"
                type="button"
                className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isTier2OrAbove
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25'
                    : isVerified
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25'
                    : 'bg-yellow-500/20 border-yellow-500/50 text-amber-700 dark:text-brand-yellow hover:bg-yellow-500/30'
                }`}
              >
                <span>{isTier2OrAbove ? '🛡️ Tier 2' : isVerified ? '⚡ Tier 1' : '⚠️ Verify KYC'}</span>
              </button>
              <div className="flex items-center space-x-2 bg-bg-base px-3 py-1.5 rounded-lg border border-border">
                <div className="w-6 h-6 rounded-full bg-brand-yellow/20 text-brand-yellow flex items-center justify-center text-xs font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-text-primary max-w-[140px] truncate">
                  {displayName}
                </span>
              </div>
              <button
                onClick={logout}
                className="text-xs font-medium text-text-secondary hover:text-red-400 border border-border px-3 py-1.5 rounded hover:border-red-400/50 transition-colors cursor-pointer"
              >
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setAuthModalMode('login')}
                className="text-sm font-medium text-text-primary hover:text-brand-yellow transition-colors cursor-pointer"
              >
                {t('nav.login')}
              </button>
              <button
                onClick={() => setAuthModalMode('register')}
                className="text-sm font-bold bg-brand-yellow text-slate-950 px-4 py-1.5 rounded hover:bg-yellow-400 transition-colors shadow-sm cursor-pointer"
              >
                {t('nav.register')}
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        <Outlet />
      </main>

      {/* In-Dashboard Authentication Modal */}
      <DashboardAuthModal
        isOpen={Boolean(authModalMode)}
        defaultTab={authModalMode || 'login'}
        onClose={handleCloseModal}
        onSuccess={handleCloseModal}
      />

      {/* Quick Search Modal for Coins and Assets */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Institutional Identity & KYC Modal */}
      <KycVerificationModal
        isOpen={isKycModalOpen}
        onClose={closeKycModal}
      />
      {/* Oenexa L1 Node Status Modal */}
      <OenexaNodeStatusModal
        isOpen={isNodeModalOpen}
        onClose={() => setIsNodeModalOpen(false)}
      />
    </div>
  );
};

export default TradingLayout;
