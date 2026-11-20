import React from 'react';
import { Link } from 'react-router-dom';

interface InstitutionDropdownProps {
  onClose: () => void;
}

export const InstitutionDropdown: React.FC<InstitutionDropdownProps> = ({ onClose }) => {
  return (
    <div
      role="menu"
      className="absolute left-0 top-full mt-2 w-[460px] bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-2xl p-4 z-50 space-y-2 text-xs animate-fadeIn select-none"
    >
      <div className="flex items-center justify-between pb-2 border-b border-[#1F242D]">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
          Institutional & High-Frequency
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[#00F0FF]/15 text-[#00F0FF] text-[10px] font-mono font-bold">
          Tier 1 Liquidity
        </span>
      </div>

      <div className="space-y-1">
        <Link
          to="/docs"
          onClick={onClose}
          className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-[#141820] transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm text-[#00F0FF] group-hover:border-[#00F0FF]">
            🏛️
          </div>
          <div>
            <div className="font-bold text-white group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1.5">
              <span>OENEXA Prime</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00F0FF]/10 text-[#00F0FF] font-mono">
                Institutional
              </span>
            </div>
            <p className="text-[11px] text-[#848E9C]">
              Bespoke custody, segregated multi-sig wallets, and dedicated relationship managers
            </p>
          </div>
        </Link>

        <Link
          to="/docs"
          onClick={onClose}
          className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-[#141820] transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm text-[#0ECB81] group-hover:border-[#0ECB81]">
            ⚡
          </div>
          <div>
            <div className="font-bold text-white group-hover:text-[#0ECB81] transition-colors flex items-center space-x-1.5">
              <span>Quant & Market Maker Program</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#0ECB81]/15 text-[#0ECB81] font-mono font-bold">
                -0.005% Maker
              </span>
            </div>
            <p className="text-[11px] text-[#848E9C]">
              Zero-latency co-location (Equinix LD4/NY4), negative maker fees, and private 10G cross-connects
            </p>
          </div>
        </Link>

        <Link
          to="/docs"
          onClick={onClose}
          className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-[#141820] transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm text-amber-400 group-hover:border-amber-400">
            💼
          </div>
          <div>
            <div className="font-bold text-white group-hover:text-amber-400 transition-colors">
              Broker Solutions & White-Label
            </div>
            <p className="text-[11px] text-[#848E9C]">
              Omnibus clearing, shared liquidity pools, and turn-key exchange infrastructure
            </p>
          </div>
        </Link>

        <Link
          to="/docs"
          onClick={onClose}
          className="flex items-start space-x-3 p-2.5 rounded-xl hover:bg-[#141820] transition-colors group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm text-indigo-400 group-hover:border-indigo-400">
            🔌
          </div>
          <div>
            <div className="font-bold text-white group-hover:text-indigo-400 transition-colors">
              REST, WebSocket & FIX 4.4 APIs
            </div>
            <p className="text-[11px] text-[#848E9C]">
              Ultra-high throughput streaming feeds with 200,000 orders/sec burst limits
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
};
