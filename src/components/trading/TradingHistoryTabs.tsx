import React, { useState, useEffect } from 'react';
import { paperTradingService } from '../../services/paperTradingService';
import type { PaperOrder, PortfolioBalance } from '../../services/marketTypes';

export const TradingHistoryTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'open' | 'history' | 'balances'>('open');
  const [orders, setOrders] = useState<PaperOrder[]>([]);
  const [balances, setBalances] = useState<PortfolioBalance[]>([]);

  useEffect(() => {
    const update = () => {
      setOrders(paperTradingService.getOrders());
      setBalances(paperTradingService.getBalances());
    };
    update();
    const unsub = paperTradingService.subscribe(update);
    return () => unsub();
  }, []);

  const openOrders = orders.filter((o) => o.status === 'open');
  const orderHistory = orders.filter((o) => o.status !== 'open');

  const handleCancel = (id: string) => {
    paperTradingService.cancelOrder(id);
  };

  return (
    <div className="h-56 bg-[#0D1015] border-t border-[#1F242D] flex flex-col text-xs font-mono select-none">
      {/* Tabs Header */}
      <div className="h-9 px-3 sm:px-4 border-b border-[#1F242D] bg-[#090B0E] flex items-center space-x-4 sm:space-x-6 text-xs overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('open')}
          className={`py-2 transition-colors flex items-center gap-1.5 font-bold whitespace-nowrap ${
            activeTab === 'open' ? 'text-[#00F0FF] border-b-2 border-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          <span>Open Orders</span>
          <span className="px-1.5 py-0.2 rounded-full bg-[#1F242D] text-[10px] text-white">
            {openOrders.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`py-2 transition-colors font-bold whitespace-nowrap ${
            activeTab === 'history' ? 'text-[#00F0FF] border-b-2 border-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          Order History ({orderHistory.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('balances')}
          className={`py-2 transition-colors font-bold whitespace-nowrap ${
            activeTab === 'balances' ? 'text-[#00F0FF] border-b-2 border-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          Account Balances
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'open' && (
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#848E9C] border-b border-[#1F242D]/40 pb-2 text-[10px]">
                <th>Time</th>
                <th>Pair</th>
                <th>Type</th>
                <th>Side</th>
                <th>Price</th>
                <th>Amount</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F242D]/30">
              {openOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-[#848E9C]">
                    Zero open limit orders.
                  </td>
                </tr>
              ) : (
                openOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#141820]">
                    <td className="py-1.5 text-[#848E9C] text-[10px]">
                      {new Date(o.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="py-1.5 font-bold text-white">{o.pair}</td>
                    <td className="py-1.5 uppercase">{o.type}</td>
                    <td className={`py-1.5 font-bold ${o.side === 'buy' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                      {o.side.toUpperCase()}
                    </td>
                    <td className="py-1.5 font-mono tabular-nums">${o.price.toFixed(2)}</td>
                    <td className="py-1.5 font-mono tabular-nums">{o.amount.toFixed(4)}</td>
                    <td className="py-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleCancel(o.id)}
                        className="px-2 py-0.5 rounded bg-red-950/60 border border-red-500/40 text-red-400 hover:bg-red-900 text-[10px]"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'history' && (
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#848E9C] border-b border-[#1F242D]/40 pb-2 text-[10px]">
                <th>Time</th>
                <th>Pair</th>
                <th>Type</th>
                <th>Side</th>
                <th>Price</th>
                <th>Filled Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F242D]/30">
              {orderHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-[#848E9C]">
                    Zero order executions in log.
                  </td>
                </tr>
              ) : (
                orderHistory.map((o) => (
                  <tr key={o.id} className="hover:bg-[#141820]">
                    <td className="py-1.5 text-[#848E9C] text-[10px]">
                      {new Date(o.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="py-1.5 font-bold text-white">{o.pair}</td>
                    <td className="py-1.5 uppercase">{o.type}</td>
                    <td className={`py-1.5 font-bold ${o.side === 'buy' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                      {o.side.toUpperCase()}
                    </td>
                    <td className="py-1.5 font-mono tabular-nums">${o.price.toFixed(2)}</td>
                    <td className="py-1.5 font-mono tabular-nums">{o.filled.toFixed(4)}</td>
                    <td className="py-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          o.status === 'filled' ? 'bg-[#0ECB81]/15 text-[#0ECB81]' : 'bg-[#848E9C]/20 text-[#848E9C]'
                        }`}
                      >
                        {o.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'balances' && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {balances.map((b) => (
              <div key={b.symbol} className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D]">
                <div className="text-[10px] text-[#848E9C] uppercase">{b.symbol} Asset</div>
                <div className="text-sm font-bold text-white mt-1 tabular-nums">
                  {b.free.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </div>
                {b.locked > 0 && (
                  <div className="text-[10px] text-amber-400 mt-0.5">
                    Locked: {b.locked.toFixed(4)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingHistoryTabs;
