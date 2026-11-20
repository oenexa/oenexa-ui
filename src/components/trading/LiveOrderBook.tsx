import React from 'react';
import type { OrderBookLevel } from '../../services/marketTypes';

interface OrderBookProps {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  onSelectPrice: (price: number) => void;
  livePrice: number;
  compact?: boolean;
}

export const LiveOrderBook: React.FC<OrderBookProps> = ({
  bids,
  asks,
  onSelectPrice,
  livePrice,
  compact = false,
}) => {
  const maxAskTotal = Math.max(...asks.map((a) => a.total), 1);
  const maxBidTotal = Math.max(...bids.map((b) => b.total), 1);

  const displayCount = compact ? 7 : 10;
  const visibleAsks = asks.slice(0, displayCount).reverse();
  const visibleBids = bids.slice(0, displayCount);

  return (
    <div
      className={`w-full ${
        compact ? 'p-1' : 'lg:w-64 border-r border-[#1F242D]'
      } bg-[#0D1015] flex flex-col h-full text-xs font-mono select-none`}
    >
      {/* Header */}
      <div className="h-8 sm:h-10 px-2 sm:px-3 border-b border-[#1F242D] flex items-center justify-between text-[#848E9C] text-[10px] sm:text-[11px] font-bold bg-[#090B0E]">
        <span>Price</span>
        <span>Size</span>
        <span className={compact ? 'hidden min-[480px]:inline' : ''}>Total</span>
      </div>

      {/* Asks (Sells) Top */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end p-0.5 sm:p-1 space-y-0.5">
        {visibleAsks.map((ask, idx) => {
          const depthPct = Math.min(100, (ask.total / maxAskTotal) * 100);
          return (
            <button
              key={`ask-${idx}`}
              type="button"
              onClick={() => onSelectPrice(ask.price)}
              className="w-full relative flex items-center justify-between px-1.5 sm:px-2 py-0.5 hover:bg-[#141820] rounded text-[10px] sm:text-[11px] text-left tabular-nums cursor-pointer"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-[#F6465D]/15 rounded-r pointer-events-none"
                style={{ width: `${depthPct}%` }}
              />
              <span className="text-[#F6465D] relative z-10 font-bold">{ask.price.toFixed(2)}</span>
              <span className="text-slate-300 relative z-10">{ask.amount.toFixed(compact ? 3 : 4)}</span>
              <span className={`text-[#848E9C] relative z-10 ${compact ? 'hidden min-[480px]:inline' : ''}`}>
                {ask.total.toFixed(2)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mid Market Spread Ticker */}
      <div className="py-1 sm:py-2 px-2 sm:px-3 border-y border-[#1F242D] bg-[#141820] flex items-center justify-between">
        <span className="text-xs sm:text-sm font-bold text-white tabular-nums">${livePrice.toFixed(2)}</span>
        <span className="text-[9px] sm:text-[10px] text-[#0ECB81] font-semibold">Spread</span>
      </div>

      {/* Bids (Buys) Bottom */}
      <div className="flex-1 overflow-hidden flex flex-col p-0.5 sm:p-1 space-y-0.5">
        {visibleBids.map((bid, idx) => {
          const depthPct = Math.min(100, (bid.total / maxBidTotal) * 100);
          return (
            <button
              key={`bid-${idx}`}
              type="button"
              onClick={() => onSelectPrice(bid.price)}
              className="w-full relative flex items-center justify-between px-1.5 sm:px-2 py-0.5 hover:bg-[#141820] rounded text-[10px] sm:text-[11px] text-left tabular-nums cursor-pointer"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-[#0ECB81]/15 rounded-r pointer-events-none"
                style={{ width: `${depthPct}%` }}
              />
              <span className="text-[#0ECB81] relative z-10 font-bold">{bid.price.toFixed(2)}</span>
              <span className="text-slate-300 relative z-10">{bid.amount.toFixed(compact ? 3 : 4)}</span>
              <span className={`text-[#848E9C] relative z-10 ${compact ? 'hidden min-[480px]:inline' : ''}`}>
                {bid.total.toFixed(2)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LiveOrderBook;
