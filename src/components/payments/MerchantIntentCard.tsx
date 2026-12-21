import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Coins,
  CreditCard,
  QrCode,
  Radar,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { paymentStatusStyle, shortenHex } from '../../services/paymentService';
import type {
  OnChainPaymentInstructions,
  PaymentIntent,
  PaymentIntentDetail,
} from '../../services/paymentTypes';
import { CopyButton, ExplorerTxLink } from './PaymentUiPrimitives';

interface MerchantIntentCardProps {
  intent: PaymentIntent;
  instructions?: OnChainPaymentInstructions;
  detail?: PaymentIntentDetail;
  txHashValue: string;
  refundAmountValue: string;
  refundReasonValue: string;
  busy: boolean;
  onTxHashChange: (val: string) => void;
  onRefundAmountChange: (val: string) => void;
  onRefundReasonChange: (val: string) => void;
  onLoadInstructions: () => void;
  onScanNodeTx: () => void;
  onVerifyOnChain: (opts: { minConfirmations?: number; requireMemo?: boolean }) => void;
  onConfirmFiat: () => void;
  onRefund: () => void;
  onInspectDetail: () => void;
}

export const MerchantIntentCard: React.FC<MerchantIntentCardProps> = ({
  intent,
  instructions,
  detail,
  txHashValue,
  refundAmountValue,
  refundReasonValue,
  busy,
  onTxHashChange,
  onRefundAmountChange,
  onRefundReasonChange,
  onLoadInstructions,
  onScanNodeTx,
  onVerifyOnChain,
  onConfirmFiat,
  onRefund,
  onInspectDetail,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [minConfirmations, setMinConfirmations] = useState('1');
  const [requireMemo, setRequireMemo] = useState(true);

  const railIcon =
    intent.rail === 'ONXC_NATIVE' ? (
      <Coins className="w-3.5 h-3.5 text-[#00F0FF]" />
    ) : intent.rail === 'SEPA_INSTANT' ? (
      <Building2 className="w-3.5 h-3.5 text-[#0ECB81]" />
    ) : (
      <CreditCard className="w-3.5 h-3.5 text-purple-400" />
    );

  return (
    <div
      data-testid={`intent-card-${intent.id}`}
      className="p-4 rounded-xl bg-[#090C11] border border-[#1F2633] space-y-3 text-xs hover:border-[#2A3346] transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#141923] border border-[#252C3A] flex items-center justify-center">
            {railIcon}
          </div>
          <div>
            <div className="font-mono">
              <span className="text-white font-extrabold text-sm">
                {intent.amount} {intent.currency}
              </span>
              <span className="text-[#848E9C] ml-2 text-[11px]">{intent.merchantId}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#848E9C]">
              <span>ID: {intent.id}</span>
              <CopyButton value={intent.id} label="ID" compact />
            </div>
          </div>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-bold ${paymentStatusStyle(intent.status)}`}
        >
          {intent.status}
        </span>
      </div>

      {/* On-Chain L1 Payment Instructions */}
      {intent.rail === 'ONXC_NATIVE' && intent.status === 'PENDING' && (
        <div className="space-y-2">
          {instructions ? (
            <div className="p-3 rounded-xl bg-[#10151F] border border-[#222B3B] space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#848E9C]">Pay To:</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-white">{shortenHex(instructions.recipientAddress, 12, 8)}</span>
                  <CopyButton value={instructions.recipientAddress} label="Addr" compact />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#848E9C]">Memo (Ref):</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#00F0FF] font-bold">{instructions.memoUtf8}</span>
                  <CopyButton value={instructions.memoUtf8} label="Memo" compact />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#848E9C]">Exact Amount:</span>
                <span className="text-white">{instructions.amountNanoOnxc} nano-ONXC</span>
              </div>
              <div className="pt-1.5 border-t border-[#1F2633] flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 truncate">Pay URI: {instructions.paymentUri}</span>
                <CopyButton value={instructions.paymentUri} label="URI" compact />
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={onLoadInstructions}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141923] border border-[#252C3A] text-[11px] font-semibold text-[#00F0FF] hover:border-[#00F0FF]/50 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              Show L1 Payment Instructions
            </button>
          )}

          {/* Verify On-Chain Form */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              aria-label={`On-chain tx hash for ${intent.id}`}
              value={txHashValue}
              onChange={(e) => onTxHashChange(e.target.value)}
              placeholder="0x... finalized ONXC txHash"
              className="flex-1 bg-[#141923] border border-[#252C3A] rounded-xl px-3 py-2 font-mono text-[11px] text-white focus:outline-none focus:border-[#00F0FF]"
            />
            {intent.payoutAddress && (
              <button
                type="button"
                disabled={busy}
                onClick={onScanNodeTx}
                title="Scan live oenexa-node for matching transfer"
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#141923] border border-[#252C3A] text-[11px] font-semibold text-[#00F0FF] hover:border-[#00F0FF]/50 cursor-pointer"
              >
                <Radar className="w-3.5 h-3.5" />
                Auto-Detect
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                onVerifyOnChain({
                  minConfirmations: Number(minConfirmations) || 1,
                  requireMemo,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0ECB81] text-black font-extrabold text-[11px] hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Verify on L1 & Settle
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="text-[#848E9C] hover:text-white cursor-pointer"
            >
              {showAdvanced ? 'Hide verification options' : 'Verification options'}
            </button>
            {showAdvanced && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#9AA4B2]">
                <label className="inline-flex items-center gap-1.5">
                  <span>Min confs:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={minConfirmations}
                    onChange={(e) => setMinConfirmations(e.target.value)}
                    className="w-14 bg-[#141923] border border-[#252C3A] rounded px-2 py-0.5 font-mono text-white"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireMemo}
                    onChange={(e) => setRequireMemo(e.target.checked)}
                    className="accent-[#00F0FF]"
                  />
                  <span>Require exact memo</span>
                </label>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Non-L1 Pending Confirmation */}
      {intent.status === 'PENDING' && intent.rail !== 'ONXC_NATIVE' && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-[#848E9C]">
            {intent.sepaIban ? `SEPA IBAN: ${intent.sepaIban}` : 'Ready to capture & settle'}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirmFiat}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0ECB81] text-black font-extrabold text-[11px] hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Confirm & Settle Intent
          </button>
        </div>
      )}

      {/* Settled / Refunded Controls + Proof Detail */}
      {(intent.status === 'SETTLED' ||
        intent.status === 'PARTIALLY_REFUNDED' ||
        intent.status === 'REFUNDED') && (
        <div className="space-y-2.5 pt-2 border-t border-[#1F2633]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#848E9C]">
              {intent.refundedAmount ? `Refunded so far: ${intent.refundedAmount} ${intent.currency}` : 'Settled in double-entry ledger'}
            </span>
            <button
              type="button"
              onClick={onInspectDetail}
              className="text-[11px] font-semibold text-[#00F0FF] hover:underline cursor-pointer"
            >
              {detail ? 'Refresh Proof & Refunds' : 'View Proof & Refunds'}
            </button>
          </div>

          {detail && (
            <div className="p-2.5 rounded-lg bg-[#10151F] border border-[#222B3B] space-y-1.5 text-[11px] font-mono">
              {detail.settlement && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#0ECB81]">
                    Net {detail.settlement.netAmount} {detail.settlement.currency} (Fee {detail.settlement.feeAmount})
                  </span>
                  <ExplorerTxLink txHash={detail.settlement.txReference} />
                </div>
              )}
              {detail.refunds.length > 0 && (
                <div className="pt-1 border-t border-[#1F2633] space-y-1">
                  {detail.refunds.map((r) => (
                    <div key={r.id} className="text-amber-300">
                      Refund {r.amount} {r.currency} — {r.reason} ({r.id})
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {intent.status !== 'REFUNDED' && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={refundAmountValue}
                onChange={(e) => onRefundAmountChange(e.target.value)}
                placeholder="Amount (optional)"
                className="sm:w-36 bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-white"
              />
              <input
                type="text"
                value={refundReasonValue}
                onChange={(e) => onRefundReasonChange(e.target.value)}
                placeholder="Refund reason"
                className="flex-1 bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 text-[11px] text-white"
              />
              <button
                type="button"
                disabled={busy}
                onClick={onRefund}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#F6465D]/15 border border-[#F6465D]/40 text-[#F6465D] font-bold text-[11px] hover:bg-[#F6465D]/25 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Issue Refund
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
