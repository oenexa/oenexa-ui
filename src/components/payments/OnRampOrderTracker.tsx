import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, RefreshCw, ShieldCheck, Zap } from 'lucide-react';
import {
  formatMinorCurrency,
  formatNanoOnxc,
  formatPaymentError,
  paymentService,
  paymentStatusStyle,
  shortenHex,
  type FriendlyErrorDetails,
} from '../../services/paymentService';
import type { OnRampOrder, OnRampOrderStatus, SepaDepositInstructions } from '../../services/paymentTypes';
import { EpcQrDisplay } from './EpcQrDisplay';
import { CopyButton, ExplorerTxLink, FriendlyErrorBanner } from './PaymentUiPrimitives';

interface OnRampOrderTrackerProps {
  order: OnRampOrder;
  onOrderUpdated?: (updated: OnRampOrder) => void;
}

const STEPS: Array<{ key: OnRampOrderStatus; label: string; icon: React.ReactNode }> = [
  { key: 'AWAITING_PAYMENT', label: 'Awaiting Fiat', icon: <Clock className="w-3.5 h-3.5" /> },
  { key: 'FIAT_SETTLED', label: 'Fiat Settled', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  { key: 'DELIVERING', label: 'Sending L1', icon: <Zap className="w-3.5 h-3.5" /> },
  { key: 'DELIVERED', label: 'ONXC Delivered', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
];

function stepIndex(status: OnRampOrderStatus): number {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export const OnRampOrderTracker: React.FC<OnRampOrderTrackerProps> = ({ order, onOrderUpdated }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<FriendlyErrorDetails | null>(null);
  const [sepaDetails, setSepaDetails] = useState<SepaDepositInstructions | undefined>(order.sepaInstructions);
  const activeStep = stepIndex(order.status);

  useEffect(() => {
    setSepaDetails(order.sepaInstructions);
    if (order.rail === 'SEPA_INSTANT' && !order.sepaInstructions) {
      paymentService
        .getSepaOrderDetails(order.id)
        .then((details) => setSepaDetails(details))
        .catch(() => undefined);
    }
  }, [order.id, order.rail, order.sepaInstructions]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setRefreshError(null);
    try {
      const fresh = await paymentService.getOnRampOrder(order.id);
      onOrderUpdated?.(fresh);
    } catch (err) {
      setRefreshError(formatPaymentError(err));
    } finally {
      setRefreshing(false);
    }
  };

  const isTerminalIssue =
    order.status === 'FAILED' || order.status === 'DISPUTED' || order.status === 'MANUAL_REVIEW';

  return (
    <div
      data-testid="onramp-order-tracker"
      className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-4 shadow-xl shadow-black/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1F2633]">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-[#848E9C] font-semibold">
            On-Ramp Order
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="font-mono text-xs sm:text-sm text-white font-bold break-all">{order.id}</span>
            <CopyButton value={order.id} label="ID" compact />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${paymentStatusStyle(order.status)}`}
          >
            {order.status}
          </span>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141923] border border-[#252C3A] text-xs font-semibold text-white hover:border-[#00F0FF]/50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Checking...' : 'Refresh Status'}</span>
          </button>
        </div>
      </div>

      {/* Connected Lifecycle Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {STEPS.map((step, idx) => {
          const completed = !isTerminalIssue && idx <= activeStep;
          const current = !isTerminalIssue && idx === activeStep;
          return (
            <div
              key={step.key}
              className={`p-2.5 rounded-xl border flex items-center gap-2 font-semibold transition-colors ${
                current
                  ? 'bg-[#00F0FF]/12 border-[#00F0FF]/50 text-[#00F0FF]'
                  : completed
                    ? 'bg-[#0ECB81]/10 border-[#0ECB81]/40 text-[#0ECB81]'
                    : 'bg-[#090C11] border-[#1F2633] text-[#848E9C]'
              }`}
            >
              <span className="shrink-0">{step.icon}</span>
              <span className="text-[11px] leading-tight">
                {idx + 1}. {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
          <div className="text-[10px] text-[#848E9C] uppercase font-semibold">Gross Paid</div>
          <div className="text-white font-mono font-bold mt-1">
            {formatMinorCurrency(order.fiatAmountMinor, order.fiatCurrency)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
          <div className="text-[10px] text-[#848E9C] uppercase font-semibold">Processing Fee</div>
          <div className="text-white font-mono font-bold mt-1">
            {formatMinorCurrency(order.fiatFeeMinor, order.fiatCurrency)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
          <div className="text-[10px] text-[#848E9C] uppercase font-semibold">ONXC Delivery</div>
          <div className="text-[#00F0FF] font-mono font-extrabold mt-1">
            {formatNanoOnxc(order.onxcAmountNano)} ONXC
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
          <div className="text-[10px] text-[#848E9C] uppercase font-semibold">Payment Rail</div>
          <div className="text-white font-semibold mt-1">
            {order.rail === 'SEPA_INSTANT' ? 'SEPA Instant' : 'Card (3DS)'}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2.5">
        <div className="min-w-0">
          <span className="text-[#848E9C] mr-1.5">Destination Wallet:</span>
          <span className="font-mono text-white" title={order.destinationAddress}>
            {shortenHex(order.destinationAddress, 14, 10)}
          </span>
        </div>
        <CopyButton value={order.destinationAddress} label="Address" compact />
      </div>

      {order.rail === 'SEPA_INSTANT' && sepaDetails && <EpcQrDisplay instructions={sepaDetails} />}

      {order.rail === 'CARD' && order.checkoutUrl && order.status === 'AWAITING_PAYMENT' && (
        <div className="p-4 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-white">Secure Stripe 3DS Checkout Ready</div>
            <p className="text-[11px] text-[#9AA4B2] mt-0.5">
              Complete card authentication on Stripe. ONXC is delivered automatically once payment settles.
            </p>
          </div>
          <a
            href={order.checkoutUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 shrink-0"
          >
            <span>Proceed to Card Checkout</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {order.manualReviewReason && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs">
          <strong className="text-amber-300">Manual Review Notice:</strong> {order.manualReviewReason}
        </div>
      )}

      {order.delivery && (
        <div
          data-testid="onramp-delivery-receipt"
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-2 text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#0ECB81] font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Finalized on ONX Layer-1 (Block #{order.delivery.blockHeight})
            </span>
            <CopyButton value={order.delivery.txHash} label="Tx Hash" compact />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#848E9C]">Transaction:</span>
            <ExplorerTxLink txHash={order.delivery.txHash} />
          </div>
          <div className="text-[11px] font-mono text-[#9AA4B2]">
            Delivered {formatNanoOnxc(order.delivery.amountNanoOnxc)} ONXC · Confirmed {order.delivery.confirmedAt}
          </div>
        </div>
      )}

      <FriendlyErrorBanner error={refreshError} onDismiss={() => setRefreshError(null)} />
    </div>
  );
};
