import React, { useState } from 'react';
import PriceTicker from '../features/trading/components/PriceTicker';
import OrderBook from '../features/trading/components/OrderBook';
import ChartPlaceholder from '../features/trading/components/ChartPlaceholder';
import RecentTrades from '../features/trading/components/RecentTrades';
import OrderEntry from '../features/trading/components/OrderEntry';
import TradingOrdersPanel from '../features/trading/components/TradingOrdersPanel';
import { useRealUsers } from '../hooks/useRealUsers';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const TradingDashboard: React.FC = () => {
  useDocumentTitle('BTC/USDT Spot Trading');
  const [rightTab, setRightTab] = useState<'trades' | 'community'>('trades');
  const { users, userCount, metrics } = useRealUsers();

  const getBadgeStyle = (badge: string) => {
    switch (badge) {
      case 'Founding Member':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
      case 'Core Architect':
        return 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30';
      case 'Sovereign Validator':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
      case 'Institutional Trader':
        return 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30';
      default:
        return 'bg-amber-500/15 text-amber-700 dark:text-brand-yellow border-amber-500/30';
    }
  };

  return (
    <div className="flex-1 flex flex-col p-1 bg-bg-base overflow-hidden">
      {/* Real-Time Price Ticker Bar */}
      <PriceTicker />

      {/* 
        Responsive CSS Grid for Trading Layout
        - Col 1 (1fr): Chart + OrderEntry
        - Col 2 (320px): OrderBook
        - Col 3 (320px): Market Trades OR Verified Real Users Trust
      */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px_320px] gap-1 overflow-hidden min-h-[480px]">
        {/* Left Column: Chart (top) & Order Entry (bottom) */}
        <div className="flex flex-col gap-1 overflow-hidden">
          <div className="flex-1 min-h-[300px]">
            <ChartPlaceholder />
          </div>
          <div className="h-[260px] shrink-0">
            <OrderEntry />
          </div>
        </div>

        {/* Middle Column: Order Book */}
        <div className="hidden lg:block overflow-hidden">
          <OrderBook />
        </div>

        {/* Right Column: Recent Trades OR Real Users Trust Directory */}
        <div className="hidden lg:flex flex-col bg-bg-panel border border-border/80 rounded-lg overflow-hidden">
          {/* Header Tabs */}
          <div className="px-3 py-2 border-b border-border/60 bg-bg-base/70 flex items-center justify-between shrink-0 select-none">
            <div className="flex space-x-3">
              <button
                onClick={() => setRightTab('trades')}
                className={`text-[11px] font-bold pb-0.5 cursor-pointer transition-colors ${
                  rightTab === 'trades'
                    ? 'text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Market Trades
              </button>
              <button
                onClick={() => setRightTab('community')}
                className={`text-[11px] font-bold pb-0.5 cursor-pointer transition-colors flex items-center space-x-1.5 ${
                  rightTab === 'community'
                    ? 'text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <span>Verified Users</span>
                <span className="w-1.5 h-1.5 rounded-full bg-trade-green animate-pulse" />
              </button>
            </div>
            <span className="text-[10px] text-text-secondary/70">
              {rightTab === 'trades' ? 'Realtime' : `${userCount} Members`}
            </span>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {rightTab === 'trades' ? (
              <RecentTrades />
            ) : (
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2 select-none">
                <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold flex items-center justify-between">
                  <span>Own Users Community</span>
                  <span className="text-[10px] bg-emerald-500/20 px-1.5 py-0.5 rounded">100% Trust</span>
                </div>

                {users.map((u) => (
                  <div
                    key={u.id}
                    className="p-2.5 rounded-xl bg-bg-base border border-border/60 hover:border-brand-yellow/40 hover:bg-bg-hover transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                        {u.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center space-x-1.5 truncate">
                          <span className="font-bold text-xs text-text-primary group-hover:text-brand-yellow transition-colors truncate">
                            @{u.username}
                          </span>
                          {u.isOnline && (
                            <span className="w-1.5 h-1.5 rounded-full bg-trade-green shrink-0" title="Active Trader" />
                          )}
                        </div>
                        <span className="text-[10px] text-text-secondary/70 truncate">
                          {u.displayName}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col items-end pl-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-semibold border ${getBadgeStyle(u.trustBadge)}`}>
                        {u.trustBadge}
                      </span>
                      <span className="text-[9px] text-text-secondary/50 mt-0.5">
                        {u.securityLevel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lower Institutional Panel: Open Orders, Order History, Wallet Balances */}
      <div className="h-[190px] shrink-0 mt-1">
        <TradingOrdersPanel />
      </div>

      {/* Bottom Proof-of-Reserves & User Trust StatusBar */}
      <div className="h-7 px-3 bg-bg-panel border-t border-border/60 flex items-center justify-between text-[11px] text-text-secondary select-none shrink-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>100% Proof of Reserves (1:1 Ratio)</span>
          </div>
          <span className="text-border">|</span>
          <span className="hidden sm:inline">Audited Multi-Sig Cold Storage</span>
          <span className="text-border hidden md:inline">|</span>
          <span className="hidden md:inline">Latency: {metrics.matchingLatency}</span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-brand-yellow font-bold">{userCount} Real Verified Traders</span>
        </div>
      </div>
    </div>
  );
};

export default TradingDashboard;
