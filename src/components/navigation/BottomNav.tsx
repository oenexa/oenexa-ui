import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  const isHome = path === '/';
  const isMarkets = path.startsWith('/markets') || path.startsWith('/coins');
  const isTrade = path.startsWith('/trade') || path.startsWith('/exchange');
  const isPortfolio = path.startsWith('/portfolio') || path.startsWith('/wallet');

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-md border-t border-[#1F242D] px-2 flex items-center justify-around select-none h-[60px] pb-[env(safe-area-inset-bottom)]"
    >
      {/* Home Tab */}
      <Link
        to="/"
        className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
          isHome ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
        }`}
      >
        <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={isHome ? 2.2 : 1.8}
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
        <span className="text-[10px] font-semibold tracking-wide">Home</span>
      </Link>

      {/* Markets Tab */}
      <Link
        to="/markets"
        className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
          isMarkets ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
        }`}
      >
        <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={isMarkets ? 2.2 : 1.8}
            d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
          />
        </svg>
        <span className="text-[10px] font-semibold tracking-wide">Markets</span>
      </Link>

      {/* Trade Tab */}
      <Link
        to="/trade/BTC_USDT"
        className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
          isTrade ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
        }`}
      >
        <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={isTrade ? 2.2 : 1.8}
            d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
          />
        </svg>
        <span className="text-[10px] font-semibold tracking-wide">Trade</span>
      </Link>

      {/* Portfolio Tab */}
      <Link
        to="/portfolio"
        className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
          isPortfolio ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
        }`}
      >
        <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={isPortfolio ? 2.2 : 1.8}
            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
          />
        </svg>
        <span className="text-[10px] font-semibold tracking-wide">Portfolio</span>
      </Link>
    </nav>
  );
};

export default BottomNav;
