import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { BuyOnxcPanel } from '../components/payments/BuyOnxcPanel';
import { MerchantGatewayPanel } from '../components/payments/MerchantGatewayPanel';
import { OnRampOrderTracker } from '../components/payments/OnRampOrderTracker';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { oenexaNodeService, type OenexaAddressTx } from '../services/oenexaNodeService';
import { formatNanoOnxc, paymentService } from '../services/paymentService';
import type { OnRampOrder, OnRampRail, PayHealthStatus, PayNodeStatus } from '../services/paymentTypes';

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
  const [returnedOrder, setReturnedOrder] = useState<OnRampOrder | null>(null);

  // Order & On-Chain History lookup state
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookedUpOrder, setLookedUpOrder] = useState<OnRampOrder | null>(null);
  const [lookupAddress, setLookupAddress] = useState('0x' + 'ab'.repeat(32));
  const [addressTxs, setAddressTxs] = useState<OenexaAddressTx[]>([]);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const loadConnectivity = useCallback(async () => {
    const [health, node] = await Promise.all([
      paymentService.getHealth().catch(() => null),
      paymentService.getNodeStatus().catch(() => null),
    ]);
    setPayHealth(health);
    setNodeStatus(node);
  }, []);

  useEffect(() => {
    void loadConnectivity();
  }, [loadConnectivity]);

  useEffect(() => {
    if (!returnedOrderId) return;
    setActiveTab('onramp');
    paymentService
      .getOnRampOrder(returnedOrderId)
      .then((order) => setReturnedOrder(order))
      .catch(() => undefined);
  }, [returnedOrderId]);

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    if (!lookupOrderId.trim()) return;
    try {
      const ord = await paymentService.getOnRampOrder(lookupOrderId.trim());
      setLookedUpOrder(ord);
    } catch (err) {
      setLookedUpOrder(null);
      setLookupError(err instanceof Error ? err.message : 'Order not found');
    }
  };

  const handleLookupAddressTxs = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    try {
      const txs = await oenexaNodeService.getAddressTransactions(lookupAddress.trim(), 20);
      setAddressTxs(txs);
    } catch (err) {
      setAddressTxs([]);
      setLookupError(err instanceof Error ? err.message : 'Unable to fetch L1 address transactions');
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans pb-[60px] md:pb-0">
      <GlobalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Header & Live Service Telemetry Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1F242D]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF] text-[10px] font-mono font-bold">
                TRI-RAIL PAYMENT SYSTEM
              </span>
              <span className="text-[11px] font-mono text-[#848E9C]">
                ONXC L1 · SEPA Instant ISO 20022 · Card 3DS
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1.5">
              OENEXA Payment Gateway &amp; ONXC On-Ramp
            </h1>
          </div>

          <div
            data-testid="payment-connectivity-strip"
            className="flex flex-wrap items-center gap-2 text-[11px] font-mono"
          >
            <div className="px-3 py-1.5 rounded-xl bg-[#0D1015] border border-[#1F242D] flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${payHealth ? 'bg-[#0ECB81]' : 'bg-amber-400'}`} />
              <span>oenexa-pay: {payHealth ? payHealth.status : 'OFFLINE'}</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-[#0D1015] border border-[#1F242D] flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${nodeStatus?.online ? 'bg-[#0ECB81]' : 'bg-amber-400'}`} />
              <span>
                oenexa-node:{' '}
                {nodeStatus?.online ? `ONLINE (H#${nodeStatus.height ?? 0})` : 'OFFLINE'}
              </span>
            </div>
          </div>
        </div>

        {returnedOrderId && returnedStatus && (
          <div className="p-3.5 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-xs font-mono text-white">
            Checkout callback received for order <strong>{returnedOrderId}</strong> (status:{' '}
            <strong className="text-[#00F0FF]">{returnedStatus}</strong>).
          </div>
        )}

        {/* Primary Tab Switcher */}
        <div role="tablist" className="flex flex-wrap gap-2 border-b border-[#1F242D] pb-3">
          {(
            [
              { id: 'onramp', label: 'Buy ONXC (SEPA / Card)' },
              { id: 'merchant', label: 'Tri-Rail Merchant Gateway' },
              { id: 'lookup', label: 'Order & L1 Tx Explorer' },
            ] as Array<{ id: PaymentTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#00F0FF] text-black'
                  : 'bg-[#0D1015] border border-[#1F242D] text-[#848E9C] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'onramp' && (
          <BuyOnxcPanel
            initialRail={initialRail}
            initialCurrency={initialCurrency}
            initialOrder={returnedOrder}
          />
        )}

        {activeTab === 'merchant' && <MerchantGatewayPanel />}

        {activeTab === 'lookup' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#0D1015] border border-[#1F242D] p-5 space-y-4">
              <h2 className="text-sm font-bold text-white">Track On-Ramp Order</h2>
              <form onSubmit={(e) => void handleLookupOrder(e)} className="flex gap-2">
                <input
                  type="text"
                  aria-label="Order ID Lookup"
                  value={lookupOrderId}
                  onChange={(e) => setLookupOrderId(e.target.value)}
                  placeholder="Enter On-Ramp Order UUID"
                  className="flex-1 bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 text-xs font-mono text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#00F0FF] text-black font-bold text-xs cursor-pointer"
                >
                  Track
                </button>
              </form>
              {lookedUpOrder && (
                <OnRampOrderTracker order={lookedUpOrder} onOrderUpdated={setLookedUpOrder} />
              )}
            </div>

            <div className="rounded-2xl bg-[#0D1015] border border-[#1F242D] p-5 space-y-4">
              <h2 className="text-sm font-bold text-white">Live ONX Layer-1 Address Payments</h2>
              <form onSubmit={(e) => void handleLookupAddressTxs(e)} className="flex gap-2">
                <input
                  type="text"
                  aria-label="ONXC Address Lookup"
                  value={lookupAddress}
                  onChange={(e) => setLookupAddress(e.target.value)}
                  placeholder="0x... ONXC address"
                  className="flex-1 bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2 text-xs font-mono text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0ECB81] text-black font-bold text-xs cursor-pointer"
                >
                  Query L1
                </button>
              </form>
              {lookupError && (
                <div role="alert" className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-[#F6465D] text-xs">
                  {lookupError}
                </div>
              )}
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {addressTxs.map((tx) => (
                  <div
                    key={tx.hash}
                    className="p-3 rounded-xl bg-[#090B0E] border border-[#1F242D] text-xs font-mono space-y-1"
                  >
                    <div className="flex justify-between">
                      <span className={tx.direction === 'INBOUND' ? 'text-[#0ECB81] font-bold' : 'text-[#00F0FF]'}>
                        {tx.direction} · {formatNanoOnxc(tx.amount_nano_onxc)} ONXC
                      </span>
                      <span className="text-[#848E9C]">Block #{tx.block_height} ({tx.confirmations} confs)</span>
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">Tx: {tx.hash}</div>
                    {tx.memo_utf8 && <div className="text-[11px] text-[#00F0FF]">Memo: {tx.memo_utf8}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default BuyOnxcPage;
