import React from 'react';
import { Building2, CreditCard, ShieldCheck, Zap } from 'lucide-react';
import { formatBpsPercent, formatMinorCurrency, formatNanoOnxc, shortenHex } from '../../services/paymentService';
import type { OnRampQuote, OnRampRail, OnRampReconciliationReport } from '../../services/paymentTypes';

export const OnRampRailSelector: React.FC<{
  rail: OnRampRail;
  sepaFeeLabel: string;
  cardFeeLabel: string;
  stripeReady: boolean;
  onSelect: (next: OnRampRail) => void;
}> = ({ rail, sepaFeeLabel, cardFeeLabel, stripeReady, onSelect }) => (
  <div className="grid grid-cols-2 gap-3">
    <button
      type="button"
      onClick={() => onSelect('SEPA_INSTANT')}
      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
        rail === 'SEPA_INSTANT'
          ? 'bg-[#0ECB81]/10 border-[#0ECB81] text-white'
          : 'bg-[#090C11] border-[#1F2633] text-[#848E9C] hover:border-[#2F394C] hover:text-white'
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 font-bold text-xs">
          <Building2 className="w-3.5 h-3.5 text-[#0ECB81]" />
          SEPA Instant
        </span>
        <span className="px-1.5 py-0.5 rounded-md bg-[#0ECB81]/20 text-[#0ECB81] text-[10px] font-mono font-bold">
          {sepaFeeLabel}
        </span>
      </div>
      <div className="text-[11px] text-[#848E9C] mt-1.5">EUR · Bank QR · ~10s</div>
    </button>

    <button
      type="button"
      onClick={() => onSelect('CARD')}
      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
        rail === 'CARD'
          ? 'bg-[#00F0FF]/10 border-[#00F0FF] text-white'
          : 'bg-[#090C11] border-[#1F2633] text-[#848E9C] hover:border-[#2F394C] hover:text-white'
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 font-bold text-xs">
          <CreditCard className="w-3.5 h-3.5 text-[#00F0FF]" />
          Card / Stripe
        </span>
        <span className="px-1.5 py-0.5 rounded-md bg-[#00F0FF]/15 text-[#00F0FF] text-[10px] font-mono font-bold">
          {cardFeeLabel}
        </span>
      </div>
      <div className="text-[11px] text-[#848E9C] mt-1.5 flex items-center justify-between">
        <span>Visa · Mastercard · 3DS</span>
        {!stripeReady && <span className="text-[10px] text-amber-400">Preview</span>}
      </div>
    </button>
  </div>
);

export const OnRampQuoteBox: React.FC<{
  quote: OnRampQuote | null;
  loading: boolean;
  error: string | null;
}> = ({ quote, loading, error }) => (
  <div
    data-testid="onramp-quote-box"
    className="rounded-xl bg-[#090C11] border border-[#1F2633] p-4 space-y-2.5 text-xs"
  >
    {loading ? (
      <div className="text-[#848E9C] font-mono">Calculating live settlement quote...</div>
    ) : error ? (
      <div className="text-[#F6465D]">{error}</div>
    ) : quote ? (
      <>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[#848E9C] font-semibold">You Receive (Exact L1)</span>
          <span className="text-[#00F0FF] font-mono font-extrabold text-xl">
            {quote.onxcDisplayAmount} ONXC
          </span>
        </div>
        <div className="pt-2 border-t border-[#1F2633] space-y-1.5 font-mono text-[11px]">
          <div className="flex justify-between">
            <span className="text-[#848E9C]">Processing Fee ({formatBpsPercent(quote.feeBps)})</span>
            <span className="text-white">
              {quote.promoApplied ? (
                <span className="text-[#0ECB81] font-bold">€0.00 (PROMO 0%)</span>
              ) : (
                formatMinorCurrency(quote.fiatFeeMinor, quote.fiatCurrency)
              )}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#848E9C]">Net Converted</span>
            <span className="text-white">
              {formatMinorCurrency(quote.fiatNetMinor, quote.fiatCurrency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#848E9C]">Indicative Rate</span>
            <span className="text-slate-300">
              1 ONXC = {formatMinorCurrency(quote.priceMinorPerOnxc, quote.fiatCurrency)}
            </span>
          </div>
        </div>
        {quote.overrideActive && quote.overrideReason && (
          <div className="text-[11px] text-[#0ECB81] pt-2 border-t border-[#1F2633] font-medium">
            Active Fee Campaign: {quote.overrideReason}
          </div>
        )}
      </>
    ) : (
      <div className="text-[#848E9C]">Enter an amount above to preview your live ONXC quote.</div>
    )}
  </div>
);

export const BuyOnxcGuideCard: React.FC<{
  sepaFeeLabel: string;
  cardFeeLabel: string;
  reconciliation: OnRampReconciliationReport | null;
}> = ({ sepaFeeLabel, cardFeeLabel, reconciliation }) => (
  <div className="space-y-4">
    <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-6 space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
        <h3 className="text-sm font-bold text-white">Simple 3-Step Direct Settlement</h3>
      </div>
      <div className="space-y-3 text-xs">
        {[
          {
            step: '1',
            title: 'Choose Rail & Preview Exact Rate',
            desc: `Pick SEPA Instant (${sepaFeeLabel}) or Card (${cardFeeLabel}) and see your exact ONXC amount before confirming.`,
          },
          {
            step: '2',
            title: 'Pay via Bank QR or 3DS Card',
            desc: 'Scan the EPC069-12 QR code in your banking app or finish Stripe 3DS verification.',
          },
          {
            step: '3',
            title: 'Receive Finalized L1 ONXC',
            desc: 'Verified fiat settlement posts double-entry journals and delivers ML-DSA-65 signed ONXC straight to your wallet.',
          },
        ].map((item) => (
          <div key={item.step} className="flex gap-3 p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
            <div className="w-6 h-6 rounded-lg bg-[#00F0FF]/15 text-[#00F0FF] font-mono font-bold flex items-center justify-center shrink-0">
              {item.step}
            </div>
            <div>
              <div className="text-white font-semibold">{item.title}</div>
              <p className="text-[#848E9C] mt-0.5 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {reconciliation && (
      <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <Zap className="w-4 h-4 text-[#00F0FF]" />
            Live Layer-1 Treasury Liquidity
          </span>
          <span className="text-[10px] font-mono text-[#0ECB81] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
            {reconciliation.database.toUpperCase()} LEDGER
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 font-mono">
          <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
            <div className="text-[10px] text-[#848E9C] uppercase">On-Chain Reserve</div>
            <div className="text-[#00F0FF] font-extrabold text-sm mt-1">
              {reconciliation.onChainTreasury.balanceNanoOnxc !== null
                ? `${formatNanoOnxc(reconciliation.onChainTreasury.balanceNanoOnxc, 2)} ONXC`
                : 'Checking...'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
            <div className="text-[10px] text-[#848E9C] uppercase">Treasury Address</div>
            <div className="text-slate-300 text-xs mt-1 truncate" title={reconciliation.onChainTreasury.address}>
              {shortenHex(reconciliation.onChainTreasury.address, 8, 6)}
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
