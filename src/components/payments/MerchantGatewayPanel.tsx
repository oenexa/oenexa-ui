import React, { useCallback, useEffect, useState } from 'react';
import { paymentService } from '../../services/paymentService';
import type {
  OnChainPaymentInstructions,
  PaymentIntent,
  PaymentRail,
  SettlementRecord,
} from '../../services/paymentTypes';
import { SettlementsTable } from './SettlementsTable';

const RAIL_CURRENCIES: Record<PaymentRail, string[]> = {
  ONXC_NATIVE: ['ONXC', 'USDT', 'USDC'],
  SEPA_INSTANT: ['EUR'],
  CARD: ['EUR', 'USD', 'GBP', 'CHF'],
};

export const MerchantGatewayPanel: React.FC = () => {
  const [merchantId, setMerchantId] = useState('mch_oenexa_store');
  const [rail, setRail] = useState<PaymentRail>('ONXC_NATIVE');
  const [currency, setCurrency] = useState('ONXC');
  const [amount, setAmount] = useState('25.0000');
  const [payoutAddress, setPayoutAddress] = useState('0x' + '22'.repeat(32));
  const [sepaIban, setSepaIban] = useState('DE89370400440532013000');

  const [intents, setIntents] = useState<PaymentIntent[]>([]);
  const [settlements, setSettlements] = useState<SettlementRecord[]>([]);
  const [instructionsById, setInstructionsById] = useState<Record<string, OnChainPaymentInstructions>>({});
  const [txHashInput, setTxHashInput] = useState<Record<string, string>>({});
  const [refundReasonInput, setRefundReasonInput] = useState<Record<string, string>>({});
  const [refundAmountInput, setRefundAmountInput] = useState<Record<string, string>>({});

  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [intentList, settlementList] = await Promise.all([
        paymentService.listPaymentIntents(),
        paymentService.listSettlements(),
      ]);
      setIntents(intentList);
      setSettlements(settlementList);
    } catch {
      // Gateway may be starting up
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRailChange = (nextRail: PaymentRail) => {
    setRail(nextRail);
    setCurrency(RAIL_CURRENCIES[nextRail][0]);
  };

  const handleCreateIntent = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const created = await paymentService.createPaymentIntent({
        merchantId: merchantId.trim(),
        amount: amount.trim(),
        currency,
        rail,
        idempotencyKey: `ui_pi_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        ...(rail === 'ONXC_NATIVE' && payoutAddress.trim() ? { payoutAddress: payoutAddress.trim() } : {}),
        ...(rail === 'SEPA_INSTANT' && sepaIban.trim() ? { sepaIban: sepaIban.trim() } : {}),
      });
      setStatusMessage(`Created payment intent ${created.id} (${created.rail}).`);
      if (created.rail === 'ONXC_NATIVE' && created.payoutAddress) {
        const instr = await paymentService.getOnChainInstructions(created.id).catch(() => null);
        if (instr) {
          setInstructionsById((prev) => ({ ...prev, [created.id]: instr }));
        }
      }
      await loadData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create payment intent');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOnChain = async (intentId: string) => {
    const hash = (txHashInput[intentId] || '').trim();
    if (!hash) {
      setErrorMessage('Enter a 0x-prefixed finalized ONXC transaction hash to verify on oenexa-node.');
      return;
    }
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const { settlement } = await paymentService.verifyOnChainPayment(intentId, { txHash: hash });
      setStatusMessage(
        `Verified on-chain tx ${settlement.txReference.slice(0, 14)}... at block #${settlement.blockHeight ?? 0} (Net ${settlement.netAmount} ${settlement.currency}).`
      );
      await loadData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'On-chain verification failed');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmFiat = async (intentId: string) => {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const stl = await paymentService.confirmPaymentIntent(intentId);
      setStatusMessage(`Settled intent ${intentId} (Net ${stl.netAmount} ${stl.currency}, Fee ${stl.feeAmount}).`);
      await loadData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Settlement failed');
    } finally {
      setBusy(false);
    }
  };

  const handleRefund = async (intentId: string) => {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const reason = (refundReasonInput[intentId] || 'Customer refund request').trim();
      const refundAmt = (refundAmountInput[intentId] || '').trim();
      const ref = await paymentService.refundPaymentIntent({
        intentId,
        reason,
        ...(refundAmt ? { amount: refundAmt } : {}),
      });
      setStatusMessage(`Issued refund ${ref.id} for ${ref.amount} ${ref.currency}.`);
      await loadData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Refund failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Intent Form */}
        <form
          onSubmit={(e) => void handleCreateIntent(e)}
          className="lg:col-span-5 rounded-2xl bg-[#0D1015] border border-[#1F242D] p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-extrabold text-white">Create Tri-Rail Payment Intent</h2>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Accept ONXC Layer-1 native transfers (0.10% fee), SEPA Instant EUR, or Card payments.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['ONXC_NATIVE', 'SEPA_INSTANT', 'CARD'] as PaymentRail[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRailChange(r)}
                className={`py-2 px-2 rounded-xl border text-[11px] font-bold cursor-pointer ${
                  rail === r
                    ? 'bg-[#00F0FF]/15 border-[#00F0FF] text-[#00F0FF]'
                    : 'bg-[#090B0E] border-[#1F242D] text-[#848E9C] hover:text-white'
                }`}
              >
                {r === 'ONXC_NATIVE' ? 'ONXC L1' : r === 'SEPA_INSTANT' ? 'SEPA' : 'Card'}
              </button>
            ))}
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="mch-id" className="block text-[#848E9C] mb-1">Merchant ID</label>
              <input
                id="mch-id"
                type="text"
                value={merchantId}
                onChange={(e) => setMerchantId(e.target.value)}
                className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 font-mono text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label htmlFor="mch-amount" className="block text-[#848E9C] mb-1">Amount</label>
                <input
                  id="mch-amount"
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label htmlFor="mch-currency" className="block text-[#848E9C] mb-1">Currency</label>
                <select
                  id="mch-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-2.5 py-2 font-mono text-white"
                >
                  {RAIL_CURRENCIES[rail].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {rail === 'ONXC_NATIVE' && (
              <div>
                <label htmlFor="mch-payout-addr" className="block text-[#848E9C] mb-1">
                  Merchant ONXC Settlement Address (L1)
                </label>
                <input
                  id="mch-payout-addr"
                  type="text"
                  value={payoutAddress}
                  onChange={(e) => setPayoutAddress(e.target.value)}
                  className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 font-mono text-white"
                />
              </div>
            )}

            {rail === 'SEPA_INSTANT' && (
              <div>
                <label htmlFor="mch-iban" className="block text-[#848E9C] mb-1">Merchant SEPA IBAN</label>
                <input
                  id="mch-iban"
                  type="text"
                  value={sepaIban}
                  onChange={(e) => setSepaIban(e.target.value)}
                  className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 font-mono text-white"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Processing...' : 'Create Payment Intent'}
          </button>
        </form>

        {/* Active Intents Queue */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0D1015] border border-[#1F242D] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Active Payment Intents ({intents.length})</h3>
            <button
              type="button"
              onClick={() => void loadData()}
              className="px-2.5 py-1 rounded-lg bg-[#141820] border border-[#1F242D] text-[11px] text-[#848E9C] hover:text-white cursor-pointer"
            >
              Refresh
            </button>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[#0ECB81] text-xs font-mono">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-[#F6465D] text-xs">
              {errorMessage}
            </div>
          )}

          {intents.length === 0 ? (
            <div className="text-xs text-[#848E9C] py-6 text-center">
              No payment intents yet. Create one on the left to test tri-rail settlement.
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {intents.map((intent) => {
                const instr = instructionsById[intent.id];
                return (
                  <div
                    key={intent.id}
                    data-testid={`intent-card-${intent.id}`}
                    className="p-3.5 rounded-xl bg-[#090B0E] border border-[#1F242D] space-y-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono">
                        <span className="text-white font-bold">{intent.amount} {intent.currency}</span>
                        <span className="text-[#848E9C] ml-2">· {intent.rail} · {intent.merchantId}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#141820] border border-[#1F242D] font-mono text-[10px] text-[#00F0FF]">
                        {intent.status}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[#848E9C]">ID: {intent.id}</div>

                    {instr && (
                      <div className="p-2 rounded-lg bg-[#141820] border border-[#1F242D] font-mono text-[10px] text-slate-300 break-all">
                        <div>Pay URI: {instr.paymentUri}</div>
                        <div>Amount (nano-ONXC): {instr.amountNanoOnxc} · Memo: {instr.memoUtf8}</div>
                      </div>
                    )}

                    {intent.status === 'PENDING' && intent.rail === 'ONXC_NATIVE' && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          aria-label={`On-chain tx hash for ${intent.id}`}
                          value={txHashInput[intent.id] || ''}
                          onChange={(e) => setTxHashInput((p) => ({ ...p, [intent.id]: e.target.value }))}
                          placeholder="0x... finalized ONXC txHash"
                          className="flex-1 bg-[#141820] border border-[#1F242D] rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-white"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleVerifyOnChain(intent.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#0ECB81] text-black font-bold text-[11px] cursor-pointer"
                        >
                          Verify on L1 & Settle
                        </button>
                      </div>
                    )}

                    {intent.status === 'PENDING' && intent.rail !== 'ONXC_NATIVE' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleConfirmFiat(intent.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#0ECB81] text-black font-bold text-[11px] cursor-pointer"
                      >
                        Confirm & Settle Intent
                      </button>
                    )}

                    {(intent.status === 'SETTLED' || intent.status === 'PARTIALLY_REFUNDED') && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-[#1F242D]">
                        <input
                          type="text"
                          value={refundAmountInput[intent.id] || ''}
                          onChange={(e) => setRefundAmountInput((p) => ({ ...p, [intent.id]: e.target.value }))}
                          placeholder="Amount (optional)"
                          className="sm:w-40 bg-[#141820] border border-[#1F242D] rounded-lg px-2 py-1 font-mono text-[11px] text-white"
                        />
                        <input
                          type="text"
                          value={refundReasonInput[intent.id] || ''}
                          onChange={(e) => setRefundReasonInput((p) => ({ ...p, [intent.id]: e.target.value }))}
                          placeholder="Refund reason"
                          className="flex-1 bg-[#141820] border border-[#1F242D] rounded-lg px-2 py-1 text-[11px] text-white"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRefund(intent.id)}
                          className="px-3 py-1 rounded-lg bg-[#F6465D]/20 border border-[#F6465D]/40 text-[#F6465D] font-bold text-[11px] cursor-pointer"
                        >
                          Issue Refund
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <SettlementsTable settlements={settlements} />
    </div>
  );
};
