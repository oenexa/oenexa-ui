import React, { useMemo } from 'react';
import { Building2, Coins, CreditCard } from 'lucide-react';
import type { PaymentRail } from '../../services/paymentTypes';

interface MerchantIntentFormProps {
  merchantId: string;
  rail: PaymentRail;
  currency: string;
  amount: string;
  payoutAddress: string;
  sepaIban: string;
  railCurrencies: Record<PaymentRail, string[]>;
  busy: boolean;
  onMerchantIdChange: (v: string) => void;
  onRailChange: (r: PaymentRail) => void;
  onCurrencyChange: (c: string) => void;
  onAmountChange: (a: string) => void;
  onPayoutAddressChange: (addr: string) => void;
  onSepaIbanChange: (iban: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const MerchantIntentForm: React.FC<MerchantIntentFormProps> = ({
  merchantId,
  rail,
  currency,
  amount,
  payoutAddress,
  sepaIban,
  railCurrencies,
  busy,
  onMerchantIdChange,
  onRailChange,
  onCurrencyChange,
  onAmountChange,
  onPayoutAddressChange,
  onSepaIbanChange,
  onSubmit,
}) => {
  const payoutPreview = useMemo(() => {
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) return null;
    const feeRate = rail === 'ONXC_NATIVE' ? 0.001 : 0.015;
    const fee = parsed * feeRate;
    const net = Math.max(0, parsed - fee);
    return {
      feeLabel: rail === 'ONXC_NATIVE' ? '0.10%' : '1.50%',
      fee: fee.toFixed(4),
      net: net.toFixed(4),
    };
  }, [amount, rail]);

  return (
    <form
      onSubmit={onSubmit}
      className="lg:col-span-5 rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 space-y-4 shadow-xl shadow-black/30"
    >
      <div>
        <h2 className="text-lg font-extrabold text-white tracking-tight">Create Tri-Rail Payment Intent</h2>
        <p className="text-xs text-[#848E9C] mt-0.5">
          Accept ONXC Layer-1 transfers (0.10% fee), SEPA Instant EUR, or global Card payments.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'ONXC_NATIVE', label: 'ONXC L1', sub: '0.10%', icon: <Coins className="w-3.5 h-3.5" /> },
            { id: 'SEPA_INSTANT', label: 'SEPA', sub: '1.50%', icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: 'CARD', label: 'Card', sub: '1.50%', icon: <CreditCard className="w-3.5 h-3.5" /> },
          ] as Array<{ id: PaymentRail; label: string; sub: string; icon: React.ReactNode }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onRailChange(item.id)}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              rail === item.id
                ? 'bg-[#00F0FF]/12 border-[#00F0FF] text-white'
                : 'bg-[#090C11] border-[#1F2633] text-[#848E9C] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-xs">
              {item.icon}
              <span>{item.label}</span>
            </div>
            <div className="text-[10px] font-mono text-[#848E9C] mt-1">Fee {item.sub}</div>
          </button>
        ))}
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label htmlFor="mch-id" className="block text-[#9AA4B2] font-semibold mb-1">Merchant ID</label>
          <input
            id="mch-id"
            type="text"
            value={merchantId}
            onChange={(e) => onMerchantIdChange(e.target.value)}
            className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 font-mono text-white focus:outline-none focus:border-[#00F0FF]"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label htmlFor="mch-amount" className="block text-[#9AA4B2] font-semibold mb-1">Invoice Amount</label>
            <input
              id="mch-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <div>
            <label htmlFor="mch-currency" className="block text-[#9AA4B2] font-semibold mb-1">Currency</label>
            <select
              id="mch-currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-2.5 py-2 font-mono text-white cursor-pointer"
            >
              {railCurrencies[rail].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {rail === 'ONXC_NATIVE' && (
          <div>
            <label htmlFor="mch-payout-addr" className="block text-[#9AA4B2] font-semibold mb-1">
              Merchant ONXC Settlement Address (L1)
            </label>
            <input
              id="mch-payout-addr"
              type="text"
              value={payoutAddress}
              onChange={(e) => onPayoutAddressChange(e.target.value)}
              className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
        )}

        {rail === 'SEPA_INSTANT' && (
          <div>
            <label htmlFor="mch-iban" className="block text-[#9AA4B2] font-semibold mb-1">Merchant SEPA IBAN</label>
            <input
              id="mch-iban"
              type="text"
              value={sepaIban}
              onChange={(e) => onSepaIbanChange(e.target.value)}
              className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
        )}

        {payoutPreview && (
          <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633] font-mono text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-[#848E9C]">Gateway Fee ({payoutPreview.feeLabel})</span>
              <span className="text-slate-300">{payoutPreview.fee} {currency}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#848E9C]">Estimated Merchant Net</span>
              <span className="text-[#0ECB81] font-bold">{payoutPreview.net} {currency}</span>
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={busy}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-black font-extrabold text-xs hover:brightness-110 disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20"
      >
        {busy ? 'Processing...' : 'Create Payment Intent'}
      </button>
    </form>
  );
};
