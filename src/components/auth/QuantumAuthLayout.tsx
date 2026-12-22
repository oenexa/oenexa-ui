import React from 'react';
import { Link } from 'react-router-dom';
import { OenexaLogo } from '../common/OenexaLogo';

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
  <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#05070A] text-white selection:bg-[#00F0FF] selection:text-black">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-16 -z-0 mx-auto h-[34rem] max-w-6xl bg-[radial-gradient(ellipse_at_top,rgba(0,240,255,0.09),transparent_58%)]" />
    <a
      href="#auth-main"
      className="sr-only z-50 rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to account form
    </a>
    <header className="relative z-10 flex h-16 items-center justify-between border-b border-[#1F2633]/70 bg-[#05070A]/90 px-5 backdrop-blur-md sm:px-8">
      <Link to="/" className="flex items-center space-x-2.5 group">
        <OenexaLogo variant="icon" size={28} glow={true} />
        <span className="font-black text-lg tracking-wider text-white group-hover:text-[#00F0FF] transition-colors">
          OENEXA
        </span>
      </Link>
      <nav aria-label="Main navigation" className="flex items-center gap-3 text-xs font-semibold text-[#848E9C] sm:gap-4">
        {rightHeader}
      </nav>
    </header>

    <main id="auth-main" className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid w-full max-w-6xl grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">{children}</div>
    </main>

    <footer className="relative z-10 border-t border-[#1F2633]/60 px-4 py-4 text-center text-[11px] text-[#848E9C]">
      {footerText}
    </footer>
  </div>
);
