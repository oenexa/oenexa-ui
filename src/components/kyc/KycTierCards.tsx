import React from 'react';
import type { KycTier } from '../../services/kycService';

interface KycTierCardsProps {
  currentTier: KycTier;
  isTier2OrAbove: boolean;
  onOpenModal: () => void;
}

export const KycTierCards: React.FC<KycTierCardsProps> = ({
  currentTier,
  isTier2OrAbove,
  onOpenModal,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Tier 1 */}
      <div className="p-5 rounded-2xl border flex flex-col justify-between bg-[#0D1015] border-[#1F242D]">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Tier 1: Basic</span>
            {currentTier !== 'TIER_0_UNVERIFIED' && (
              <span className="text-xs text-[#0ECB81] font-bold">✓ Unlocked</span>
            )}
          </div>
          <div>
            <div className="text-2xl font-black font-mono text-white">$2,000</div>
            <div className="text-xs text-[#848E9C]">Daily Limit ($10k / mo)</div>
          </div>
          <div className="space-y-1.5 text-xs text-[#848E9C] pt-2 border-t border-[#1F242D]">
            <p>• Full Legal Name & DOB</p>
            <p>• Residential Address</p>
            <p>• Tax ID / National Number</p>
            <p>• Age 18+ validation</p>
          </div>
        </div>
        <div className="pt-4">
          {currentTier === 'TIER_0_UNVERIFIED' && (
            <button
              onClick={onOpenModal}
              className="w-full py-2 bg-[#141820] border border-[#1F242D] hover:border-cyan-400 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              Complete Tier 1
            </button>
          )}
        </div>
      </div>

      {/* Tier 2 */}
      <div className="p-5 rounded-2xl border relative flex flex-col justify-between bg-[#0D1015] border-[#00F0FF]/40 shadow-lg ring-1 ring-[#00F0FF]/20">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#00F0FF] text-black text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shadow-sm">
          Recommended
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0ECB81]">Tier 2: Verified</span>
            {isTier2OrAbove && (
              <span className="text-xs text-[#0ECB81] font-bold">✓ Unlocked</span>
            )}
          </div>
          <div>
            <div className="text-2xl font-black font-mono text-white">$50,000</div>
            <div className="text-xs text-[#848E9C]">Daily Limit ($500k / mo)</div>
          </div>
          <div className="space-y-1.5 text-xs text-[#848E9C] pt-2 border-t border-[#1F242D]">
            <p>• Government Passport / ID / DL</p>
            <p>• 3D Biometric Liveness Scan</p>
            <p>• 1:1 Facial Feature Matching</p>
            <p>• Instant Multi-Coin Deposit Wallets</p>
          </div>
        </div>
        <div className="pt-4">
          {!isTier2OrAbove && (
            <button
              onClick={onOpenModal}
              className="w-full py-2 bg-[#00F0FF] hover:bg-[#00D8E6] text-black rounded-xl text-xs font-extrabold transition-all shadow cursor-pointer"
            >
              Verify Tier 2 Now
            </button>
          )}
        </div>
      </div>

      {/* Tier 3 */}
      <div className="p-5 rounded-2xl border flex flex-col justify-between bg-[#0D1015] border-[#1F242D]">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Tier 3: Enhanced</span>
            {currentTier === 'TIER_3_ENHANCED' || currentTier === 'TIER_4_INSTITUTIONAL' ? (
              <span className="text-xs text-[#0ECB81] font-bold">✓ Unlocked</span>
            ) : null}
          </div>
          <div>
            <div className="text-2xl font-black font-mono text-white">$500,000</div>
            <div className="text-xs text-[#848E9C]">Daily Limit ($5M / mo)</div>
          </div>
          <div className="space-y-1.5 text-xs text-[#848E9C] pt-2 border-t border-[#1F242D]">
            <p>• Proof of Address Document</p>
            <p>• Utility Bill or Bank Statement</p>
            <p>• Issuer within last 90 days</p>
            <p>• Advanced High-Volume Liquidity</p>
          </div>
        </div>
        <div className="pt-4">
          {isTier2OrAbove && currentTier !== 'TIER_3_ENHANCED' && currentTier !== 'TIER_4_INSTITUTIONAL' && (
            <button
              onClick={onOpenModal}
              className="w-full py-2 bg-[#141820] border border-[#1F242D] hover:border-blue-400 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              Submit Address Proof
            </button>
          )}
        </div>
      </div>

      {/* Tier 4 */}
      <div className="p-5 rounded-2xl border flex flex-col justify-between bg-[#0D1015] border-[#1F242D]">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Tier 4: Enterprise</span>
            {currentTier === 'TIER_4_INSTITUTIONAL' && (
              <span className="text-xs text-[#0ECB81] font-bold">✓ Unlocked</span>
            )}
          </div>
          <div>
            <div className="text-2xl font-black font-mono text-white">$10,000,000+</div>
            <div className="text-xs text-[#848E9C]">Unlimited OTC & API Access</div>
          </div>
          <div className="space-y-1.5 text-xs text-[#848E9C] pt-2 border-t border-[#1F242D]">
            <p>• Corporate Articles of Incorporation</p>
            <p>• UBO Beneficial Ownership 25%+</p>
            <p>• Legal Entity Identifier (LEI)</p>
            <p>• Dedicated Account Exec & SLA</p>
          </div>
        </div>
        <div className="pt-4">
          <a
            href="mailto:institutional@oenexa.com?subject=OENEXA%20Tier%204%20Institutional%20Application"
            className="block text-center w-full py-2 bg-[#141820] border border-[#1F242D] hover:border-purple-400 text-white rounded-xl text-xs font-semibold transition-all"
          >
            Contact Desk
          </a>
        </div>
      </div>
    </div>
  );
};
