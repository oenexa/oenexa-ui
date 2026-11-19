import React, { useState, useEffect } from 'react';
import { paperTradingService } from '../../services/paperTradingService';

interface OrderPanelProps {
  pair: string;
  selectedPrice?: number;
  livePrice: number;
}

export const OrderExecutionPanel: React.FC<OrderPanelProps> = ({
  pair,
  selectedPrice,
  livePrice,
}) => {
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [type, setType] = useState<'limit' | 'market'>('limit');
  const [price, setPrice] = useState<string>(livePrice ? String(livePrice) : '60000');
  const [amount, setAmount] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const [base, quote] = pair.split(/[_/]/).map((s) => s.toUpperCase());

  // Listen to balance updates
  const [availableQuote, setAvailableQuote] = useState(0);
  const [availableBase, setAvailableBase] = useState(0);

  useEffect(() => {
    const update = () => {
      setAvailableQuote(paperTradingService.getAvailableBalance(quote || 'USDT'));
      setAvailableBase(paperTradingService.getAvailableBalance(base || 'BTC'));
    };
    update();
    const unsub = paperTradingService.subscribe(update);
    return () => unsub();
  }, [base, quote]);

  // When selectedPrice from orderbook changes, populate price
  useEffect(() => {
    if (selectedPrice && type === 'limit') {
      setPrice(String(selectedPrice));
    }
  }, [selectedPrice, type]);

  const handlePercentage = (pct: number) => {
    const effectivePrice = type === 'market' ? livePrice : parseFloat(price) || livePrice;
    if (effectivePrice <= 0) return;

    if (side === 'buy') {
      const budget = availableQuote * (pct / 100);
      const calculatedAmount = budget / effectivePrice;
      setAmount(calculatedAmount.toFixed(4));
    } else {
      const calculatedAmount = availableBase * (pct / 100);
      setAmount(calculatedAmount.toFixed(4));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = type === 'market' ? livePrice : parseFloat(price);
    const numAmount = parseFloat(amount);

    if (!numPrice || numPrice <= 0) {
      setStatusMessage({ text: 'Please enter a valid price.', isError: true });
      return;
    }
    if (!numAmount || numAmount <= 0) {
      setStatusMessage({ text: 'Please enter a valid amount.', isError: true });
      return;
    }

    const result = paperTradingService.submitOrder({
      pair: `${base}/${quote}`,
      side,
      type,
      price: numPrice,
      amount: numAmount,
    });

    if (result.success) {
      setStatusMessage({ text: result.message, isError: false });
      setAmount('');
      setTimeout(() => setStatusMessage(null), 4000);
    } else {
      setStatusMessage({ text: result.message, isError: true });
    }
  };

  const totalCost = (parseFloat(amount) || 0) * (type === 'market' ? livePrice : parseFloat(price) || 0);

  return (
    <div className="w-80 bg-[#0D1015] flex flex-col h-full text-xs font-mono p-4 border-l border-[#1F242D] select-none">
      {/* Side Tabs */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          type="button"
          onClick={() => setSide('buy')}
          className={`py-2 rounded-lg font-bold transition-colors ${
            side === 'buy' ? 'bg-[#0ECB81] text-black shadow-md' : 'bg-[#141820] text-[#848E9C] hover:text-white'
          }`}
        >
          Buy {base}
        </button>
        <button
          type="button"
          onClick={() => setSide('sell')}
          className={`py-2 rounded-lg font-bold transition-colors ${
            side === 'sell' ? 'bg-[#F6465D] text-white shadow-md' : 'bg-[#141820] text-[#848E9C] hover:text-white'
          }`}
        >
          Sell {base}
        </button>
      </div>

      {/* Order Type Toggle */}
      <div className="flex items-center space-x-2 mb-4 bg-[#141820] p-0.5 rounded-lg border border-[#1F242D]">
        <button
          type="button"
          onClick={() => setType('limit')}
          className={`flex-1 py-1 rounded text-center font-bold ${
            type === 'limit' ? 'bg-[#1F242D] text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          Limit
        </button>
        <button
          type="button"
          onClick={() => setType('market')}
          className={`flex-1 py-1 rounded text-center font-bold ${
            type === 'market' ? 'bg-[#1F242D] text-[#00F0FF]' : 'text-[#848E9C] hover:text-white'
          }`}
        >
          Market
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Price Input (if limit) */}
          {type === 'limit' && (
            <div>
              <div className="flex justify-between text-[11px] text-[#848E9C] mb-1">
                <span>Price</span>
                <span>{quote}</span>
              </div>
              <input
                type="number"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-[#141820] border border-[#1F242D] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#00F0FF] tabular-nums"
              />
            </div>
          )}

          {/* Amount Input */}
          <div>
            <div className="flex justify-between text-[11px] text-[#848E9C] mb-1">
              <span>Amount</span>
              <span>{base}</span>
            </div>
            <input
              type="number"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-[#141820] border border-[#1F242D] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#00F0FF] tabular-nums"
            />
          </div>

          {/* Percentage Chips */}
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handlePercentage(pct)}
                className="py-1 rounded bg-[#141820] border border-[#1F242D] text-[10px] text-[#848E9C] hover:text-white hover:border-[#00F0FF]/40 transition-colors"
              >
                {pct}%
              </button>
            ))}
          </div>

          {/* Total Cost Display */}
          <div className="p-2.5 rounded-lg bg-[#141820] border border-[#1F242D] text-[11px] space-y-1">
            <div className="flex justify-between text-[#848E9C]">
              <span>Order Value:</span>
              <span className="text-white font-bold tabular-nums">
                ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {quote}
              </span>
            </div>
            <div className="flex justify-between text-[#848E9C]">
              <span>Available:</span>
              <span className="text-white font-bold tabular-nums">
                {side === 'buy'
                  ? `${availableQuote.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${quote}`
                  : `${availableBase.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${base}`}
              </span>
            </div>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-2 rounded text-[11px] font-sans ${
                statusMessage.isError
                  ? 'bg-red-950/40 border border-red-500/40 text-[#F6465D]'
                  : 'bg-emerald-950/40 border border-emerald-500/40 text-[#0ECB81]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        {/* Submit Execution Button */}
        <button
          type="submit"
          className={`w-full py-3 rounded-xl font-extrabold text-sm transition-all shadow-lg cursor-pointer ${
            side === 'buy'
              ? 'bg-[#0ECB81] hover:bg-emerald-400 text-black shadow-emerald-500/20'
              : 'bg-[#F6465D] hover:bg-rose-500 text-white shadow-rose-500/20'
          }`}
        >
          {side === 'buy' ? `Buy ${base}` : `Sell ${base}`}
        </button>
      </form>
    </div>
  );
};

export default OrderExecutionPanel;
