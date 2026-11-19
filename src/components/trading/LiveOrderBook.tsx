import React from 'react';
import type { OrderBookLevel } from '../../services/marketTypes';

interface OrderBookProps {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  onSelectPrice: (price: number) => void;
  livePrice: number;
}

export const LiveOrderBook: React.FC<OrderBookProps> = ({
  bids,
  asks,
  onSelectPrice,
  livePrice,
}) => {
  const maxAskTotal = Math.max(...asks.map((a) => a.total), 1);
  const maxBidTotal = Math.max(...bids.map((b) => b.total), 1);

  return (
    <div className="w-64 bg-[#0D1015] border-r border-[#1F242D] flex flex-col h-full text-xs font-mono select-none">
      {/* Header */}
      <div className="h-10 px-3 border-b border-[#1F242D] flex items-center justify-between text-[#848E9C] text-[11px] font-bold bg-[#090B0E]">
        <span>Price (USDT)</span>
        <span>Size</span>
        <span>Total</span>
      </div>

      {/* Asks (Sells) Top */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end p-1 space-y-0.5">
        {asks.slice(0, 10).reverse().map((ask, idx) => {
          const depthPct = Math.min(100, (ask.total / maxAskTotal) * 100);
          return (
            <button
              key={`ask-${idx}`}
              type="button"
              onClick={() => onSelectPrice(ask.price)}
              className="w-full relative flex items-center justify-between px-2 py-0.5 hover:bg-[#141820] rounded text-[11px] text-left tabular-nums cursor-pointer"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-[#F6465D]/15 rounded-r pointer-events-none"
                style={{ width: `${depthPct}%` }}
              />
              <span className="text-[#F6465D] relative z-10 font-bold">{ask.price.toFixed(2)}</span>
              <span className="text-slate-300 relative z-10">{ask.amount.toFixed(4)}</span>
              <span className="text-[#848E9C] relative z-10">{ask.total.toFixed(2)}</span>
            </button>
          );
        })}
      </div>

      {/* Mid Market Spread Ticker */}
      <div className="py-2 px-3 border-y border-[#1F242D] bg-[#141820] flex items-center justify-between">
        <span className="text-sm font-bold text-white tabular-nums">${livePrice.toFixed(2)}</span>
        <span className="text-[10px] text-[#0ECB81] font-semibold">Live Depth</span>
      </div>

      {/* Bids (Buys) Bottom */}
      <div className="flex-1 overflow-hidden flex flex-col p-1 space-y-0.5">
        {bids.slice(0, 10).map((bid, idx) => {
          const depthPct = Math.min(100, (bid.total / maxBidTotal) * 100);
          return (
            <button
              key={`bid-${idx}`}
              type="button"
              onClick={() => onSelectPrice(bid.price)}
              className="w-full relative flex items-center justify-between px-2 py-0.5 hover:bg-[#141820] rounded text-[11px] text-left tabular-nums cursor-pointer"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-[#0ECB81]/15 rounded-r pointer-events-none"
                style={{ width: `${depthPct}%` }}
              />
              <span className="text-[#0ECB81] relative z-10 font-bold">{bid.price.toFixed(2)}</span>
              <span className="text-slate-300 relative z-10">{bid.amount.toFixed(4)}</span>
              <span className="text-[#848E9C] relative z-10">{bid.total.toFixed(2)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LiveOrderBook;
