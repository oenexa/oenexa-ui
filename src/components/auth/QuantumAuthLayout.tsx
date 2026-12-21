import React from 'react';
import { Link } from 'react-router-dom';
import { OenexaLogo } from '../common/OenexaLogo';
import { PQSecuredBadge } from '../navigation/PQSecuredBadge';

interface QuantumAuthLayoutProps {
  rightHeader: React.ReactNode;
  footerText: string;
  children: React.ReactNode;
}

export const QuantumAuthLayout: React.FC<QuantumAuthLayoutProps> = ({
  rightHeader,
  footerText,
  children,
}) => (
  <div className="min-h-screen bg-[#05070A] text-white flex flex-col justify-between selection:bg-[#00F0FF] selection:text-black">
    <header className="h-16 px-5 sm:px-8 flex items-center justify-between z-20 border-b border-[#1F2633]/70 bg-[#05070A]/90 backdrop-blur-md">
      <Link to="/" className="flex items-center space-x-2.5 group">
        <OenexaLogo variant="icon" size={28} glow={true} />
        <span className="font-black text-lg tracking-wider text-white group-hover:text-[#00F0FF] transition-colors">
          OENEXA
        </span>
        <PQSecuredBadge className="ml-2 hidden sm:inline-flex" />
      </Link>
      <div className="flex items-center space-x-4 text-xs font-semibold text-[#848E9C]">{rightHeader}</div>
    </header>

    <main className="flex-1 flex items-center justify-center p-4 sm:p-6 py-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">{children}</div>
    </main>

    <footer className="py-4 text-center text-[11px] text-[#848E9C] border-t border-[#1F2633]/60">
      {footerText}
    </footer>
  </div>
);
