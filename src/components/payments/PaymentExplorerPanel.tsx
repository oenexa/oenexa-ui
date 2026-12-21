import React, { useCallback, useEffect, useState } from 'react';
import { Activity, RefreshCw, Search } from 'lucide-react';
import { oenexaNodeService, type OenexaAddressTx } from '../../services/oenexaNodeService';
import {
  formatMinorCurrency,
  formatNanoOnxc,
  formatPaymentError,
  paymentService,
  paymentStatusStyle,
  shortenHex,
  type FriendlyErrorDetails,
} from '../../services/paymentService';
import type { OnRampOrder, OnRampOrderStatus, OnRampReconciliationReport } from '../../services/paymentTypes';
import { L1PaymentProofVerifier } from './L1PaymentProofVerifier';
import { OnRampOrderTracker } from './OnRampOrderTracker';
import { CopyButton, ExplorerTxLink, FriendlyErrorBanner } from './PaymentUiPrimitives';

interface PaymentExplorerPanelProps {
  reconciliation?: OnRampReconciliationReport | null;
}

export const PaymentExplorerPanel: React.FC<PaymentExplorerPanelProps> = ({ reconciliation = null }) => {
  const defaultAddr =
    reconciliation?.onChainTreasury.address &&
    reconciliation.onChainTreasury.address !== '0x0000000000000000000000000000000000000000'
      ? reconciliation.onChainTreasury.address
      : '0x' + 'ab'.repeat(32);

  const [recentOrders, setRecentOrders] = useState<OnRampOrder[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'' | OnRampOrderStatus>('');
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OnRampOrder | null>(null);
  const [orderError, setOrderError] = useState<FriendlyErrorDetails | null>(null);

  const [lookupAddress, setLookupAddress] = useState(defaultAddr);
  const [addressBalance, setAddressBalance] = useState<string | null>(null);
  const [addressTxs, setAddressTxs] = useState<OenexaAddressTx[]>([]);
  const [addressQueried, setAddressQueried] = useState(false);
  const [l1Error, setL1Error] = useState<FriendlyErrorDetails | null>(null);
  const [busy, setBusy] = useState(false);

  const loadRecentOrders = useCallback(async () => {
    try {
      const list = await paymentService.listOnRampOrders({
        ...(orderStatusFilter ? { status: orderStatusFilter } : {}),
        limit: 20,
      });
      setRecentOrders(list);
    } catch {
      // Gateway offline
    }
  }, [orderStatusFilter]);

  useEffect(() => {
    void loadRecentOrders();
  }, [loadRecentOrders]);

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    if (!lookupOrderId.trim()) return;
    try {
      const ord = await paymentService.getOnRampOrder(lookupOrderId.trim());
      setSelectedOrder(ord);
    } catch (err) {
      setSelectedOrder(null);
      setOrderError(formatPaymentError(err));
    }
  };

  const handleLookupAddressTxs = async (e: React.FormEvent) => {
    e.preventDefault();
    setL1Error(null);
    setBusy(true);
    try {
      const addr = lookupAddress.trim();
      const [txs, bal] = await Promise.all([
        oenexaNodeService.getAddressTransactions(addr, 20),
        oenexaNodeService.getBalance(addr).catch(() => null),
      ]);
      setAddressTxs(txs);
      setAddressBalance(bal ? `${bal.balanceOnxc.toFixed(4)} ONXC` : null);
      setAddressQueried(true);
    } catch (err) {
      setAddressTxs([]);
      setAddressBalance(null);
      setL1Error(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[#00F0FF]" />
              <h2 className="text-sm font-bold text-white">Track &amp; Browse On-Ramp Orders</h2>
            </div>
            <button
              type="button"
              onClick={() => void loadRecentOrders()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141923] border border-[#252C3A] text-[11px] text-[#9AA4B2] hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh
            </button>
          </div>

          <form onSubmit={(e) => void handleLookupOrder(e)} className="flex gap-2">
            <input
              type="text"
              aria-label="Order ID Lookup"
              value={lookupOrderId}
              onChange={(e) => setLookupOrderId(e.target.value)}
              placeholder="Paste On-Ramp Order ID to track..."
              className="flex-1 bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 cursor-pointer"
            >
              Track
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {(['', 'AWAITING_PAYMENT', 'DELIVERED', 'MANUAL_REVIEW'] as const).map((st) => (
              <button
                key={st || 'ALL'}
                type="button"
                onClick={() => setOrderStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                  orderStatusFilter === st
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40'
                    : 'bg-[#141923] text-[#848E9C] border border-[#1F2633] hover:text-white'
                }`}
              >
                {st || 'ALL ORDERS'}
              </button>
            ))}
          </div>

          <FriendlyErrorBanner error={orderError} onDismiss={() => setOrderError(null)} />

          {recentOrders.length > 0 ? (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {recentOrders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedOrder(ord)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    selectedOrder?.id === ord.id
                      ? 'bg-[#00F0FF]/10 border-[#00F0FF]/50'
                      : 'bg-[#090C11] border-[#1F2633] hover:border-[#2F394C]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-white font-bold">
                      {formatMinorCurrency(ord.fiatAmountMinor, ord.fiatCurrency)} →{' '}
                      <span className="text-[#00F0FF]">{formatNanoOnxc(ord.onxcAmountNano)} ONXC</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] border ${paymentStatusStyle(ord.status)}`}>
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-[#848E9C] mt-1 flex justify-between">
                    <span>{shortenHex(ord.id, 12, 6)} · {ord.rail}</span>
                    <span>{ord.userId}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs text-[#848E9C] py-5 text-center rounded-xl bg-[#090C11] border border-dashed border-[#1F2633]">
              No recent on-ramp orders matching this filter yet.
            </div>
          )}

          {selectedOrder && <OnRampOrderTracker order={selectedOrder} onOrderUpdated={setSelectedOrder} />}
        </div>

        <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0ECB81]" />
              <h2 className="text-sm font-bold text-white">Live ONX Layer-1 Address Payments</h2>
            </div>
            {addressBalance && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] text-[11px] font-mono font-bold">
                {addressBalance}
              </span>
            )}
          </div>

          <form onSubmit={(e) => void handleLookupAddressTxs(e)} className="flex gap-2">
            <input
              type="text"
              aria-label="ONXC Address Lookup"
              value={lookupAddress}
              onChange={(e) => setLookupAddress(e.target.value)}
              placeholder="0x... ONXC address"
              className="flex-1 bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#0ECB81]"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-[#0ECB81] text-black font-extrabold text-xs hover:bg-emerald-400 cursor-pointer"
            >
              Query L1
            </button>
          </form>

          <FriendlyErrorBanner error={l1Error} onDismiss={() => setL1Error(null)} />

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {addressTxs.length === 0 && addressQueried ? (
              <div className="text-xs text-[#848E9C] py-6 text-center rounded-xl bg-[#090C11] border border-dashed border-[#1F2633]">
                No indexed L1 transfers found for this address yet.
              </div>
            ) : (
              addressTxs.map((tx) => (
                <div
                  key={tx.hash}
                  className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633] text-xs font-mono space-y-1.5"
                >
                  <div className="flex flex-wrap justify-between gap-1">
                    <span className={tx.direction === 'INBOUND' ? 'text-[#0ECB81] font-bold' : 'text-[#00F0FF] font-bold'}>
                      {tx.direction} · {formatNanoOnxc(tx.amount_nano_onxc)} ONXC
                    </span>
                    <span className="text-[#848E9C]">
                      Block #{tx.block_height} ({tx.confirmations} confs)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <ExplorerTxLink txHash={tx.hash} />
                    <CopyButton value={tx.hash} label="Hash" compact />
                  </div>
                  {tx.memo_utf8 && <div className="text-[11px] text-[#00F0FF]">Memo: {tx.memo_utf8}</div>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <L1PaymentProofVerifier defaultRecipient={defaultAddr} />
    </div>
  );
};
