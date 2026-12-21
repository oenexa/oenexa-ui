import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CheckCircle2, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { oenexaNodeService } from '../../services/oenexaNodeService';
import { getActiveQuantumWallet, subscribeQuantumWallet } from '../../services/quantumWalletEngine';
import {
  formatBpsPercent,
  formatPaymentError,
  paymentService,
  type FriendlyErrorDetails,
} from '../../services/paymentService';
import type {
  EffectiveFeeSchedule,
  OnRampOrder,
  OnRampQuote,
  OnRampRail,
  OnRampReconciliationReport,
  PayHealthStatus,
  SupportedFiatCurrency,
} from '../../services/paymentTypes';
import { BuyOnxcGuideCard, OnRampQuoteBox, OnRampRailSelector } from './BuyOnxcGuideCard';
import { OnRampOrderTracker } from './OnRampOrderTracker';
import { FriendlyErrorBanner } from './PaymentUiPrimitives';

interface BuyOnxcPanelProps {
  initialRail?: OnRampRail;
  initialCurrency?: string;
  initialOrder?: OnRampOrder | null;
  feeSchedule?: EffectiveFeeSchedule | null;
  currencies?: SupportedFiatCurrency[];
  payHealth?: PayHealthStatus | null;
  reconciliation?: OnRampReconciliationReport | null;
}

const PRESET_AMOUNTS = ['50.00', '100.00', '250.00', '500.00', '1000.00'];
const FALLBACK_CARD_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
const HEX_ADDR_RE = /^0x(?:[0-9a-fA-F]{40}|[0-9a-fA-F]{64})$/;

export const BuyOnxcPanel: React.FC<BuyOnxcPanelProps> = ({
  initialRail = 'SEPA_INSTANT',
  initialCurrency = 'EUR',
  initialOrder = null,
  feeSchedule = null,
  currencies = [],
  payHealth = null,
  reconciliation = null,
}) => {
  const { username, userEmail } = useAuth();
  const defaultUserId = (username || userEmail?.split('@')[0] || 'usr_oenexa_buyer')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 48);

  const [rail, setRail] = useState<OnRampRail>(initialRail);
  const [fiatCurrency, setFiatCurrency] = useState<string>(
    initialRail === 'SEPA_INSTANT' ? 'EUR' : initialCurrency.toUpperCase()
  );
  const [fiatAmount, setFiatAmount] = useState<string>('100.00');
  const [userId, setUserId] = useState<string>(defaultUserId.length >= 3 ? defaultUserId : 'usr_oenexa_buyer');
  const [pqWalletAddress, setPqWalletAddress] = useState<string | null>(
    () => getActiveQuantumWallet()?.address ?? null
  );
  const [destinationAddress, setDestinationAddress] = useState<string>(
    () => getActiveQuantumWallet()?.address || '0x' + 'ab'.repeat(32)
  );
  const [nodeBalance, setNodeBalance] = useState<string | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  useEffect(() => subscribeQuantumWallet(() => setPqWalletAddress(getActiveQuantumWallet()?.address ?? null)), []);

  const [quote, setQuote] = useState<OnRampQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<FriendlyErrorDetails | null>(null);
  const [activeOrder, setActiveOrder] = useState<OnRampOrder | null>(initialOrder);

  const cardCurrencies = useMemo(() => {
    const apiCard = currencies.filter((c) => Array.isArray(c.paymentRails) && c.paymentRails.includes('CARDS'));
    if (apiCard.length > 0) return apiCard;
    return FALLBACK_CARD_CURRENCIES.map((code) => ({
      code,
      numeric: '',
      name: code,
      symbol: code === 'EUR' ? '€' : code === 'USD' ? '$' : code === 'GBP' ? '£' : code,
      decimals: 2,
      countryAlpha2: '',
      paymentRails: ['CARDS'],
    }));
  }, [currencies]);

  const activeCurrencyRecord = useMemo(
    () => currencies.find((c) => c.code === fiatCurrency),
    [currencies, fiatCurrency]
  );

  const isAddrValid = HEX_ADDR_RE.test(destinationAddress.trim());
  const sepaFeeLabel = feeSchedule ? formatBpsPercent(feeSchedule.sepaFeeBps) : '0.15%';
  const cardFeeLabel = feeSchedule ? formatBpsPercent(feeSchedule.cardFeeBps) : '2.50%';
  const stripeReady = payHealth?.stripeConfigured ?? reconciliation?.stripeConfigured ?? true;

  useEffect(() => {
    if (initialOrder) setActiveOrder(initialOrder);
  }, [initialOrder]);

  const fetchQuote = useCallback(async (r: OnRampRail, amt: string, ccy: string) => {
    if (!amt.trim() || Number(amt) <= 0 || Number.isNaN(Number(amt))) {
      setQuote(null);
      return;
    }
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const q = await paymentService.getOnRampQuote({ rail: r, fiatAmount: amt.trim(), fiatCurrency: ccy });
      setQuote(q);
    } catch (err) {
      setQuote(null);
      setQuoteError(err instanceof Error ? err.message : 'Unable to fetch quote');
    } finally {
      setQuoteLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchQuote(rail, fiatAmount, fiatCurrency);
    }, 150);
    return () => clearTimeout(timer);
  }, [rail, fiatAmount, fiatCurrency, fetchQuote]);

  const handleSelectRail = (nextRail: OnRampRail) => {
    setRail(nextRail);
    if (nextRail === 'SEPA_INSTANT') setFiatCurrency('EUR');
    setSubmitError(null);
  };

  const handleCheckOnChainBalance = async () => {
    if (!isAddrValid) {
      setSubmitError({
        title: 'Invalid ONXC wallet address',
        message: 'Enter a valid 0x-prefixed 20-byte (40 hex) or 32-byte (64 hex) ONXC address first.',
      });
      return;
    }
    setBalanceLoading(true);
    setNodeBalance(null);
    try {
      const bal = await oenexaNodeService.getBalance(destinationAddress.trim());
      setNodeBalance(`${bal.balanceOnxc.toFixed(4)} ONXC`);
    } catch {
      setNodeBalance('Node offline');
    } finally {
      setBalanceLoading(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!isAddrValid) {
      setSubmitError({
        title: 'Invalid ONXC wallet address',
        message: 'Destination ONXC address must be a valid 0x-prefixed 20-byte or 32-byte hex address.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = `ui_onramp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const created = await paymentService.createOnRampOrder({
        userId: userId.trim(),
        rail,
        fiatAmount: fiatAmount.trim(),
        fiatCurrency,
        destinationAddress: destinationAddress.trim(),
        idempotencyKey,
      });
      setActiveOrder(created);
    } catch (err) {
      setSubmitError(formatPaymentError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={(e) => void handleSubmitOrder(e)}
        className="lg:col-span-6 rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 space-y-5 shadow-xl shadow-black/30"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight">Buy Native ONXC</h2>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Instant fiat-to-Layer-1 settlement directly to your self-custody ONXC wallet.
            </p>
          </div>
          {feeSchedule?.overrideActive && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-[#0ECB81] text-[10px] font-bold shrink-0">
              <Sparkles className="w-3 h-3" />
              Promo Active
            </span>
          )}
        </div>

        <OnRampRailSelector
          rail={rail}
          sepaFeeLabel={sepaFeeLabel}
          cardFeeLabel={cardFeeLabel}
          stripeReady={stripeReady}
          onSelect={handleSelectRail}
        />

        <div className="space-y-2">
          <div className="rounded-xl bg-[#090C11] border border-[#1F2633] p-4 space-y-3 focus-within:border-[#00F0FF]/60 transition-colors">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="onramp-amount" className="font-semibold text-[#848E9C]">You Pay</label>
              {activeCurrencyRecord && (
                <span className="text-[11px] text-[#848E9C]">{activeCurrencyRecord.name}</span>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <input
                id="onramp-amount"
                type="text"
                inputMode="decimal"
                value={fiatAmount}
                onChange={(e) => setFiatAmount(e.target.value)}
                placeholder="100.00"
                className="flex-1 min-w-0 bg-transparent text-2xl font-mono font-extrabold text-white focus:outline-none"
              />
              <select
                aria-label="Fiat Currency"
                value={fiatCurrency}
                disabled={rail === 'SEPA_INSTANT'}
                onChange={(e) => setFiatCurrency(e.target.value)}
                className="bg-[#141923] border border-[#252C3A] rounded-xl px-3 py-2 text-xs font-mono font-bold text-white disabled:opacity-80 cursor-pointer"
              >
                {rail === 'SEPA_INSTANT' ? (
                  <option value="EUR">EUR (€)</option>
                ) : (
                  cardCurrencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setFiatAmount(preset)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono transition-colors cursor-pointer ${
                    fiatAmount === preset
                      ? 'bg-[#00F0FF]/15 border-[#00F0FF]/50 text-[#00F0FF] font-bold'
                      : 'bg-[#141923] border-[#1F2633] text-[#848E9C] hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center -my-3 relative z-10">
            <div className="w-7 h-7 rounded-full bg-[#141923] border border-[#252C3A] flex items-center justify-center text-[#00F0FF]">
              <ArrowDown className="w-3.5 h-3.5" />
            </div>
          </div>

          <OnRampQuoteBox quote={quote} loading={quoteLoading} error={quoteError} />
        </div>

        <div className="space-y-3 pt-1">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="onramp-dest-address" className="text-xs font-semibold text-[#9AA4B2] inline-flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#00F0FF]" />
                Destination ONXC Wallet Address
              </label>
              <div className="flex items-center gap-2.5">
                {pqWalletAddress ? (
                  <button
                    type="button"
                    onClick={() => { setDestinationAddress(pqWalletAddress); setNodeBalance(null); }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0ECB81] hover:underline cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3" /> Use PQ Wallet
                  </button>
                ) : (
                  <Link to="/wallet" className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0ECB81] hover:underline">
                    <ShieldCheck className="w-3 h-3" /> Create PQ Wallet
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void handleCheckOnChainBalance()}
                  disabled={balanceLoading}
                  className="text-[11px] font-semibold text-[#00F0FF] hover:underline cursor-pointer"
                >
                  {balanceLoading ? 'Checking L1...' : 'Verify L1 Balance'}
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                id="onramp-dest-address"
                type="text"
                value={destinationAddress}
                onChange={(e) => setDestinationAddress(e.target.value)}
                placeholder="0x... (20-byte or 32-byte ONXC address)"
                className={`w-full bg-[#141923] border rounded-xl px-3.5 py-2.5 pr-9 text-xs font-mono text-white focus:outline-none ${
                  isAddrValid ? 'border-[#1F2633] focus:border-[#00F0FF]' : 'border-amber-500/50 focus:border-amber-400'
                }`}
              />
              {isAddrValid && (
                <CheckCircle2 className="w-4 h-4 text-[#0ECB81] absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>
            {nodeBalance && (
              <div data-testid="dest-l1-balance" className="text-[11px] font-mono text-[#0ECB81] mt-1.5">
                Live oenexa-node balance: {nodeBalance}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="onramp-user-id" className="block text-xs font-semibold text-[#9AA4B2] mb-1.5">
              Account / KYC Buyer ID
            </label>
            <input
              id="onramp-user-id"
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
        </div>

        <FriendlyErrorBanner error={submitError} onDismiss={() => setSubmitError(null)} />

        <button
          type="submit"
          disabled={submitting || !quote || !isAddrValid}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-black font-extrabold text-sm hover:brightness-110 disabled:opacity-45 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
        >
          {submitting
            ? 'Creating On-Ramp Order...'
            : rail === 'SEPA_INSTANT'
              ? 'Generate SEPA Instant QR & Reference'
              : 'Create Card Checkout Order'}
        </button>
      </form>

      <div className="lg:col-span-6">
        {activeOrder ? (
          <OnRampOrderTracker order={activeOrder} onOrderUpdated={setActiveOrder} />
        ) : (
          <BuyOnxcGuideCard
            sepaFeeLabel={sepaFeeLabel}
            cardFeeLabel={cardFeeLabel}
            reconciliation={reconciliation}
          />
        )}
      </div>
    </div>
  );
};
