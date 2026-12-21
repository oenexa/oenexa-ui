import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Search, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { OenexaLogo } from '../common/OenexaLogo';
import { useAuth } from '../../hooks/useAuth';
import type { QuoteCurrency } from '../../services/marketTypes';
import { BuyCryptoDropdown } from './BuyCryptoDropdown';
import { TradeMegaMenu } from './TradeMegaMenu';
import { FuturesMegaMenu } from './FuturesMegaMenu';
import { InstitutionDropdown } from './InstitutionDropdown';
import { EcosystemMegaMenu } from './EcosystemMegaMenu';
import { AppDownloadPopover } from './AppDownloadPopover';
import { MobileNavDrawer } from './MobileNavDrawer';

interface HeaderProps {
  onOpenSearch?: () => void;
  currency?: QuoteCurrency;
  onCurrencyChange?: (c: QuoteCurrency) => void;
}

type ActiveMenu = 'buy' | 'trade' | 'futures' | 'institution' | 'ecosystem' | 'download' | null;

export const GlobalHeader: React.FC<HeaderProps> = ({
  onOpenSearch,
  currency = 'USD',
  onCurrencyChange,
}) => {
  const location = useLocation();
  const { isAuthenticated, userEmail, logout } = useAuth();
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleMenu = (menu: ActiveMenu) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const closeAll = () => {
    setActiveMenu(null);
    setUserMenuOpen(false);
  };

  return (
    <>
      <header
        ref={navRef}
        className="sticky top-0 z-40 h-16 w-full bg-black/95 backdrop-blur-md border-b border-[#1F242D] px-3 sm:px-6 flex items-center justify-between select-none"
      >
        {/* Left Navigation Cluster */}
        <div className="flex items-center space-x-2 lg:space-x-6">
          <Link to="/" onClick={closeAll} className="flex items-center space-x-2 group mr-2">
            <OenexaLogo variant="icon" size={26} glow={true} />
            <span className="font-extrabold text-base tracking-wider text-white group-hover:text-[#00F0FF] transition-colors">
              OENEXA
            </span>
          </Link>

          <nav className="hidden xl:flex items-center space-x-1 text-xs font-semibold text-[#848E9C]">
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('buy')}
                className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition-colors hover:text-white cursor-pointer ${
                  activeMenu === 'buy' ? 'text-[#00F0FF] bg-[#11141A]' : ''
                }`}
              >
                <span>Buy Crypto</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>
              {activeMenu === 'buy' && <BuyCryptoDropdown onClose={closeAll} />}
            </div>

            <Link
              to="/markets"
              onClick={closeAll}
              className={`px-2.5 py-1.5 rounded-lg transition-colors hover:text-white ${
                location.pathname === '/markets' ? 'text-[#00F0FF]' : ''
              }`}
            >
              Markets
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('trade')}
                className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition-colors hover:text-white cursor-pointer ${
                  activeMenu === 'trade' || location.pathname.startsWith('/trade')
                    ? 'text-[#00F0FF] bg-[#11141A]'
                    : ''
                }`}
              >
                <span>Trade</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>
              {activeMenu === 'trade' && <TradeMegaMenu onClose={closeAll} />}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('futures')}
                className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition-colors hover:text-white cursor-pointer ${
                  activeMenu === 'futures' ? 'text-[#00F0FF] bg-[#11141A]' : ''
                }`}
              >
                <span>Futures</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>
              {activeMenu === 'futures' && <FuturesMegaMenu onClose={closeAll} />}
            </div>

            <Link
              to="/earn"
              onClick={closeAll}
              className={`px-2.5 py-1.5 rounded-lg transition-colors hover:text-white ${
                location.pathname === '/earn' ? 'text-[#00F0FF]' : ''
              }`}
            >
              Earn
            </Link>

            <Link
              to="/pay"
              onClick={closeAll}
              className={`px-2.5 py-1.5 rounded-lg transition-colors hover:text-white ${
                location.pathname === '/pay' || location.pathname === '/buy' ? 'text-[#00F0FF]' : ''
              }`}
            >
              Pay
            </Link>

            <Link
              to="/wallet"
              onClick={closeAll}
              className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition-colors hover:text-white ${
                location.pathname === '/wallet'
                  ? 'text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/30'
                  : 'text-emerald-300/90 hover:bg-[#11141A]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
              <span>Wallet</span>
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('institution')}
                className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition-colors hover:text-white cursor-pointer ${
                  activeMenu === 'institution' ? 'text-[#00F0FF] bg-[#11141A]' : ''
                }`}
              >
                <span>Institution</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>
              {activeMenu === 'institution' && <InstitutionDropdown onClose={closeAll} />}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('ecosystem')}
                className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition-colors hover:text-white cursor-pointer ${
                  activeMenu === 'ecosystem' ? 'text-[#00F0FF] bg-[#11141A]' : ''
                }`}
              >
                <span>Ecosystem</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>
              {activeMenu === 'ecosystem' && <EcosystemMegaMenu onClose={closeAll} />}
            </div>

            <Link
              to="/prime"
              onClick={closeAll}
              className="ml-2 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#00F0FF]/20 to-amber-400/20 border border-[#00F0FF]/40 text-[#00F0FF] hover:border-amber-400/60 font-mono font-extrabold text-[11px] flex items-center space-x-1.5 transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
              <span>ONXC PRIME</span>
            </Link>
          </nav>
        </div>

        {/* Right Navigation & Utility Cluster */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {onOpenSearch && (
            <button
              type="button"
              aria-label="Search coin"
              onClick={onOpenSearch}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 text-xs transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#848E9C]" />
              <span className="hidden md:inline">Search...</span>
              <kbd className="hidden lg:inline px-1 py-0.5 rounded bg-[#161A22] border border-[#1F242D] text-[10px] font-mono text-[#848E9C]">
                ⌘K
              </kbd>
            </button>
          )}

          {onCurrencyChange && (
            <div className="flex items-center bg-[#11141A] border border-[#1F242D] rounded-lg p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  currency === 'USD' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('EUR')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  currency === 'EUR' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
                }`}
              >
                EUR
              </button>
            </div>
          )}

          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => toggleMenu('download')}
              className="p-2 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 text-xs transition-colors cursor-pointer"
              title="Download App"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <AppDownloadPopover
              isOpen={activeMenu === 'download'}
              onClose={() => setActiveMenu(null)}
            />
          </div>

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#11141A] border border-[#1F242D] text-xs font-mono text-white hover:border-[#00F0FF] transition-colors cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
                <span className="max-w-[80px] sm:max-w-[120px] truncate">{userEmail || 'Trader'}</span>
                <ChevronDown className="w-3 h-3 text-[#848E9C]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-[#0D1015] border border-[#1F242D] rounded-xl shadow-2xl p-1.5 z-50 text-xs">
                  <Link
                    to="/wallet"
                    onClick={closeAll}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-[#00F0FF] hover:bg-[#141820] font-semibold transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Quantum Wallet</span>
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-[#0ECB81]">
                      PQ
                    </span>
                  </Link>
                  <Link
                    to="/portfolio"
                    onClick={closeAll}
                    className="block px-3 py-2 rounded-lg text-white hover:bg-[#141820] hover:text-[#00F0FF] transition-colors"
                  >
                    Portfolio & Balances
                  </Link>
                  <Link
                    to="/kyc"
                    onClick={closeAll}
                    className="block px-3 py-2 rounded-lg text-white hover:bg-[#141820] hover:text-[#00F0FF] transition-colors"
                  >
                    KYC Verification
                  </Link>
                  <Link
                    to="/security"
                    onClick={closeAll}
                    className="block px-3 py-2 rounded-lg text-white hover:bg-[#141820] hover:text-[#0ECB81] transition-colors"
                  >
                    Security Center
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      closeAll();
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-[#F6465D] hover:bg-[#141820] transition-colors cursor-pointer"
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

          <button
            type="button"
            aria-label="Open Navigation Menu"
            onClick={() => setMobileDrawerOpen(true)}
            className="xl:hidden p-2 rounded-lg bg-[#11141A] border border-[#1F242D] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 text-sm cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      <MobileNavDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        isAuthenticated={isAuthenticated}
        logout={logout}
      />
    </>
  );
};

export default GlobalHeader;
