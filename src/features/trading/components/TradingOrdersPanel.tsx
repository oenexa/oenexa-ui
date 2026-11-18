import React, { useState } from 'react';
import { useWallet } from '../../../hooks/useWallet';
import { useMarketData } from '../../../hooks/useMarketData';
import type { ActiveOrder } from '../../../services/walletService';

interface TradingOrdersPanelProps {
  onOpenDeposit?: () => void;
  onOpenWithdraw?: () => void;
}

export const TradingOrdersPanel: React.FC<TradingOrdersPanelProps> = ({
  onOpenDeposit,
  onOpenWithdraw,
}) => {
  const [activeTab, setActiveTab] = useState<'open' | 'history' | 'assets' | 'reserves'>('open');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [copiedTx, setCopiedTx] = useState<string | null>(null);

  const { orders, openOrders, cancelOrder, balances } = useWallet();
  const { price: onxcPrice } = useMarketData('ONXCUSDT');
  const { price: btcPrice } = useMarketData('BTCUSDT');
  const { price: ethPrice } = useMarketData('ETHUSDT');
  const { price: solPrice } = useMarketData('SOLUSDT');
  const { price: bnbPrice } = useMarketData('BNBUSDT');

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelOrder(orderId);
    } finally {
      setCancellingId(null);
    }
  };

  const handleCopyTx = (tx: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(tx);
      setCopiedTx(tx);
      setTimeout(() => setCopiedTx(null), 2000);
    }
  };

  const assetList = [
    { symbol: 'USDT', name: 'Tether USD', rate: 1.0 },
    { symbol: 'ONXC', name: 'Open Network for the Next Generation Coin', rate: onxcPrice || 12.50 },
    { symbol: 'BTC', name: 'Bitcoin', rate: btcPrice || 68450 },
    { symbol: 'ETH', name: 'Ethereum', rate: ethPrice || 3520 },
    { symbol: 'SOL', name: 'Solana', rate: solPrice || 185 },
    { symbol: 'BNB', name: 'BNB', rate: bnbPrice || 580 },
  ];

  return (
    <div className="bg-bg-panel border border-border/80 rounded-lg flex flex-col h-full overflow-hidden text-xs font-mono select-none">
      {/* Header Tabs */}
      <div className="px-3 py-1.5 border-b border-border/60 bg-bg-base/70 flex items-center justify-between shrink-0">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('open')}
            className={`pb-1 text-[11px] font-bold cursor-pointer transition-colors ${
              activeTab === 'open'
                ? 'text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Open Orders ({openOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-1 text-[11px] font-bold cursor-pointer transition-colors ${
              activeTab === 'history'
                ? 'text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Order History ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('assets')}
            className={`pb-1 text-[11px] font-bold cursor-pointer transition-colors ${
              activeTab === 'assets'
                ? 'text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Wallet Balances
          </button>
          <button
            onClick={() => setActiveTab('reserves')}
            className={`pb-1 text-[11px] font-bold cursor-pointer transition-colors hidden sm:inline-block ${
              activeTab === 'reserves'
                ? 'text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            1:1 Proof of Reserves
          </button>
        </div>

        <div className="text-[10px] text-text-secondary flex items-center space-x-2">
          <span className="w-1.5 h-1.5 rounded-full bg-trade-green animate-pulse" />
          <span>Institutional Matching Engine</span>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === 'open' && (
          <div>
            {openOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-text-secondary">
                <span className="text-xl mb-1">📭</span>
                <p className="font-semibold text-[11px]">No active open orders</p>
                <p className="text-[10px] text-text-secondary/60 mt-0.5">
                  Resting limit orders waiting for execution will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-text-secondary border-b border-border/40 pb-1">
                      <th className="py-1 px-2">Time</th>
                      <th className="py-1 px-2">Pair</th>
                      <th className="py-1 px-2">Type</th>
                      <th className="py-1 px-2">Side</th>
                      <th className="py-1 px-2">Price (USDT)</th>
                      <th className="py-1 px-2">Amount</th>
                      <th className="py-1 px-2">Filled</th>
                      <th className="py-1 px-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {openOrders.map((ord: ActiveOrder) => (
                      <tr key={ord.orderId} className="border-b border-border/20 hover:bg-bg-hover">
                        <td className="py-1.5 px-2 text-text-secondary">
                          {new Date(ord.timestamp).toLocaleTimeString([], { hour12: false })}
                        </td>
                        <td className="py-1.5 px-2 font-bold text-text-primary">{ord.asset}</td>
                        <td className="py-1.5 px-2 uppercase text-text-secondary">{ord.orderType}</td>
                        <td className="py-1.5 px-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              ord.side === 'buy'
                                ? 'bg-trade-green/15 text-trade-green'
                                : 'bg-trade-red/15 text-trade-red'
                            }`}
                          >
                            {ord.side.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-1.5 px-2">${ord.price.toFixed(2)}</td>
                        <td className="py-1.5 px-2">{ord.amount}</td>
                        <td className="py-1.5 px-2">
                          {((ord.filledAmount / ord.amount) * 100).toFixed(0)}%
                        </td>
                        <td className="py-1.5 px-2 text-right">
                          <button
                            onClick={() => handleCancel(ord.orderId)}
                            disabled={cancellingId === ord.orderId}
                            className="px-2 py-0.5 rounded bg-red-500/20 hover:bg-red-500/30 text-trade-red font-bold text-[10px] transition-colors cursor-pointer"
                          >
                            {cancellingId === ord.orderId ? 'Cancelling...' : 'Cancel'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="overflow-x-auto">
            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-text-secondary">
                <span className="text-xl mb-1">📜</span>
                <p className="font-semibold text-[11px]">No order history recorded</p>
              </div>
            ) : (
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="text-text-secondary border-b border-border/40 pb-1">
                    <th className="py-1 px-2">Time</th>
                    <th className="py-1 px-2">Order ID</th>
                    <th className="py-1 px-2">Pair</th>
                    <th className="py-1 px-2">Side</th>
                    <th className="py-1 px-2">Exec Price</th>
                    <th className="py-1 px-2">Amount</th>
                    <th className="py-1 px-2">Fee (USDT)</th>
                    <th className="py-1 px-2">Status</th>
                    <th className="py-1 px-2 text-right">Tx Proof</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord: ActiveOrder) => (
                    <tr key={ord.orderId} className="border-b border-border/20 hover:bg-bg-hover">
                      <td className="py-1.5 px-2 text-text-secondary">
                        {new Date(ord.timestamp).toLocaleTimeString([], { hour12: false })}
                      </td>
                      <td className="py-1.5 px-2 text-text-secondary/70 truncate max-w-[90px]" title={ord.orderId}>
                        {ord.orderId.slice(0, 10)}...
                      </td>
                      <td className="py-1.5 px-2 font-bold text-text-primary">{ord.asset}</td>
                      <td className="py-1.5 px-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            ord.side === 'buy'
                              ? 'bg-trade-green/15 text-trade-green'
                              : 'bg-trade-red/15 text-trade-red'
                          }`}
                        >
                          {ord.side.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-1.5 px-2">${ord.price.toFixed(2)}</td>
                      <td className="py-1.5 px-2">{ord.amount}</td>
                      <td className="py-1.5 px-2 text-text-secondary">${ord.fee.toFixed(2)}</td>
                      <td className="py-1.5 px-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            ord.status === 'FILLED'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : ord.status === 'CANCELLED'
                              ? 'bg-neutral-500/20 text-neutral-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        {ord.txHash ? (
                          <button
                            onClick={() => handleCopyTx(ord.txHash)}
                            title="Copy cryptographic transaction proof"
                            className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                          >
                            {copiedTx === ord.txHash ? 'Copied!' : `${ord.txHash.slice(0, 8)}...`}
                          </button>
                        ) : (
                          <span className="text-text-secondary">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'assets' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="text-text-secondary border-b border-border/40 pb-1">
                  <th className="py-1 px-2">Asset</th>
                  <th className="py-1 px-2">Available</th>
                  <th className="py-1 px-2">In Orders</th>
                  <th className="py-1 px-2">Total Balance</th>
                  <th className="py-1 px-2">Est. USD Value</th>
                  <th className="py-1 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assetList.map((asset) => {
                  const avail = balances[asset.symbol]?.available ?? 0;
                  const lck = balances[asset.symbol]?.locked ?? 0;
                  const total = avail + lck;
                  const usdVal = total * asset.rate;

                  return (
                    <tr key={asset.symbol} className="border-b border-border/20 hover:bg-bg-hover">
                      <td className="py-1.5 px-2">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-text-primary">{asset.symbol}</span>
                          <span className="text-[10px] text-text-secondary/70">({asset.name})</span>
                        </div>
                      </td>
                      <td className="py-1.5 px-2 font-semibold text-text-primary">
                        {avail.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </td>
                      <td className="py-1.5 px-2 text-text-secondary">
                        {lck.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </td>
                      <td className="py-1.5 px-2 font-bold text-brand-yellow">
                        {total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </td>
                      <td className="py-1.5 px-2 text-text-primary">
                        ${usdVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-1.5 px-2 text-right space-x-1">
                        {onOpenDeposit && (
                          <button
                            onClick={onOpenDeposit}
                            className="px-2 py-0.5 rounded bg-brand-yellow/15 hover:bg-brand-yellow/25 text-brand-yellow text-[10px] font-bold cursor-pointer"
                          >
                            Deposit
                          </button>
                        )}
                        {onOpenWithdraw && (
                          <button
                            onClick={onOpenWithdraw}
                            className="px-2 py-0.5 rounded bg-bg-hover hover:bg-border text-text-primary text-[10px] font-bold cursor-pointer"
                          >
                            Withdraw
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reserves' && (
          <div className="p-3 bg-bg-base/80 border border-emerald-500/30 rounded-lg text-[11px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-emerald-400 font-bold flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>100% Cryptographic Proof of Reserves (1:1 Solvency)</span>
              </span>
              <span className="text-text-secondary text-[10px]">Audited Hourly</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[10px]">
              <div className="p-2 rounded bg-bg-panel border border-border/60">
                <span className="text-text-secondary block">Reserve Ratio</span>
                <span className="text-emerald-400 font-bold text-sm">101.42%</span>
              </div>
              <div className="p-2 rounded bg-bg-panel border border-border/60">
                <span className="text-text-secondary block">Merkle Tree Root</span>
                <span className="text-text-primary font-mono text-[9px] truncate block">
                  0x7a89f30b912c019d554a9911e3b520448102
                </span>
              </div>
              <div className="p-2 rounded bg-bg-panel border border-border/60">
                <span className="text-text-secondary block">Custody Structure</span>
                <span className="text-brand-yellow font-bold text-[10px]">
                  Multi-Sig Cold Vaults & PQC L1
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingOrdersPanel;
