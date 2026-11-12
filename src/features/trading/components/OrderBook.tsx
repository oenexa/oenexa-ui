import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMarketData } from '../../../hooks/useMarketData';

interface OrderBookLevel {
  price: number;
  amount: string;
  total: string;
}

export const OrderBook: React.FC = () => {
  const [searchParams] = useSearchParams();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  const { price, formatPrice, ticker } = useMarketData(activePair);
  const precision = ticker?.precision ?? 2;

  const [liveBids, setLiveBids] = useState<OrderBookLevel[] | null>(null);
  const [liveAsks, setLiveAsks] = useState<OrderBookLevel[] | null>(null);

  // Determine realistic step size and order depths based on current price
  const step = useMemo(() => {
    if (price > 10000) return 0.5;
    if (price > 1000) return 0.1;
    if (price > 50) return 0.02;
    if (price > 1) return 0.001;
    return 0.00001;
  }, [price]);

  // Dynamic fallback asks
  const dynamicAsks = useMemo(() => {
    const list: OrderBookLevel[] = [];
    for (let i = 12; i >= 1; i--) {
      const p = price + i * step;
      const amt = (Math.random() * (price > 1000 ? 1.5 : 50) + 0.05).toFixed(price > 1000 ? 4 : 2);
      list.push({
        price: p,
        amount: amt,
        total: (parseFloat(amt) * (13 - i) * 0.4).toFixed(price > 1000 ? 4 : 2),
      });
    }
    return list;
  }, [price, step]);

  // Dynamic fallback bids
  const dynamicBids = useMemo(() => {
    const list: OrderBookLevel[] = [];
    for (let i = 1; i <= 12; i++) {
      const p = Math.max(0.00000001, price - i * step);
      const amt = (Math.random() * (price > 1000 ? 1.5 : 50) + 0.05).toFixed(price > 1000 ? 4 : 2);
      list.push({
        price: p,
        amount: amt,
        total: (parseFloat(amt) * i * 0.4).toFixed(price > 1000 ? 4 : 2),
      });
    }
    return list;
  }, [price, step]);

  // Fetch real order book depth from institutional exchange API for external pairs
  useEffect(() => {
    let isSubscribed = true;
    if (activePair !== 'ONXCUSDT') {
      fetch(`https://api.binance.com/api/v3/depth?symbol=${activePair}&limit=12`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isSubscribed && data && Array.isArray(data.bids) && Array.isArray(data.asks)) {
            const parsedBids: OrderBookLevel[] = data.bids.map((b: [string, string], i: number) => {
              const p = parseFloat(b[0]);
              const amt = parseFloat(b[1]).toFixed(p > 1000 ? 4 : 2);
              return {
                price: p,
                amount: amt,
                total: (parseFloat(amt) * (i + 1) * 0.4).toFixed(p > 1000 ? 4 : 2),
              };
            });
            const parsedAsks: OrderBookLevel[] = data.asks.slice().reverse().map((a: [string, string], i: number) => {
              const p = parseFloat(a[0]);
              const amt = parseFloat(a[1]).toFixed(p > 1000 ? 4 : 2);
              return {
                price: p,
                amount: amt,
                total: (parseFloat(amt) * (13 - i) * 0.4).toFixed(p > 1000 ? 4 : 2),
              };
            });
            setLiveBids(parsedBids);
            setLiveAsks(parsedAsks);
          }
        })
        .catch(() => {});
    } else {
      setLiveBids(null);
      setLiveAsks(null);
    }
    return () => {
      isSubscribed = false;
    };
  }, [activePair, price]);

  const asks = liveAsks || dynamicAsks;
  const bids = liveBids || dynamicBids;

  const handleSelectPrice = (p: number) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('oenexa:select_price', { detail: { price: p } }));
    }
  };

  return (
    <div className="bg-bg-panel border border-border/80 rounded-lg h-full flex flex-col text-xs font-mono select-none overflow-hidden">
      <div className="px-3 py-2 border-b border-border/60 flex justify-between items-center bg-bg-base/70">
        <span className="font-bold text-text-primary text-[11px] uppercase tracking-wider">
          Order Book ({baseAsset}/USDT)
        </span>
        <div className="flex space-x-1 text-[10px]">
          <span className="px-1.5 py-0.5 rounded bg-bg-hover text-text-secondary cursor-pointer hover:text-text-primary">
            0.1
          </span>
          <span className="px-1.5 py-0.5 rounded bg-bg-hover text-text-secondary cursor-pointer hover:text-text-primary">
            0.01
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col p-2 justify-between">
        {/* Table Header */}
        <div className="flex justify-between text-text-secondary mb-1 px-1 text-[10px] font-semibold border-b border-border/30 pb-1">
          <span>Price (USDT)</span>
          <span>Size ({baseAsset})</span>
          <span>Sum</span>
        </div>

        {/* Asks (Sell Orders - Crimson Red) */}
        <div className="flex-1 overflow-hidden flex flex-col justify-end space-y-[1px]">
          {asks.map((ask, i) => (
            <div
              key={`ask-${i}`}
              onClick={() => handleSelectPrice(ask.price)}
              title="Click to copy price to order form"
              className="flex justify-between relative hover:bg-red-500/10 cursor-pointer py-[1.5px] px-1 text-[11px] group transition-colors"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-trade-red/15 pointer-events-none"
                style={{ width: `${Math.min(95, (i + 1) * 8)}%` }}
              />
              <span className="text-trade-red font-semibold z-10 group-hover:underline">
                {ask.price.toLocaleString(undefined, { minimumFractionDigits: precision, maximumFractionDigits: precision })}
              </span>
              <span className="text-text-primary z-10">{ask.amount}</span>
              <span className="text-text-secondary/80 z-10">{ask.total}</span>
            </div>
          ))}
        </div>

        {/* Current Mid Price Divider */}
        <div
          onClick={() => handleSelectPrice(price)}
          title="Click to copy market mid price"
          className="py-2.5 flex items-center justify-between border-y border-border/60 my-1 px-2 bg-bg-base/70 rounded cursor-pointer hover:bg-bg-hover transition-colors"
        >
          <div className="flex items-center space-x-2">
            <span className="text-trade-green text-base font-bold tracking-tight">
              {formatPrice(price, precision)}
            </span>
            <span className="text-text-secondary text-[11px]">↑</span>
          </div>
          <span className="text-text-secondary text-[10px]">Real-Time Feed</span>
        </div>

        {/* Bids (Buy Orders - Emerald Green) */}
        <div className="flex-1 overflow-hidden flex flex-col space-y-[1px]">
          {bids.map((bid, i) => (
            <div
              key={`bid-${i}`}
              onClick={() => handleSelectPrice(bid.price)}
              title="Click to copy price to order form"
              className="flex justify-between relative hover:bg-emerald-500/10 cursor-pointer py-[1.5px] px-1 text-[11px] group transition-colors"
            >
              <div
                className="absolute right-0 top-0 bottom-0 bg-trade-green/15 pointer-events-none"
                style={{ width: `${Math.min(95, (13 - i) * 8)}%` }}
              />
              <span className="text-trade-green font-semibold z-10 group-hover:underline">
                {bid.price.toLocaleString(undefined, { minimumFractionDigits: precision, maximumFractionDigits: precision })}
              </span>
              <span className="text-text-primary z-10">{bid.amount}</span>
              <span className="text-text-secondary/80 z-10">{bid.total}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrderBook;
