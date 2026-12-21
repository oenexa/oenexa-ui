import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { OenexaLogo } from '../common/OenexaLogo';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  logout: () => void;
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose,
  isAuthenticated,
  logout,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 xl:hidden bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-y-0 right-0 w-3/4 max-w-xs bg-[#0D1015] border-l border-[#1F242D] p-5 flex flex-col justify-between shadow-2xl overflow-y-auto">
        <div className="space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#1F242D]">
            <div className="flex items-center space-x-2">
              <OenexaLogo variant="icon" size={22} glow={true} />
              <span className="font-extrabold text-sm tracking-wider text-white">OENEXA</span>
            </div>
            <button
              type="button"
              aria-label="Close Navigation Menu"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#141820] text-[#848E9C] hover:text-white flex items-center justify-center text-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-1.5 text-sm font-semibold">
            <Link
              to="/"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
            >
              Home
            </Link>
            <Link
              to="/markets"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
            >
              Markets Screener
            </Link>
            <Link
              to="/trade/BTC_USDT"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
            >
              Spot Terminal
            </Link>
            <Link
              to="/prime"
              onClick={onClose}
              className="px-3 py-2 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#00F0FF] font-bold flex items-center justify-between"
            >
              <span>ONXC Prime</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00F0FF]/20">L1</span>
            </Link>
            <Link
              to="/earn"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
            >
              Earn Vaults
            </Link>
            <Link
              to="/wallet"
              onClick={onClose}
              className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-[#0ECB81] font-bold flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Quantum Wallet</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20">
                ML-DSA-65
              </span>
            </Link>
            <Link
              to="/buy"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-[#0ECB81] hover:text-[#00F0FF] transition-colors"
            >
              Buy ONXC &amp; Pay Gateway
            </Link>
            <Link
              to="/portfolio"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-slate-200 hover:text-[#00F0FF] transition-colors"
            >
              Portfolio & Balances
            </Link>
            <Link
              to="/kyc"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-[#848E9C] hover:text-white transition-colors"
            >
              KYC Hub
            </Link>
            <Link
              to="/security"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-[#848E9C] hover:text-white transition-colors"
            >
              Security Center
            </Link>
            <Link
              to="/docs"
              onClick={onClose}
              className="px-3 py-2 rounded-xl hover:bg-[#141820] text-[#848E9C] hover:text-white transition-colors"
            >
              Developer Docs
            </Link>
          </nav>
        </div>

        {/* Bottom Auth Action */}
        <div className="pt-4 border-t border-[#1F242D]">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                logout();
              }}
              className="w-full py-2.5 rounded-xl bg-red-950/40 border border-red-500/40 text-[#F6465D] font-bold text-xs cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={onClose}
                className="py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] text-center text-xs font-bold text-white hover:bg-[#1A1F2B]"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                onClick={onClose}
                className="py-2.5 rounded-xl bg-[#00F0FF] text-center text-xs font-extrabold text-black hover:bg-cyan-300"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
