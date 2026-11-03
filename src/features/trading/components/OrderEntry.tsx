import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMarketData } from '../../../hooks/useMarketData';
import { useAuth } from '../../../hooks/useAuth';

export const OrderEntry: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  const { isAuthenticated } = useAuth();
  const { price, ticker } = useMarketData(activePair);
  const precision = ticker?.precision ?? 2;

  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [percentage, setPercentage] = useState<number | null>(null);

  // Update limit price when switching pair
  useEffect(() => {
    if (price > 0 && !limitPrice) {
      setLimitPrice(price.toFixed(precision));
    }
  }, [price, precision, activePair, limitPrice]);

  const handlePercentageClick = (pct: number) => {
    setPercentage(pct);
    const balance = side === 'buy' ? 15420 : 2.5; // Demo available balance
    if (side === 'buy' && price > 0) {
      const totalUSDT = (balance * pct) / 100;
      setAmount((totalUSDT / (parseFloat(limitPrice) || price)).toFixed(4));
    } else {
      setAmount(((balance * pct) / 100).toFixed(4));
    }
  };

  const calculatedTotal = (parseFloat(limitPrice || price.toString()) || 0) * (parseFloat(amount) || 0);

  // Prompt user to log in or register inside the dashboard if unauthenticated
  if (!isAuthenticated) {
    return (
      <div className="bg-[#12161f] border border-border/80 rounded-lg h-full flex flex-col text-xs select-none overflow-y-auto p-4 justify-between">
        <div className="flex flex-col items-center justify-center text-center py-2 space-y-2">
          <div className="w-10 h-10 rounded-full bg-brand-yellow/10 border border-brand-yellow/30 flex items-center justify-center text-brand-yellow text-lg shadow-inner">
            🔒
          </div>
          <h3 className="font-bold text-sm text-text-primary">
            Sign In to Trade {baseAsset}/USDT
          </h3>
          <p className="text-text-secondary text-[11px] max-w-xs leading-relaxed">
            Connect your account to access institutional order books and live sub-millisecond execution.
          </p>
        </div>

        <div className="space-y-2 mt-2">
          <button
            onClick={() => {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.set('auth', 'login');
              setSearchParams(nextParams);
            }}
            className="w-full py-2.5 rounded-lg bg-brand-yellow hover:bg-yellow-400 text-bg-panel font-bold text-xs transition-all shadow-md cursor-pointer"
          >
            Log In to Trade
          </button>
          <button
            onClick={() => {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.set('auth', 'register');
              setSearchParams(nextParams);
            }}
            className="w-full py-2.5 rounded-lg bg-[#181d28] hover:bg-[#202736] border border-border/80 text-text-primary font-semibold text-xs transition-all cursor-pointer"
          >
            Create Free Account
          </button>
        </div>

        <div className="text-[10px] text-center text-text-secondary/60 pt-2 border-t border-border/30">
          Banking-grade cold storage • 1:1 asset backed
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#12161f] border border-border/80 rounded-lg h-full flex flex-col text-xs select-none overflow-hidden">
      {/* Top Selector: Order Type and Buy/Sell Mode */}
      <div className="px-4 py-2 border-b border-border/60 bg-[#151922] flex justify-between items-center">
        <div className="flex space-x-4">
          <button
            className={`font-bold pb-1 cursor-pointer transition-colors ${
              orderType === 'limit'
                ? 'text-brand-yellow border-b-2 border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setOrderType('limit')}
          >
            Limit
          </button>
          <button
            className={`font-bold pb-1 cursor-pointer transition-colors ${
              orderType === 'market'
                ? 'text-brand-yellow border-b-2 border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setOrderType('market')}
          >
            Market
          </button>
        </div>

        {/* Side Tabs for Mobile/Compact View */}
        <div className="flex bg-[#10131a] p-0.5 rounded-lg border border-border/60">
          <button
            onClick={() => setSide('buy')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
              side === 'buy' ? 'bg-trade-green text-bg-panel' : 'text-text-secondary hover:text-white'
            }`}
          >
            Buy {baseAsset}
          </button>
          <button
            onClick={() => setSide('sell')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
              side === 'sell' ? 'bg-trade-red text-white' : 'text-text-secondary hover:text-white'
            }`}
          >
            Sell {baseAsset}
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 flex flex-col justify-between space-y-3">
        {/* Available Balance */}
        <div className="flex justify-between text-xs text-text-secondary">
          <span>Avail:</span>
          <span className="text-text-primary font-semibold">
            {side === 'buy' ? '15,420.00 USDT' : `2.48 ${baseAsset}`}
          </span>
        </div>

        {/* Limit Price Input */}
        {orderType === 'limit' && (
          <div className="bg-[#181d28] border border-border rounded-lg flex items-center px-3 py-2">
            <span className="text-text-secondary w-16">Price</span>
            <input
              type="text"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              placeholder={price.toFixed(precision)}
              className="bg-transparent flex-1 text-right outline-none text-text-primary font-mono text-sm"
            />
            <span className="text-text-secondary ml-2 font-semibold">USDT</span>
          </div>
        )}

        {/* Amount Input */}
        <div className="bg-[#181d28] border border-border rounded-lg flex items-center px-3 py-2">
          <span className="text-text-secondary w-16">Amount</span>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="bg-transparent flex-1 text-right outline-none text-text-primary font-mono text-sm"
          />
          <span className="text-text-secondary ml-2 font-semibold">{baseAsset}</span>
        </div>

        {/* Quick Percentage Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {[25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              onClick={() => handlePercentageClick(pct)}
              className={`py-1 rounded text-[11px] font-semibold border transition-all cursor-pointer ${
                percentage === pct
                  ? 'bg-brand-yellow/20 border-brand-yellow text-brand-yellow'
                  : 'bg-[#181d28] border-border/60 text-text-secondary hover:text-white hover:border-border'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>

        {/* Total Estimate */}
        <div className="bg-[#181d28]/60 border border-border/40 rounded-lg flex items-center justify-between px-3 py-2 text-xs">
          <span className="text-text-secondary">Total Value</span>
          <span className="text-text-primary font-mono font-semibold">
            ${calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
          </span>
        </div>

        {/* Submit Execution Button */}
        <button
          type="button"
          className={`w-full py-3 rounded-lg font-bold text-sm tracking-wide transition-all shadow-md cursor-pointer ${
            side === 'buy'
              ? 'bg-trade-green hover:bg-emerald-400 text-bg-panel'
              : 'bg-trade-red hover:bg-rose-500 text-white'
          }`}
        >
          {side === 'buy' ? `Buy ${baseAsset}` : `Sell ${baseAsset}`}
        </button>
      </div>
    </div>
  );
};

export default OrderEntry;
