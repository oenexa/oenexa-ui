import React from 'react';
import { Link } from 'react-router-dom';

export const InstitutionMegaDropdown: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const items = [
    {
      title: 'Institutional Prime',
      desc: 'Cold-storage custody, multi-venue prime brokerage, and atomic OTC settlement.',
      badge: 'Tier-1',
      badgeColor: 'text-[#00F0FF] bg-[#00F0FF]/10',
      to: '/admin',
    },
    {
      title: 'OENEXA Quant & Asset Management',
      desc: 'Automated quantitative strategy execution, delta-neutral yield, and fund routing.',
      badge: 'Algo Prime',
      badgeColor: 'text-purple-300 bg-purple-500/15',
      to: '/markets',
    },
    {
      title: 'OENEXA Pro Execution Suite',
      desc: 'Tailored VIP fee schedules, dedicated sub-account management, and multi-signature roles.',
      badge: 'VIP Tiers',
      badgeColor: 'text-amber-400 bg-amber-500/15',
      to: '/trade',
    },
    {
      title: 'Liquidity Incentive Program',
      desc: 'Negative maker fees, liquidity rebate incentives, and high-frequency market maker tiers.',
      badge: '-0.005% Maker',
      badgeColor: 'text-emerald-400 bg-emerald-500/15',
      to: '/markets',
    },
    {
      title: 'Broker Program & FIX APIs',
      desc: 'Sub-millisecond direct market access via binary FIX 4.4, WebSocket feeds, and REST gateways.',
      badge: '12ms DMA',
      badgeColor: 'text-cyan-400 bg-cyan-500/15',
      to: '/docs',
    },
  ];

  return (
    <div
      onMouseLeave={onClose}
      className="absolute top-full left-0 mt-0 w-96 bg-[#11141A] border border-[#1F242D] rounded-2xl shadow-2xl p-4 space-y-2 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-top-1 duration-150"
    >
      <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C] px-2 pt-1 pb-1 flex items-center justify-between border-b border-[#1F242D]">
        <span>Institutional Suite</span>
        <span className="text-[10px] text-[#00F0FF] font-mono">SOC2 & ISO 27001</span>
      </div>

      <div className="space-y-1">
        {items.map((it) => (
          <Link
            key={it.title}
            to={it.to}
            onClick={onClose}
            className="group block p-2.5 rounded-xl hover:bg-[#161A22] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-white group-hover:text-[#00F0FF] transition-colors">
                {it.title}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${it.badgeColor}`}>
                {it.badge}
              </span>
            </div>
            <p className="text-xs text-[#848E9C] mt-1 leading-relaxed">
              {it.desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default InstitutionMegaDropdown;
