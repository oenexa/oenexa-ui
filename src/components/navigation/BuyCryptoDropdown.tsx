import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface FiatOption {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

const FIAT_CURRENCIES: FiatOption[] = [
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: '🇨🇭' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'AU$', flag: '🇦🇺' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
];

interface BuyCryptoDropdownProps {
  onClose: () => void;
}

export const BuyCryptoDropdown: React.FC<BuyCryptoDropdownProps> = ({ onClose }) => {
  const [search, setSearch] = useState('');
  const [selectedFiat, setSelectedFiat] = useState<FiatOption>(FIAT_CURRENCIES[0]);

  const filteredFiats = FIAT_CURRENCIES.filter(
    (f) =>
      f.code.toLowerCase().includes(search.toLowerCase()) ||
      f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      role="menu"
      className="absolute left-0 top-full mt-2 w-[580px] bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-2xl p-4 z-50 grid grid-cols-12 gap-4 text-xs animate-fadeIn select-none"
    >
      {/* Left Column: Fiat Selector */}
      <div className="col-span-5 border-r border-[#1F242D] pr-4 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
            Pay With
          </span>
          <span className="text-[11px] font-mono text-[#00F0FF] font-bold">
            {selectedFiat.code} ({selectedFiat.symbol})
          </span>
        </div>

        <div className="relative mb-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fiat..."
            className="w-full bg-[#141820] border border-[#1F242D] rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF]"
          />
        </div>

        <div className="flex-1 max-h-48 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
          {filteredFiats.map((fiat) => {
            const isSelected = fiat.code === selectedFiat.code;
            return (
              <button
                key={fiat.code}
                type="button"
                onClick={() => setSelectedFiat(fiat)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${
                  isSelected
                    ? 'bg-[#1F242D] text-white font-bold'
                    : 'text-[#848E9C] hover:bg-[#141820] hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-sm">{fiat.flag}</span>
                  <span className="font-mono text-white">{fiat.code}</span>
                </div>
                <span className="text-[10px] text-[#848E9C]">{fiat.symbol}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Payment & Deposit Rails */}
      <div className="col-span-7 flex flex-col justify-between space-y-2">
        <div className="space-y-1">
          <Link
            to={`/buy?rail=CARD&currency=${selectedFiat.code}`}
            onClick={onClose}
            className="flex items-start space-x-3 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm group-hover:border-[#00F0FF]/50">
              💳
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1.5">
                <span>Buy & Sell Instant</span>
                <span className="px-1.5 py-0.2 bg-[#00F0FF]/10 text-[#00F0FF] text-[9px] rounded font-mono">
                  Card / Apple Pay
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Buy BTC, ETH & ONXC with {selectedFiat.code} in 30 seconds
              </p>
            </div>
          </Link>

          <Link
            to="/buy?rail=SEPA_INSTANT&currency=EUR"
            onClick={onClose}
            className="flex items-start space-x-3 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm group-hover:border-[#0ECB81]/50">
              🏛️
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-[#0ECB81] transition-colors flex items-center space-x-1.5">
                <span>Bank Deposit</span>
                <span className="px-1.5 py-0.2 bg-[#0ECB81]/15 text-[#0ECB81] text-[9px] rounded font-mono font-bold">
                  SEPA 0.15% · EPC QR
                </span>
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Instant SEPA EUR on-ramp with EPC069-12 QR directly to ONXC Layer-1
              </p>
            </div>
          </Link>

          <Link
            to="/pay"
            onClick={onClose}
            className="flex items-start space-x-3 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm group-hover:border-white/50">
              🤝
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-white transition-colors">
                Tri-Rail Merchant Pay
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Accept ONXC L1 (0.10%), SEPA Instant &amp; Card with on-chain finality verification
              </p>
            </div>
          </Link>

          <Link
            to="/portfolio"
            onClick={onClose}
            className="flex items-start space-x-3 p-2 rounded-xl hover:bg-[#141820] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#11141A] border border-[#1F242D] flex items-center justify-center text-sm group-hover:border-[#00F0FF]/50">
              🔄
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                Recurring DCA
              </div>
              <p className="text-[11px] text-[#848E9C]">
                Automate dollar-cost averaging into crypto assets weekly or monthly
              </p>
            </div>
          </Link>
        </div>

        <div className="pt-2 border-t border-[#1F242D] flex items-center justify-between text-[11px] text-[#848E9C]">
          <span>Security Guaranteed</span>
          <span className="text-[#0ECB81] font-mono">100% Reserve Backed</span>
        </div>
      </div>
    </div>
  );
};
