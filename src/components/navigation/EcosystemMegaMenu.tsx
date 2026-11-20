import React from 'react';
import { Link } from 'react-router-dom';

interface EcosystemMegaMenuProps {
  onClose: () => void;
}

export const EcosystemMegaMenu: React.FC<EcosystemMegaMenuProps> = ({ onClose }) => {
  return (
    <div
      role="menu"
      className="absolute right-0 top-full mt-2 w-[820px] bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-2xl p-5 z-50 grid grid-cols-12 gap-5 text-xs animate-fadeIn select-none"
    >
      {/* Column 1: AI & Tools */}
      <div className="col-span-3 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#00F0FF]">
          AI & Tools
        </div>
        <div className="space-y-2">
          <Link
            to="/markets"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-[#00F0FF]">AI Market Swarms</div>
            <div className="text-[11px] text-[#848E9C]">Real-time sentiment and on-chain flow analysis</div>
          </Link>
          <Link
            to="/portfolio"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-[#00F0FF]">Portfolio Analytics</div>
            <div className="text-[11px] text-[#848E9C]">Historical PnL, risk-adjusted Sharpe, and VaR</div>
          </Link>
          <Link
            to="/trade/BTC_USDT"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-[#00F0FF]">Pro Desktop App</div>
            <div className="text-[11px] text-[#848E9C]">Zero-lag multi-monitor execution workstation</div>
          </Link>
        </div>
      </div>

      {/* Column 2: ONXC Network */}
      <div className="col-span-3 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
          ONXC Network
        </div>
        <div className="space-y-2">
          <Link
            to="/prime"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-amber-400">ONXC Layer-1</div>
            <div className="text-[11px] text-[#848E9C]">High-speed post-quantum native blockchain</div>
          </Link>
          <Link
            to="/earn"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-amber-400">Validator Staking</div>
            <div className="text-[11px] text-[#848E9C]">Stake ONXC to secure block consensus with 14% APR</div>
          </Link>
          <Link
            to="/docs"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-amber-400">Node RPC & Explorer</div>
            <div className="text-[11px] text-[#848E9C]">Live mempool, ledger state, and JSON-RPC APIs</div>
          </Link>
        </div>
      </div>

      {/* Column 3: Security & Reserves */}
      <div className="col-span-3 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#0ECB81]">
          Security & Trust
        </div>
        <div className="space-y-2">
          <Link
            to="/security"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-[#0ECB81]">Security Center</div>
            <div className="text-[11px] text-[#848E9C]">Hardware keys (FIDO2), anti-phishing & 2FA</div>
          </Link>
          <Link
            to="/security"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-[#0ECB81]">Proof of Reserves</div>
            <div className="text-[11px] text-[#848E9C]">1:1 backed client assets verified via Merkle tree</div>
          </Link>
          <Link
            to="/kyc"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-[#0ECB81]">KYC & Limits</div>
            <div className="text-[11px] text-[#848E9C]">Institutional tier verification & high limits</div>
          </Link>
        </div>
      </div>

      {/* Column 4: Programs & Help */}
      <div className="col-span-3 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
          Programs & Help
        </div>
        <div className="space-y-2">
          <Link
            to="/earn"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-white">Earn Vaults</div>
            <div className="text-[11px] text-[#848E9C]">Flexible & locked yields on major crypto assets</div>
          </Link>
          <Link
            to="/docs"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-white">Developer Docs</div>
            <div className="text-[11px] text-[#848E9C]">REST/WS APIs, Python/TypeScript SDKs, and code guides</div>
          </Link>
          <Link
            to="/docs"
            onClick={onClose}
            className="block p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="font-bold text-white group-hover:text-white">24/7 Support</div>
            <div className="text-[11px] text-[#848E9C]">VIP desk, enterprise SLA, and live chat assistance</div>
          </Link>
        </div>
      </div>
    </div>
  );
};
