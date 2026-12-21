import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { oenexaNodeService } from '../../services/oenexaNodeService';
import {
  formatPaymentError,
  paymentService,
  type FriendlyErrorDetails,
} from '../../services/paymentService';
import type {
  OnChainPaymentInstructions,
  OnRampReconciliationReport,
  PaymentIntent,
  PaymentIntentDetail,
  PaymentRail,
  SettlementRecord,
  SupportedFiatCurrency,
} from '../../services/paymentTypes';
import { MerchantIntentCard } from './MerchantIntentCard';
import { MerchantIntentForm } from './MerchantIntentForm';
import { FriendlyErrorBanner } from './PaymentUiPrimitives';
import { SettlementsTable } from './SettlementsTable';

interface MerchantGatewayPanelProps {
  currencies?: SupportedFiatCurrency[];
  reconciliation?: OnRampReconciliationReport | null;
}

const ONXC_CURRENCIES = ['ONXC', 'USDT', 'USDC', 'BTC', 'ETH'];
const FALLBACK_SEPA = ['EUR'];
const FALLBACK_CARD = ['EUR', 'USD', 'GBP', 'CHF'];

export const MerchantGatewayPanel: React.FC<MerchantGatewayPanelProps> = ({
  currencies = [],
  reconciliation = null,
}) => {
  const defaultPayout =
    reconciliation?.onChainTreasury.address &&
    reconciliation.onChainTreasury.address !== '0x0000000000000000000000000000000000000000'
      ? reconciliation.onChainTreasury.address
      : '0x' + '22'.repeat(32);

  const [merchantId, setMerchantId] = useState('mch_oenexa_store');
  const [rail, setRail] = useState<PaymentRail>('ONXC_NATIVE');
  const [currency, setCurrency] = useState('ONXC');
  const [amount, setAmount] = useState('25.0000');
  const [payoutAddress, setPayoutAddress] = useState(defaultPayout);
  const [sepaIban, setSepaIban] = useState('DE89370400440532013000');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'SETTLED' | 'REFUNDED'>('ALL');

  const [intents, setIntents] = useState<PaymentIntent[]>([]);
  const [settlements, setSettlements] = useState<SettlementRecord[]>([]);
  const [instructionsById, setInstructionsById] = useState<Record<string, OnChainPaymentInstructions>>({});
  const [detailsById, setDetailsById] = useState<Record<string, PaymentIntentDetail>>({});
  const [txHashInput, setTxHashInput] = useState<Record<string, string>>({});
  const [refundReasonInput, setRefundReasonInput] = useState<Record<string, string>>({});
  const [refundAmountInput, setRefundAmountInput] = useState<Record<string, string>>({});

  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<FriendlyErrorDetails | null>(null);

  const railCurrencies = useMemo<Record<PaymentRail, string[]>>(() => {
    const sepaCodes = currencies
      .filter((c) => Array.isArray(c.paymentRails) && c.paymentRails.includes('SEPA'))
      .map((c) => c.code);
    const cardCodes = currencies
      .filter((c) => Array.isArray(c.paymentRails) && c.paymentRails.includes('CARDS'))
      .map((c) => c.code);
    return {
      ONXC_NATIVE: ONXC_CURRENCIES,
      SEPA_INSTANT: sepaCodes.length > 0 ? sepaCodes : FALLBACK_SEPA,
      CARD: cardCodes.length > 0 ? cardCodes : FALLBACK_CARD,
    };
  }, [currencies]);

  const filteredIntents = useMemo(() => {
    if (statusFilter === 'ALL') return intents;
    if (statusFilter === 'REFUNDED') {
      return intents.filter((i) => i.status === 'REFUNDED' || i.status === 'PARTIALLY_REFUNDED');
    }
    return intents.filter((i) => i.status === statusFilter);
  }, [intents, statusFilter]);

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
    setCurrency(railCurrencies[nextRail][0]);
    setErrorDetails(null);
  };

  const handleCreateIntent = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorDetails(null);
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
        if (instr) setInstructionsById((prev) => ({ ...prev, [created.id]: instr }));
      }
      await loadData();
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLoadInstructions = async (intentId: string) => {
    setBusy(true);
    setErrorDetails(null);
    try {
      const instr = await paymentService.getOnChainInstructions(intentId);
      setInstructionsById((prev) => ({ ...prev, [intentId]: instr }));
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleScanNodeTx = async (intent: PaymentIntent) => {
    if (!intent.payoutAddress) return;
    setBusy(true);
    setErrorDetails(null);
    setStatusMessage(null);
    try {
      const txs = await oenexaNodeService.getAddressTransactions(intent.payoutAddress, 25);
      const match =
        txs.find((t) => t.direction === 'INBOUND' && t.memo_utf8 === intent.id) ??
        txs.find((t) => t.direction === 'INBOUND');
      if (match) {
        setTxHashInput((prev) => ({ ...prev, [intent.id]: match.hash }));
        setStatusMessage(
          `Detected live L1 transfer ${match.hash.slice(0, 14)}… (Block #${match.block_height}). Click Verify on L1 & Settle.`
        );
      } else {
        setStatusMessage(`No confirmed inbound transfers found yet for ${intent.payoutAddress.slice(0, 14)}….`);
      }
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOnChain = async (
    intentId: string,
    opts: { minConfirmations?: number; requireMemo?: boolean }
  ) => {
    const hash = (txHashInput[intentId] || '').trim();
    if (!hash) {
      setErrorDetails({
        title: 'Transaction hash required',
        message: 'Enter a 0x-prefixed finalized ONXC transaction hash or click Auto-Detect.',
      });
      return;
    }
    setBusy(true);
    setErrorDetails(null);
    setStatusMessage(null);
    try {
      const { settlement } = await paymentService.verifyOnChainPayment(intentId, {
        txHash: hash,
        minConfirmations: opts.minConfirmations,
        requireMemo: opts.requireMemo,
      });
      setStatusMessage(
        `Verified on-chain tx ${settlement.txReference.slice(0, 14)}... at block #${settlement.blockHeight ?? 0} (Net ${settlement.netAmount} ${settlement.currency}).`
      );
      await loadData();
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmFiat = async (intentId: string) => {
    setBusy(true);
    setErrorDetails(null);
    setStatusMessage(null);
    try {
      const stl = await paymentService.confirmPaymentIntent(intentId);
      setStatusMessage(`Settled intent ${intentId} (Net ${stl.netAmount} ${stl.currency}, Fee ${stl.feeAmount}).`);
      await loadData();
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefund = async (intentId: string) => {
    setBusy(true);
    setErrorDetails(null);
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
      const detail = await paymentService.getPaymentIntentDetail(intentId).catch(() => null);
      if (detail) setDetailsById((prev) => ({ ...prev, [intentId]: detail }));
      await loadData();
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleInspectDetail = async (intentId: string) => {
    setBusy(true);
    setErrorDetails(null);
    try {
      const detail = await paymentService.getPaymentIntentDetail(intentId);
      setDetailsById((prev) => ({ ...prev, [intentId]: detail }));
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <MerchantIntentForm
          merchantId={merchantId}
          rail={rail}
          currency={currency}
          amount={amount}
          payoutAddress={payoutAddress}
          sepaIban={sepaIban}
          railCurrencies={railCurrencies}
          busy={busy}
          onMerchantIdChange={setMerchantId}
          onRailChange={handleRailChange}
          onCurrencyChange={setCurrency}
          onAmountChange={setAmount}
          onPayoutAddressChange={setPayoutAddress}
          onSepaIbanChange={setSepaIban}
          onSubmit={(e) => void handleCreateIntent(e)}
        />

        <div className="lg:col-span-7 rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Active Payment Intents ({intents.length})</h3>
            <div className="flex items-center gap-1.5">
              {(['ALL', 'PENDING', 'SETTLED', 'REFUNDED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40'
                      : 'bg-[#141923] text-[#848E9C] border border-[#1F2633] hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void loadData()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141923] border border-[#252C3A] text-[11px] text-[#9AA4B2] hover:text-white cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Refresh
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-[#0ECB81] text-xs font-mono flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
          <FriendlyErrorBanner error={errorDetails} onDismiss={() => setErrorDetails(null)} />

          {filteredIntents.length === 0 ? (
            <div className="text-xs text-[#848E9C] py-10 text-center rounded-xl bg-[#090C11] border border-dashed border-[#1F2633]">
              No matching payment intents yet. Create one on the left to generate a live checkout invoice.
            </div>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {filteredIntents.map((intent) => (
                <MerchantIntentCard
                  key={intent.id}
                  intent={intent}
                  instructions={instructionsById[intent.id]}
                  detail={detailsById[intent.id]}
                  txHashValue={txHashInput[intent.id] || ''}
                  refundAmountValue={refundAmountInput[intent.id] || ''}
                  refundReasonValue={refundReasonInput[intent.id] || ''}
                  busy={busy}
                  onTxHashChange={(v) => setTxHashInput((p) => ({ ...p, [intent.id]: v }))}
                  onRefundAmountChange={(v) => setRefundAmountInput((p) => ({ ...p, [intent.id]: v }))}
                  onRefundReasonChange={(v) => setRefundReasonInput((p) => ({ ...p, [intent.id]: v }))}
                  onLoadInstructions={() => void handleLoadInstructions(intent.id)}
                  onScanNodeTx={() => void handleScanNodeTx(intent)}
                  onVerifyOnChain={(opts) => void handleVerifyOnChain(intent.id, opts)}
                  onConfirmFiat={() => void handleConfirmFiat(intent.id)}
                  onRefund={() => void handleRefund(intent.id)}
                  onInspectDetail={() => void handleInspectDetail(intent.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <SettlementsTable settlements={settlements} />
    </div>
  );
};
