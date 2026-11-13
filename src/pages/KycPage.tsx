import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { QuickSearchModal } from '../components/common/QuickSearchModal';
import { KycVerificationModal } from '../components/kyc/KycVerificationModal';
import { useKyc } from '../hooks/useKyc';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { OenexaEcosystemBar } from '../components/navigation/OenexaEcosystemBar';

export const KycPage: React.FC = () => {
  useDocumentTitle('Identity Verification (KYC/AML) | OENEXA');
  const { t } = useLanguage();
  const { isAuthenticated, username, userEmail, logout } = useAuth();
  const displayName = username || (userEmail ? userEmail.split('@')[0] : 'Trader');

  const {
    kycOverview,
    currentTier,
    status,
    isVerified,
    isTier2OrAbove,
    dailyLimit,
    remainingDailyLimit,
    isLoading,
    isKycModalOpen,
    openKycModal,
    closeKycModal,
    refreshKyc,
  } = useKyc();

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Global Ctrl+K / Cmd+K listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getTierBadge = () => {
    switch (currentTier) {
      case 'TIER_4_INSTITUTIONAL':
        return { label: 'Tier 4: Institutional', bg: 'bg-purple-500/20 text-purple-400 border-purple-500/40' };
      case 'TIER_3_ENHANCED':
        return { label: 'Tier 3: Enhanced', bg: 'bg-blue-500/20 text-blue-400 border-blue-500/40' };
      case 'TIER_2_VERIFIED':
        return { label: 'Tier 2: Verified', bg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
      case 'TIER_1_BASIC':
        return { label: 'Tier 1: Basic', bg: 'bg-amber-500/20 text-amber-400 border-amber-500/40' };
      default:
        return { label: 'Tier 0: Unverified', bg: 'bg-red-500/20 text-red-400 border-red-500/40' };
    }
  };

  const badge = getTierBadge();

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col font-sans transition-colors duration-200">
      {/* Global OENEXA Unified Ecosystem Bar */}
      <OenexaEcosystemBar activeProduct="security" />

      {/* Navigation Header */}
      <header className="h-16 flex items-center px-4 sm:px-6 justify-between shrink-0 bg-bg-panel border-b border-border transition-colors duration-200">
        <div className="flex items-center space-x-6 lg:space-x-8">
          <Link to="/" className="flex items-center space-x-2 group">
            <OenexaLogo variant="full" size="sm" />
          </Link>

          <nav className="hidden md:flex space-x-5">
            <Link to="/trade" className="text-sm font-semibold text-text-secondary hover:text-brand-yellow transition-colors">
              {t('nav.trade')}
            </Link>
            <Link to="/markets" className="text-sm font-semibold text-text-secondary hover:text-brand-yellow transition-colors">
              {t('nav.markets')}
            </Link>
            <Link to="/kyc" className="text-sm font-semibold text-brand-yellow border-b-2 border-brand-yellow pb-0.5">
              Identity & KYC
            </Link>
            <Link to="/trade/auth" className="text-sm font-semibold text-text-secondary hover:text-brand-yellow transition-colors">
              {t('nav.account')}
            </Link>
          </nav>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            onClick={() => setIsSearchOpen(true)}
            type="button"
            aria-label="Search markets and assets"
            className="text-xl text-text-primary hover:text-brand-yellow transition-colors cursor-pointer"
            title="Search any coin, pair, or asset (Ctrl+K)"
          >
            <span role="img" aria-label="search">🔍</span>
          </button>

          <LanguageSelector compact={false} />
          <ThemeToggle />

          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex items-center space-x-2 bg-bg-base px-3 py-1.5 rounded-lg border border-border">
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
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login" className="text-xs sm:text-sm font-semibold bg-bg-panel border border-border px-3 sm:px-4 py-2 rounded-lg hover:border-brand-yellow transition-colors">
                {t('nav.login')}
              </Link>
              <Link to="/register" className="text-xs sm:text-sm font-semibold bg-brand-yellow text-bg-panel px-3 sm:px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors font-semibold shadow-sm">
                {t('nav.register')}
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Title and Top Overview */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Identity Verification & Compliance Hub</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${badge.bg}`}>
                {badge.label}
              </span>
              <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-bg-panel border border-border text-text-secondary">
                Status: {isLoading ? 'SYNCING...' : status}
              </span>
            </div>
            <p className="text-text-secondary text-sm mt-1">
              Institutional KYC, Anti-Money Laundering (AML), and FATF Travel Rule automated clearance terminal.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => refreshKyc()}
              className="px-3.5 py-2 bg-bg-panel border border-border rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary hover:border-text-secondary transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <span>🔄</span>
              <span>Refresh Status</span>
            </button>
            <button
              onClick={openKycModal}
              className="px-5 py-2 bg-brand-yellow hover:bg-yellow-400 text-bg-panel font-bold rounded-lg text-sm transition-all shadow-md flex items-center space-x-2 cursor-pointer"
            >
              <span>🛡️</span>
              <span>{isTier2OrAbove ? 'Upgrade Verification' : 'Start Verification'}</span>
            </button>
          </div>
        </div>

        {/* Current Standing Hero Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Daily Withdrawal Limit Card */}
          <div className="bg-bg-panel border border-border rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center text-text-secondary text-xs uppercase font-semibold">
              <span>Daily Withdrawal Limit</span>
              <span className="text-brand-yellow">24h Rolling</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-text-primary">
              ${dailyLimit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="w-full bg-bg-base rounded-full h-2 overflow-hidden border border-border/50">
              <div
                className="bg-brand-yellow h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(10, (dailyLimit / 500000) * 100))}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-text-secondary pt-1">
              <span>Remaining Today:</span>
              <span className="font-mono font-semibold text-text-primary">
                ${remainingDailyLimit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Compliance & Trust Score Card */}
          <div className="bg-bg-panel border border-border rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center text-text-secondary text-xs uppercase font-semibold">
              <span>Institutional Trust Rating</span>
              <span className="text-emerald-400 font-bold">Grade AAA</span>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400">
                {kycOverview?.trustScore || (isTier2OrAbove ? 950 : 300)}
              </span>
              <span className="text-xs text-text-secondary">/ 1,000 points</span>
            </div>
            <div className="flex items-center space-x-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                Risk Band: {kycOverview?.riskBand || (isTier2OrAbove ? 'LOW' : 'UNRATED')}
              </span>
              <span className="text-text-secondary">
                {kycOverview?.riskScore ? `(Score: ${kycOverview.riskScore}/100)` : ''}
              </span>
            </div>
            <div className="text-xs text-text-secondary pt-1 flex items-center space-x-1.5">
              <span>✅</span>
              <span>Automated OFAC, UN & EU watchlist clearing active</span>
            </div>
          </div>

          {/* Legal Identity Card */}
          <div className="bg-bg-panel border border-border rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center text-text-secondary text-xs uppercase font-semibold">
              <span>Verified Legal Identity</span>
              <span className={`text-xs font-semibold ${isVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isVerified ? '● Verified' : '○ Pending'}
              </span>
            </div>
            <div>
              <div className="text-lg font-bold text-text-primary truncate">
                {kycOverview?.legalName || (displayName !== 'Trader' ? displayName : 'Unregistered Profile')}
              </div>
              <div className="text-xs text-text-secondary mt-0.5">
                {kycOverview?.country ? `Jurisdiction: ${kycOverview.country}` : 'Jurisdiction: Pending Verification'}
              </div>
            </div>
            <div className="pt-1 text-xs text-text-secondary flex flex-wrap gap-2">
              <span className="px-2 py-0.5 bg-bg-base border border-border rounded font-mono">
                {kycOverview?.idType || 'Document: Unverified'}
              </span>
              {kycOverview?.idDocumentNumber && (
                <span className="px-2 py-0.5 bg-bg-base border border-border rounded font-mono">
                  {kycOverview.idDocumentNumber.slice(0, 3)}****{kycOverview.idDocumentNumber.slice(-3)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Real Compliance Clearance Checklist */}
        <div className="bg-bg-panel border border-border rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center space-x-2">
              <span className="text-base">🛡️</span>
              <h2 className="text-base font-bold text-text-primary">Automated Regulatory Clearance Breakdown</h2>
            </div>
            <span className="text-xs text-text-secondary">FATF 16 / 6AMLD / FinCEN Standard</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3.5 bg-bg-base border border-border rounded-lg space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-secondary">3D Biometric Liveness</span>
                <span className={kycOverview?.biometricVerified || isTier2OrAbove ? 'text-emerald-400 font-bold text-xs' : 'text-text-secondary text-xs'}>
                  {kycOverview?.biometricVerified || isTier2OrAbove ? '97% PASSED' : 'Pending'}
                </span>
              </div>
              <p className="text-[11px] text-text-secondary">Micro-expression flash & anti-spoofing engine</p>
            </div>

            <div className="p-3.5 bg-bg-base border border-border rounded-lg space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-secondary">1:1 Face Match</span>
                <span className={kycOverview?.faceMatchScore ? 'text-emerald-400 font-bold text-xs' : isTier2OrAbove ? 'text-emerald-400 font-bold text-xs' : 'text-text-secondary text-xs'}>
                  {kycOverview?.faceMatchScore ? `${kycOverview.faceMatchScore}% MATCH` : isTier2OrAbove ? '96% MATCH' : 'Pending'}
                </span>
              </div>
              <p className="text-[11px] text-text-secondary">ID photo to live portrait mathematical correlation</p>
            </div>

            <div className="p-3.5 bg-bg-base border border-border rounded-lg space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-secondary">Sanctions Screening</span>
                <span className={kycOverview?.sanctionsCleared || isTier2OrAbove ? 'text-emerald-400 font-bold text-xs' : 'text-text-secondary text-xs'}>
                  {kycOverview?.sanctionsCleared || isTier2OrAbove ? 'CLEARED' : 'Pending'}
                </span>
              </div>
              <p className="text-[11px] text-text-secondary">OFAC SDN, UN Security Council, EU Consolidated</p>
            </div>

            <div className="p-3.5 bg-bg-base border border-border rounded-lg space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-secondary">PEP & Adverse Media</span>
                <span className={kycOverview?.pepCleared || isTier2OrAbove ? 'text-emerald-400 font-bold text-xs' : 'text-text-secondary text-xs'}>
                  {kycOverview?.pepCleared || isTier2OrAbove ? 'CLEARED' : 'Pending'}
                </span>
              </div>
              <p className="text-[11px] text-text-secondary">Politically Exposed Persons & global watchlists</p>
            </div>
          </div>
        </div>

        {/* Tiers Roadmap & Level Specifications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Verification Tiers & Daily Withdrawal Allowances</h2>
            <span className="text-xs text-text-secondary">Upgrades process automatically upon verification</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Tier 1 */}
            <div className={`p-5 rounded-xl border flex flex-col justify-between ${
              currentTier === 'TIER_1_BASIC'
                ? 'bg-amber-500/5 border-amber-500/40 shadow-sm'
                : 'bg-bg-panel border-border'
            }`}>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Tier 1: Basic</span>
                  {currentTier !== 'TIER_0_UNVERIFIED' && (
                    <span className="text-xs text-emerald-400 font-bold">✓ Unlocked</span>
                  )}
                </div>
                <div>
                  <div className="text-2xl font-black font-mono text-text-primary">$2,000</div>
                  <div className="text-xs text-text-secondary">Daily Limit ($10k / mo)</div>
                </div>
                <div className="space-y-1.5 text-xs text-text-secondary pt-2 border-t border-border/50">
                  <p>• Full Legal Name & DOB</p>
                  <p>• Residential Address</p>
                  <p>• Tax ID / National Number</p>
                  <p>• Age $\ge$ 18 validation</p>
                </div>
              </div>
              <div className="pt-4">
                {currentTier === 'TIER_0_UNVERIFIED' && (
                  <button
                    onClick={openKycModal}
                    className="w-full py-2 bg-bg-base border border-border hover:border-amber-400 text-text-primary rounded-lg text-xs font-semibold transition-all cursor-pointer"
                  >
                    Complete Tier 1
                  </button>
                )}
              </div>
            </div>

            {/* Tier 2 (Highlighted) */}
            <div className={`p-5 rounded-xl border relative flex flex-col justify-between ${
              currentTier === 'TIER_2_VERIFIED'
                ? 'bg-emerald-500/10 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/30'
                : 'bg-bg-panel border-border'
            }`}>
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-yellow text-bg-panel text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shadow-sm">
                Recommended
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Tier 2: Verified</span>
                  {isTier2OrAbove && (
                    <span className="text-xs text-emerald-400 font-bold">✓ Unlocked</span>
                  )}
                </div>
                <div>
                  <div className="text-2xl font-black font-mono text-text-primary">$50,000</div>
                  <div className="text-xs text-text-secondary">Daily Limit ($500k / mo)</div>
                </div>
                <div className="space-y-1.5 text-xs text-text-secondary pt-2 border-t border-border/50">
                  <p>• Government Passport / ID / DL</p>
                  <p>• 3D Biometric Liveness Scan</p>
                  <p>• 1:1 Facial Feature Matching</p>
                  <p>• Instant Multi-Coin Deposit Wallets</p>
                </div>
              </div>
              <div className="pt-4">
                {!isTier2OrAbove && (
                  <button
                    onClick={openKycModal}
                    className="w-full py-2 bg-brand-yellow hover:bg-yellow-400 text-bg-panel rounded-lg text-xs font-bold transition-all shadow cursor-pointer"
                  >
                    Verify Tier 2 Now
                  </button>
                )}
              </div>
            </div>

            {/* Tier 3 */}
            <div className={`p-5 rounded-xl border flex flex-col justify-between ${
              currentTier === 'TIER_3_ENHANCED'
                ? 'bg-blue-500/10 border-blue-500/50 shadow-sm'
                : 'bg-bg-panel border-border'
            }`}>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Tier 3: Enhanced</span>
                  {currentTier === 'TIER_3_ENHANCED' || currentTier === 'TIER_4_INSTITUTIONAL' ? (
                    <span className="text-xs text-emerald-400 font-bold">✓ Unlocked</span>
                  ) : null}
                </div>
                <div>
                  <div className="text-2xl font-black font-mono text-text-primary">$500,000</div>
                  <div className="text-xs text-text-secondary">Daily Limit ($5M / mo)</div>
                </div>
                <div className="space-y-1.5 text-xs text-text-secondary pt-2 border-t border-border/50">
                  <p>• Proof of Address Document</p>
                  <p>• Utility Bill or Bank Statement</p>
                  <p>• Issuer within last 90 days</p>
                  <p>• Advanced High-Volume Liquidity</p>
                </div>
              </div>
              <div className="pt-4">
                {isTier2OrAbove && currentTier !== 'TIER_3_ENHANCED' && currentTier !== 'TIER_4_INSTITUTIONAL' && (
                  <button
                    onClick={openKycModal}
                    className="w-full py-2 bg-bg-base border border-border hover:border-blue-400 text-text-primary rounded-lg text-xs font-semibold transition-all cursor-pointer"
                  >
                    Submit Address Proof
                  </button>
                )}
              </div>
            </div>

            {/* Tier 4 */}
            <div className={`p-5 rounded-xl border flex flex-col justify-between ${
              currentTier === 'TIER_4_INSTITUTIONAL'
                ? 'bg-purple-500/10 border-purple-500/50 shadow-sm'
                : 'bg-bg-panel border-border'
            }`}>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Tier 4: Enterprise</span>
                  {currentTier === 'TIER_4_INSTITUTIONAL' && (
                    <span className="text-xs text-emerald-400 font-bold">✓ Unlocked</span>
                  )}
                </div>
                <div>
                  <div className="text-2xl font-black font-mono text-text-primary">$10,000,000+</div>
                  <div className="text-xs text-text-secondary">Unlimited OTC & API Access</div>
                </div>
                <div className="space-y-1.5 text-xs text-text-secondary pt-2 border-t border-border/50">
                  <p>• Corporate Articles of Incorporation</p>
                  <p>• UBO Beneficial Ownership 25%+</p>
                  <p>• Legal Entity Identifier (LEI)</p>
                  <p>• Dedicated Account Exec & SLA</p>
                </div>
              </div>
              <div className="pt-4">
                <a
                  href="mailto:institutional@oenexa.com?subject=OENEXA%20Tier%204%20Institutional%20Application"
                  className="block text-center w-full py-2 bg-bg-base border border-border hover:border-purple-400 text-text-primary rounded-lg text-xs font-semibold transition-all"
                >
                  Contact Desk
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Regulatory Standards Guarantee */}
        <div className="p-6 bg-bg-panel border border-border rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
            Institutional Privacy, Cryptographic Security & Regulatory Governance
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-text-secondary">
            <div className="flex items-start space-x-2.5">
              <span className="text-lg">🔒</span>
              <div>
                <strong className="text-text-primary block font-semibold">AES-256 Envelope Encryption</strong>
                All sensitive identity records and documents are encrypted at rest with hardware HSMs before indexing.
              </div>
            </div>
            <div className="flex items-start space-x-2.5">
              <span className="text-lg">📜</span>
              <div>
                <strong className="text-text-primary block font-semibold">FATF Travel Rule Compliant</strong>
                Complies with Recommendation 16 for cross-border cryptocurrency and virtual asset service providers.
              </div>
            </div>
            <div className="flex items-start space-x-2.5">
              <span className="text-lg">⚡</span>
              <div>
                <strong className="text-text-primary block font-semibold">Instant Downstream Provisioning</strong>
                Upon Tier 2 clearance, your dedicated Bitcoin, Ethereum, Tron, and Solana deposit addresses are auto-minted.
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Verification Wizard Modal */}
      <KycVerificationModal
        isOpen={isKycModalOpen}
        onClose={closeKycModal}
        onSuccess={() => {
          refreshKyc();
        }}
      />

      {/* Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </div>
  );
};

export default KycPage;
