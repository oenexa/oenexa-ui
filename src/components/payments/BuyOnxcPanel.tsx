import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { oenexaNodeService } from '../../services/oenexaNodeService';
import { formatMinorCurrency, paymentService } from '../../services/paymentService';
import type { OnRampOrder, OnRampQuote, OnRampRail } from '../../services/paymentTypes';
import { OnRampOrderTracker } from './OnRampOrderTracker';

interface BuyOnxcPanelProps {
  initialRail?: OnRampRail;
  initialCurrency?: string;
  initialOrder?: OnRampOrder | null;
}

const PRESET_AMOUNTS = ['50.00', '100.00', '250.00', '500.00', '1000.00'];
const CARD_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
const HEX_ADDR_RE = /^0x(?:[0-9a-fA-F]{40}|[0-9a-fA-F]{64})$/;

export const BuyOnxcPanel: React.FC<BuyOnxcPanelProps> = ({
  initialRail = 'SEPA_INSTANT',
  initialCurrency = 'EUR',
  initialOrder = null,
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
  const [destinationAddress, setDestinationAddress] = useState<string>(
    '0x' + 'ab'.repeat(32)
  );
  const [nodeBalance, setNodeBalance] = useState<string | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const [quote, setQuote] = useState<OnRampQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<OnRampOrder | null>(initialOrder);

  useEffect(() => {
    if (initialOrder) {
      setActiveOrder(initialOrder);
    }
  }, [initialOrder]);

  const fetchQuote = useCallback(async (r: OnRampRail, amt: string, ccy: string) => {
    if (!amt.trim() || Number(amt) <= 0) {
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
    if (nextRail === 'SEPA_INSTANT') {
      setFiatCurrency('EUR');
    }
    setSubmitError(null);
  };

  const handleCheckOnChainBalance = async () => {
    if (!HEX_ADDR_RE.test(destinationAddress.trim())) {
      setSubmitError('Enter a valid 0x-prefixed 20-byte or 32-byte ONXC address first.');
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

    if (!HEX_ADDR_RE.test(destinationAddress.trim())) {
      setSubmitError('Destination ONXC address must be a valid 0x-prefixed 20-byte or 32-byte hex address.');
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
      setSubmitError(err instanceof Error ? err.message : 'Order creation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={(e) => void handleSubmitOrder(e)}
        className="lg:col-span-6 rounded-2xl bg-[#0D1015] border border-[#1F242D] p-5 space-y-5"
      >
        <div>
          <h2 className="text-base font-extrabold text-white">Buy Native ONXC</h2>
          <p className="text-xs text-[#848E9C] mt-0.5">
            Direct fiat-to-Layer-1 ONXC settlement backed by double-entry ledger accounting and ML-DSA-65 treasury payouts.
          </p>
        </div>

        {/* Rail Selector */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectRail('SEPA_INSTANT')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              rail === 'SEPA_INSTANT'
                ? 'bg-[#0ECB81]/10 border-[#0ECB81] text-white'
                : 'bg-[#090B0E] border-[#1F242D] text-[#848E9C] hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs">SEPA Instant</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0ECB81]/20 text-[#0ECB81] text-[10px] font-mono font-bold">
                0.15%
              </span>
            </div>
            <div className="text-[11px] text-[#848E9C] mt-1">EUR · EPC069-12 QR · ~10s</div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectRail('CARD')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              rail === 'CARD'
                ? 'bg-[#00F0FF]/10 border-[#00F0FF] text-white'
                : 'bg-[#090B0E] border-[#1F242D] text-[#848E9C] hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs">Card / Stripe</span>
              <span className="px-1.5 py-0.5 rounded bg-[#00F0FF]/15 text-[#00F0FF] text-[10px] font-mono font-bold">
                2.50%
              </span>
            </div>
            <div className="text-[11px] text-[#848E9C] mt-1">Visa / Mastercard · 3DS</div>
          </button>
        </div>

        {/* Amount & Currency */}
        <div className="space-y-2">
          <label htmlFor="onramp-amount" className="block text-xs font-semibold text-[#848E9C]">
            You Pay ({fiatCurrency})
          </label>
          <div className="flex gap-2">
            <input
              id="onramp-amount"
              type="text"
              inputMode="decimal"
              value={fiatAmount}
              onChange={(e) => setFiatAmount(e.target.value)}
              placeholder="100.00"
              className="flex-1 bg-[#141820] border border-[#1F242D] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
            <select
              aria-label="Fiat Currency"
              value={fiatCurrency}
              disabled={rail === 'SEPA_INSTANT'}
              onChange={(e) => setFiatCurrency(e.target.value)}
              className="bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-white disabled:opacity-70"
            >
              {(rail === 'SEPA_INSTANT' ? ['EUR'] : CARD_CURRENCIES).map((ccy) => (
                <option key={ccy} value={ccy}>
                  {ccy}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setFiatAmount(preset)}
                className="px-2.5 py-1 rounded-lg bg-[#141820] border border-[#1F242D] text-[11px] font-mono text-[#848E9C] hover:text-white hover:border-[#00F0FF]/50 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Live Quote Breakdown */}
        <div
          data-testid="onramp-quote-box"
          className="rounded-xl bg-[#090B0E] border border-[#1F242D] p-3.5 space-y-2 text-xs font-mono"
        >
          {quoteLoading ? (
            <div className="text-[#848E9C]">Calculating exact minor-unit quote...</div>
          ) : quoteError ? (
            <div className="text-[#F6465D]">{quoteError}</div>
          ) : quote ? (
            <>
              <div className="flex justify-between">
                <span className="text-[#848E9C]">You Receive (Exact L1)</span>
                <span className="text-[#00F0FF] font-extrabold text-sm">{quote.onxcDisplayAmount} ONXC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#848E9C]">
                  Processing Fee ({(Number(quote.feeBps) / 100).toFixed(2)}%)
                </span>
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
                <span className="text-white">{formatMinorCurrency(quote.fiatNetMinor, quote.fiatCurrency)}</span>
              </div>
              {quote.overrideActive && quote.overrideReason && (
                <div className="text-[11px] text-[#0ECB81] pt-1 border-t border-[#1F242D]">
                  Active Fee Campaign: {quote.overrideReason}
                </div>
              )}
            </>
          ) : (
            <div className="text-[#848E9C]">Enter an amount to preview live ONXC settlement quote.</div>
          )}
        </div>

        {/* User ID & Destination ONXC Address */}
        <div className="space-y-3">
          <div>
            <label htmlFor="onramp-user-id" className="block text-xs font-semibold text-[#848E9C] mb-1">
              Verified Buyer ID (KYC Gate)
            </label>
            <input
              id="onramp-user-id"
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="onramp-dest-address" className="text-xs font-semibold text-[#848E9C]">
                Destination ONXC Layer-1 Address
              </label>
              <button
                type="button"
                onClick={() => void handleCheckOnChainBalance()}
                disabled={balanceLoading}
                className="text-[11px] font-mono text-[#00F0FF] hover:underline cursor-pointer"
              >
                {balanceLoading ? 'Querying node...' : 'Verify L1 Balance'}
              </button>
            </div>
            <input
              id="onramp-dest-address"
              type="text"
              value={destinationAddress}
              onChange={(e) => setDestinationAddress(e.target.value)}
              placeholder="0x... (32-byte post-quantum address)"
              className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
            {nodeBalance && (
              <div data-testid="dest-l1-balance" className="text-[11px] font-mono text-[#0ECB81] mt-1">
                Live oenexa-node balance: {nodeBalance}
              </div>
            )}
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-[#F6465D] text-xs"
          >
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !quote}
          className="w-full py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-sm hover:bg-cyan-300 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {submitting
            ? 'Creating On-Ramp Order...'
            : rail === 'SEPA_INSTANT'
              ? 'Generate SEPA Instant QR & Reference'
              : 'Create Card Checkout Order'}
        </button>
      </form>

      <div className="lg:col-span-6 space-y-4">
        {activeOrder ? (
          <OnRampOrderTracker order={activeOrder} onOrderUpdated={setActiveOrder} />
        ) : (
          <div className="rounded-2xl bg-[#0D1015] border border-[#1F242D] p-6 space-y-3 text-xs text-[#848E9C]">
            <h3 className="text-sm font-bold text-white">How ONXC Settlement Works</h3>
            <ol className="list-decimal list-inside space-y-2 leading-relaxed">
              <li>Select <strong className="text-white">SEPA Instant (0.15%)</strong> or <strong className="text-white">Card (Stripe 3DS)</strong> and preview your exact BigInt quote.</li>
              <li>Compliance gate verifies KYC tier, sanctions list, and daily/monthly spend velocity fail-closed.</li>
              <li>Once fiat settles via verified webhook or bank transfer, double-entry ledger journals post atomically.</li>
              <li>Treasury worker signs an <strong className="text-[#00F0FF]">ML-DSA-65</strong> transfer and confirms finality on <strong className="text-white">oenexa-node</strong>.</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};
