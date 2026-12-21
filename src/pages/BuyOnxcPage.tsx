import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Coins, Info, RefreshCw, Search, Store } from 'lucide-react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { BuyOnxcPanel } from '../components/payments/BuyOnxcPanel';
import { MerchantGatewayPanel } from '../components/payments/MerchantGatewayPanel';
import { PaymentExplorerPanel } from '../components/payments/PaymentExplorerPanel';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatNanoOnxc, paymentService } from '../services/paymentService';
import type {
  EffectiveFeeSchedule,
  OnRampOrder,
  OnRampRail,
  OnRampReconciliationReport,
  PayHealthStatus,
  PayNodeStatus,
  SupportedFiatCurrency,
} from '../services/paymentTypes';

type PaymentTab = 'onramp' | 'merchant' | 'lookup';

interface BuyOnxcPageProps {
  defaultTab?: PaymentTab;
}

export const BuyOnxcPage: React.FC<BuyOnxcPageProps> = ({ defaultTab = 'onramp' }) => {
  useDocumentTitle('Buy ONXC & Tri-Rail Payment System');
  const [searchParams] = useSearchParams();

  const initialRailParam = searchParams.get('rail')?.toUpperCase();
  const initialRail: OnRampRail = initialRailParam === 'CARD' ? 'CARD' : 'SEPA_INSTANT';
  const initialCurrency = searchParams.get('currency')?.toUpperCase() || 'EUR';
  const returnedOrderId = searchParams.get('order');
  const returnedStatus = searchParams.get('status');

  const [activeTab, setActiveTab] = useState<PaymentTab>(defaultTab);
  const [payHealth, setPayHealth] = useState<PayHealthStatus | null>(null);
  const [nodeStatus, setNodeStatus] = useState<PayNodeStatus | null>(null);
  const [feeSchedule, setFeeSchedule] = useState<EffectiveFeeSchedule | null>(null);
  const [currencies, setCurrencies] = useState<SupportedFiatCurrency[]>([]);
  const [reconciliation, setReconciliation] = useState<OnRampReconciliationReport | null>(null);
  const [returnedOrder, setReturnedOrder] = useState<OnRampOrder | null>(null);
  const [refreshingMeta, setRefreshingMeta] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  const loadGatewayMetadata = useCallback(async () => {
    setRefreshingMeta(true);
    try {
      const [health, node, fees, supportedCcys, recon] = await Promise.all([
        paymentService.getHealth().catch(() => null),
        paymentService.getNodeStatus().catch(() => null),
        paymentService.getFeeSchedule().catch(() => null),
        paymentService.getSupportedCurrencies().catch(() => []),
        paymentService.getReconciliation().catch(() => null),
      ]);
      setPayHealth(health);
      setNodeStatus(node);
      setFeeSchedule(fees);
      setCurrencies(supportedCcys);
      setReconciliation(recon);
    } finally {
      setRefreshingMeta(false);
    }
  }, []);

  useEffect(() => {
    void loadGatewayMetadata();
  }, [loadGatewayMetadata]);

  useEffect(() => {
    if (!returnedOrderId) return;
    setActiveTab('onramp');
    paymentService
      .getOnRampOrder(returnedOrderId)
      .then((order) => setReturnedOrder(order))
      .catch(() => undefined);
  }, [returnedOrderId]);

  const showProviderNotice =
    !noticeDismissed &&
    reconciliation &&
    (reconciliation.kycProvider === 'fail-closed-default' || !reconciliation.stripeConfigured);

  return (
    <div className="min-h-screen bg-[#05070A] text-white flex flex-col font-sans pb-[60px] md:pb-0">
      <GlobalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-9 space-y-6">
        {/* Hero & Live Telemetry Bar */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0D131D] via-[#0B0F16] to-[#080B10] border border-[#1F2633] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF] text-[10px] font-mono font-bold tracking-wide">
                  TRI-RAIL PAYMENT SYSTEM
                </span>
                <span className="text-[11px] font-mono text-[#848E9C]">
                  ONXC Layer-1 · SEPA Instant ISO 20022 · Card 3DS
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                OENEXA Payment Gateway &amp; ONXC On-Ramp
              </h1>
              <p className="text-xs sm:text-sm text-[#9AA4B2] max-w-2xl">
                Buy native ONXC with exact live rates, accept instant merchant payments across crypto and fiat rails,
                and verify Layer-1 finality cryptographically.
              </p>
            </div>

            <div
              data-testid="payment-connectivity-strip"
              className="flex flex-wrap items-center gap-2 text-[11px] font-mono"
            >
              <div className="px-3 py-1.5 rounded-xl bg-[#090C11] border border-[#1F2633] flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${payHealth ? 'bg-[#0ECB81]' : 'bg-amber-400'}`} />
                <span>
                  oenexa-pay: {payHealth ? payHealth.status : 'OFFLINE'}
                  {payHealth?.database ? ` · ${payHealth.database}` : ''}
                </span>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-[#090C11] border border-[#1F2633] flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${nodeStatus?.online ? 'bg-[#0ECB81]' : 'bg-amber-400'}`} />
                <span>
                  oenexa-node:{' '}
                  {nodeStatus?.online ? `ONLINE (H#${nodeStatus.height ?? 0})` : 'OFFLINE'}
                </span>
              </div>

              {reconciliation?.onChainTreasury.balanceNanoOnxc && (
                <div className="px-3 py-1.5 rounded-xl bg-[#090C11] border border-[#1F2633] hidden sm:flex items-center gap-1.5 text-[#00F0FF]">
                  <Activity className="w-3.5 h-3.5" />
                  <span>{formatNanoOnxc(reconciliation.onChainTreasury.balanceNanoOnxc, 0)} ONXC Reserve</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => void loadGatewayMetadata()}
                aria-label="Refresh live gateway status"
                className="p-2 rounded-xl bg-[#141923] border border-[#252C3A] text-[#9AA4B2] hover:text-white hover:border-[#00F0FF]/50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingMeta ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {returnedOrderId && returnedStatus && (
          <div className="p-3.5 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/35 text-xs font-mono text-white">
            Checkout callback received for order <strong>{returnedOrderId}</strong> (status:{' '}
            <strong className="text-[#00F0FF]">{returnedStatus}</strong>).
          </div>
        )}

        {showProviderNotice && (
          <div className="p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/25 flex items-start justify-between gap-3 text-xs text-amber-100/90">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 leading-relaxed">
                <span className="font-bold text-amber-300">Live Gateway Readiness Notice: </span>
                <span>
                  Live ONXC quotes, fee schedules, L1 payment verification, and Tri-Rail Merchant Intents are active.
                  {reconciliation.kycProvider === 'fail-closed-default'
                    ? ' Fiat on-ramp order submission is fail-closed until KYC_SERVICE_URL is connected.'
                    : ''}
                  {!reconciliation.stripeConfigured
                    ? ' Stripe card checkout requires STRIPE_SECRET_KEY.'
                    : ''}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNoticeDismissed(true)}
              className="text-[11px] text-[#848E9C] hover:text-white shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Primary Tab Switcher */}
        <div role="tablist" className="flex flex-wrap gap-2">
          {(
            [
              { id: 'onramp', label: 'Buy ONXC (SEPA / Card)', icon: <Coins className="w-4 h-4" /> },
              { id: 'merchant', label: 'Tri-Rail Merchant Gateway', icon: <Store className="w-4 h-4" /> },
              { id: 'lookup', label: 'Order & L1 Tx Explorer', icon: <Search className="w-4 h-4" /> },
            ] as Array<{ id: PaymentTab; label: string; icon: React.ReactNode }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#00F0FF] text-black shadow-md shadow-cyan-500/20'
                  : 'bg-[#0D1117] border border-[#1F2633] text-[#9AA4B2] hover:text-white hover:border-[#2F394C]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'onramp' && (
          <BuyOnxcPanel
            initialRail={initialRail}
            initialCurrency={initialCurrency}
            initialOrder={returnedOrder}
            feeSchedule={feeSchedule}
            currencies={currencies}
            payHealth={payHealth}
            reconciliation={reconciliation}
          />
        )}

        {activeTab === 'merchant' && (
          <MerchantGatewayPanel currencies={currencies} reconciliation={reconciliation} />
        )}

        {activeTab === 'lookup' && <PaymentExplorerPanel reconciliation={reconciliation} />}
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default BuyOnxcPage;
