import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeftRight, BarChart3, Home, ShieldCheck, Wallet } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  const tabs = [
    { to: '/', label: 'Home', icon: Home, active: path === '/' },
    {
      to: '/markets',
      label: 'Markets',
      icon: BarChart3,
      active: path.startsWith('/markets') || path.startsWith('/coins'),
    },
    {
      to: '/trade/BTC_USDT',
      label: 'Trade',
      icon: ArrowLeftRight,
      active: path.startsWith('/trade') || path.startsWith('/exchange'),
    },
    {
      to: '/wallet',
      label: 'PQ Wallet',
      icon: ShieldCheck,
      active: path.startsWith('/wallet'),
    },
    {
      to: '/portfolio',
      label: 'Portfolio',
      icon: Wallet,
      active: path.startsWith('/portfolio'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-md border-t border-[#1F242D] px-1 flex items-center justify-around select-none h-[60px] pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map(({ to, label, icon: Icon, active }) => (
        <Link
          key={to}
          to={to}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            active ? 'text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <Icon className="w-4 h-4 mb-0.5" strokeWidth={active ? 2.4 : 1.8} />
          <span className="text-[10px] font-semibold tracking-wide">{label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default BottomNav;
