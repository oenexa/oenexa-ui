import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMarketData } from '../../../hooks/useMarketData';
import type { OrderPlacementResponse } from '../../../services/walletService';

interface TradeItem {
  id: string;
  price: number;
  amount: string;
  time: string;
  isBuy: boolean;
  isNew?: boolean;
}

export const RecentTrades: React.FC = () => {
  const [searchParams] = useSearchParams();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  const { price, ticker } = useMarketData(activePair);
  const precision = ticker?.precision ?? 2;

  // Generate dynamic fallback trades around current price
  const initialTrades = useMemo(() => {
    return Array.from({ length: 28 }).map((_, i) => {
      const isBuy = (i * 7) % 3 !== 0;
      const noise = Math.sin(i * 1.5) * (price * 0.0008);
      const p = Math.max(0.00000001, price + noise);
      const amt = (Math.random() * (price > 1000 ? 1.2 : 45) + 0.02).toFixed(price > 1000 ? 4 : 2);
      const time = new Date(Date.now() - i * 3200).toLocaleTimeString([], { hour12: false });
      return { id: `seed-${i}`, price: p, amount: amt, time, isBuy };
    });
  }, [price]);

  const [tradesList, setTradesList] = useState<TradeItem[]>(initialTrades);

  // Sync initial trades when active pair changes
  useEffect(() => {
    setTradesList(initialTrades);
  }, [initialTrades]);

  // Fetch real recent trades from institutional Binance exchange for external pairs
  useEffect(() => {
    let isSubscribed = true;
    if (activePair !== 'ONXCUSDT') {
      fetch(`https://api.binance.com/api/v3/trades?symbol=${activePair}&limit=28`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isSubscribed && Array.isArray(data) && data.length > 0) {
            const realTrades: TradeItem[] = data.map((t: { id: number; price: string; qty: string; time: number; isBuyerMaker: boolean }) => {
              const p = parseFloat(t.price);
              return {
                id: `binance-${t.id}`,
                price: p,
                amount: parseFloat(t.qty).toFixed(p > 1000 ? 4 : 2),
                time: new Date(t.time).toLocaleTimeString([], { hour12: false }),
                isBuy: !t.isBuyerMaker,
              };
            }).reverse();
            setTradesList(realTrades);
          }
        })
        .catch(() => {});
    }
    return () => {
      isSubscribed = false;
    };
  }, [activePair]);

  // Listen to live executed orders on OENEXA and prepend to stream
  useEffect(() => {
    const handleOrderPlaced = (e: Event) => {
      const customEvent = e as CustomEvent<OrderPlacementResponse>;
      const order = customEvent.detail;
      if (order && order.asset.toUpperCase() === activePair) {
        const newTrade: TradeItem = {
          id: order.orderId,
          price: order.price,
          amount: order.amount.toFixed(price > 1000 ? 4 : 2),
          time: new Date(order.timestamp).toLocaleTimeString([], { hour12: false }),
          isBuy: order.side === 'buy',
          isNew: true,
        };
        setTradesList((prev) => [newTrade, ...prev.slice(0, 27)]);
      }
    };

    window.addEventListener('oenexa:order_placed', handleOrderPlaced);
    return () => {
      window.removeEventListener('oenexa:order_placed', handleOrderPlaced);
    };
  }, [activePair, price]);

  return (
    <div className="bg-bg-panel border border-border/80 rounded-lg h-full flex flex-col text-xs font-mono select-none overflow-hidden">
      <div className="px-3 py-2 border-b border-border/60 bg-bg-base/70 flex justify-between items-center">
        <span className="font-bold text-text-primary text-[11px] uppercase tracking-wider">
          Market Trades ({baseAsset}/USDT)
        </span>
        <span className="text-[10px] text-trade-green font-semibold">● Realtime Live Feed</span>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col p-2">
        <div className="flex justify-between text-text-secondary mb-1 px-1 text-[10px] font-semibold border-b border-border/30 pb-1">
          <span>Price (USDT)</span>
          <span>Size ({baseAsset})</span>
          <span>Time</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-[2px] pr-1">
          {tradesList.map((trade) => (
            <div
              key={trade.id}
              className={`flex justify-between hover:bg-bg-hover py-[1.5px] px-1 text-[11px] rounded transition-all duration-300 ${
                trade.isNew ? 'bg-brand-yellow/15 animate-pulse' : ''
              }`}
            >
              <span className={`font-semibold ${trade.isBuy ? 'text-trade-green' : 'text-trade-red'}`}>
                {trade.price.toLocaleString(undefined, {
                  minimumFractionDigits: precision,
                  maximumFractionDigits: precision,
                })}
              </span>
              <span className="text-text-primary">{trade.amount}</span>
              <span className="text-text-secondary/70 text-[10px]">{trade.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentTrades;
