import React from 'react';
import type { RecentTradeItem } from '../../services/marketTypes';

interface TradesProps {
  trades: RecentTradeItem[];
}

export const RecentTrades: React.FC<TradesProps> = ({ trades }) => {
  return (
    <div className="w-56 bg-[#0D1015] border-r border-[#1F242D] flex flex-col h-full text-xs font-mono select-none">
      {/* Header */}
      <div className="h-10 px-3 border-b border-[#1F242D] flex items-center justify-between text-[#848E9C] text-[11px] font-bold bg-[#090B0E]">
        <span>Price</span>
        <span>Amount</span>
        <span>Time</span>
      </div>

      {/* Trades Tape */}
      <div className="flex-1 overflow-y-auto p-1 space-y-1">
        {trades.slice(0, 20).map((t) => {
          const isBuy = t.side === 'buy';
          const timeStr = new Date(t.time).toLocaleTimeString([], { hour12: false });

          return (
            <div
              key={t.id}
              className="flex items-center justify-between px-2 py-0.5 rounded text-[11px] tabular-nums"
            >
              <span className={`font-semibold ${isBuy ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                {t.price.toFixed(2)}
              </span>
              <span className="text-slate-300">{t.amount.toFixed(4)}</span>
              <span className="text-[#848E9C] text-[10px]">{timeStr}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentTrades;
