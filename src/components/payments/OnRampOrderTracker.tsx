import React, { useState } from 'react';
import { formatMinorCurrency, formatNanoOnxc, paymentService } from '../../services/paymentService';
import type { OnRampOrder, OnRampOrderStatus } from '../../services/paymentTypes';
import { EpcQrDisplay } from './EpcQrDisplay';

interface OnRampOrderTrackerProps {
  order: OnRampOrder;
  onOrderUpdated?: (updated: OnRampOrder) => void;
}

const STEPS: Array<{ key: OnRampOrderStatus; label: string }> = [
  { key: 'AWAITING_PAYMENT', label: 'Awaiting Fiat' },
  { key: 'FIAT_SETTLED', label: 'Fiat Settled' },
  { key: 'DELIVERING', label: 'Broadcasting L1' },
  { key: 'DELIVERED', label: 'ONXC Delivered' },
];

function stepIndex(status: OnRampOrderStatus): number {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function statusBadgeClass(status: OnRampOrderStatus): string {
  if (status === 'DELIVERED') return 'bg-emerald-500/15 text-[#0ECB81] border-emerald-500/40';
  if (status === 'FAILED' || status === 'DISPUTED') return 'bg-red-500/15 text-[#F6465D] border-red-500/40';
  if (status === 'MANUAL_REVIEW') return 'bg-amber-500/15 text-amber-400 border-amber-500/40';
  return 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40';
}

export const OnRampOrderTracker: React.FC<OnRampOrderTrackerProps> = ({ order, onOrderUpdated }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const activeStep = stepIndex(order.status);

  const handleRefresh = async () => {
    setRefreshing(true);
    setRefreshError(null);
    try {
      const fresh = await paymentService.getOnRampOrder(order.id);
      onOrderUpdated?.(fresh);
    } catch (err) {
      setRefreshError(err instanceof Error ? err.message : 'Unable to refresh order status');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      data-testid="onramp-order-tracker"
      className="rounded-2xl bg-[#0D1015] border border-[#1F242D] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1F242D]">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-[#848E9C] font-semibold">
            On-Ramp Order
          </div>
          <div className="font-mono text-xs sm:text-sm text-white font-bold break-all">{order.id}</div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${statusBadgeClass(order.status)}`}
          >
            {order.status}
          </span>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="px-3 py-1 rounded-lg bg-[#141820] border border-[#1F242D] text-xs font-semibold text-white hover:border-[#00F0FF]/50 disabled:opacity-50 cursor-pointer"
          >
            {refreshing ? 'Checking...' : 'Refresh Status'}
          </button>
        </div>
      </div>

      {/* Lifecycle Stepper */}
      <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
        {STEPS.map((step, idx) => {
          const completed =
            order.status !== 'FAILED' &&
            order.status !== 'DISPUTED' &&
            order.status !== 'MANUAL_REVIEW' &&
            idx <= activeStep;
          return (
            <div
              key={step.key}
              className={`p-2 rounded-lg border font-semibold ${
                completed
                  ? 'bg-[#0ECB81]/10 border-[#0ECB81]/40 text-[#0ECB81]'
                  : 'bg-[#090B0E] border-[#1F242D] text-[#848E9C]'
              }`}
            >
              {idx + 1}. {step.label}
            </div>
          );
        })}
      </div>

      {/* Exact Financial Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1F242D]">
          <div className="text-[10px] text-[#848E9C] uppercase">Gross Fiat</div>
          <div className="text-white font-bold mt-1">
            {formatMinorCurrency(order.fiatAmountMinor, order.fiatCurrency)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1F242D]">
          <div className="text-[10px] text-[#848E9C] uppercase">Rail Fee</div>
          <div className="text-white font-bold mt-1">
            {formatMinorCurrency(order.fiatFeeMinor, order.fiatCurrency)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1F242D]">
          <div className="text-[10px] text-[#848E9C] uppercase">ONXC Delivery</div>
          <div className="text-[#00F0FF] font-bold mt-1">{formatNanoOnxc(order.onxcAmountNano)} ONXC</div>
        </div>
        <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1F242D]">
          <div className="text-[10px] text-[#848E9C] uppercase">Rail</div>
          <div className="text-white font-bold mt-1">{order.rail}</div>
        </div>
      </div>

      <div className="text-xs font-mono bg-[#090B0E] border border-[#1F242D] rounded-xl p-3">
        <span className="text-[#848E9C]">Destination ONXC Address: </span>
        <span className="text-white break-all">{order.destinationAddress}</span>
      </div>

      {order.rail === 'SEPA_INSTANT' && order.sepaInstructions && (
        <EpcQrDisplay instructions={order.sepaInstructions} />
      )}

      {order.rail === 'CARD' && order.checkoutUrl && order.status === 'AWAITING_PAYMENT' && (
        <div className="p-4 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-white">Hosted PCI SAQ-A Stripe Checkout Ready</div>
            <p className="text-[11px] text-[#848E9C] mt-0.5">
              Complete 3DS card authentication on Stripe. ONXC is delivered automatically upon verified webhook.
            </p>
          </div>
          <a
            href={order.checkoutUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 shrink-0"
          >
            Proceed to Card Checkout ↗
          </a>
        </div>
      )}

      {order.manualReviewReason && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          <strong>Manual Compliance / Reconciliation Hold:</strong> {order.manualReviewReason}
        </div>
      )}

      {order.delivery && (
        <div
          data-testid="onramp-delivery-receipt"
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5 text-xs font-mono"
        >
          <div className="text-[#0ECB81] font-bold">
            ✓ Finalized on ONX Layer-1 (Block #{order.delivery.blockHeight})
          </div>
          <div className="text-white break-all">Tx Hash: {order.delivery.txHash}</div>
          <div className="text-[#848E9C]">
            Delivered: {formatNanoOnxc(order.delivery.amountNanoOnxc)} ONXC · Confirmed {order.delivery.confirmedAt}
          </div>
        </div>
      )}

      {refreshError && (
        <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-[#F6465D] text-xs">
          {refreshError}
        </div>
      )}
    </div>
  );
};
