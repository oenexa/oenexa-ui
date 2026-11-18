import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMarketData } from '../../../hooks/useMarketData';
import { useAuth } from '../../../hooks/useAuth';
import { useWallet } from '../../../hooks/useWallet';
import type { OrderPlacementResponse } from '../../../services/walletService';
import { DepositModal } from './DepositModal';
import { WithdrawModal } from './WithdrawModal';
import { ExecutionReceiptModal } from './ExecutionReceiptModal';

export const OrderEntry: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  const { isAuthenticated } = useAuth();
  const { available, placeOrder } = useWallet();
  const { price, ticker } = useMarketData(activePair);
  const precision = ticker?.precision ?? 2;

  const [orderType, setOrderType] = useState<'limit' | 'market' | 'stop_limit' | 'trailing_stop'>('limit');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [stopPrice, setStopPrice] = useState<string>('');
  const [trailingDelta, setTrailingDelta] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [percentage, setPercentage] = useState<number | null>(null);

  // Execution states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [executionReceipt, setExecutionReceipt] = useState<OrderPlacementResponse | null>(null);

  // Deposit & Withdraw modal states
  const [showDepositModal, setShowDepositModal] = useState<boolean>(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState<boolean>(false);

  // Update limit price when switching pair
  useEffect(() => {
    if (price > 0 && !limitPrice) {
      setLimitPrice(price.toFixed(precision));
    }
  }, [price, precision, activePair, limitPrice]);

  // Listen to order book clicks to pre-fill limit price
  useEffect(() => {
    const handleSelectPrice = (e: Event) => {
      const custom = e as CustomEvent<{ price: number }>;
      if (custom.detail?.price) {
        setLimitPrice(custom.detail.price.toFixed(precision));
        setOrderType('limit');
      }
    };
    window.addEventListener('oenexa:select_price', handleSelectPrice);
    return () => window.removeEventListener('oenexa:select_price', handleSelectPrice);
  }, [precision]);

  const currentAvailable = side === 'buy' ? available('USDT') : available(baseAsset);

  const handlePercentageClick = (pct: number) => {
    setPercentage(pct);
    setErrorMessage(null);
    const execPrice = (orderType === 'limit' || orderType === 'stop_limit')
      ? (parseFloat(limitPrice) || price)
      : price;

    if (side === 'buy') {
      if (execPrice > 0 && currentAvailable > 0) {
        const maxSpendUsdt = (currentAvailable * pct) / 100;
        const netSpendUsdt = maxSpendUsdt / 1.001;
        setAmount((netSpendUsdt / execPrice).toFixed(4));
      } else {
        setAmount('0.00');
      }
    } else {
      setAmount(((currentAvailable * pct) / 100).toFixed(4));
    }
  };

  const calculatedTotal =
    (parseFloat(
      (orderType === 'limit' || orderType === 'stop_limit')
        ? (limitPrice || price.toString())
        : price.toString()
    ) || 0) * (parseFloat(amount) || 0);

  const handleOrderSubmit = async () => {
    setErrorMessage(null);
    setExecutionReceipt(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter a valid order amount greater than 0.');
      return;
    }

    const execPrice = (orderType === 'limit' || orderType === 'stop_limit')
      ? parseFloat(limitPrice)
      : price;
    if (!execPrice || execPrice <= 0) {
      setErrorMessage('Invalid market price. Waiting for market feed.');
      return;
    }

    if (orderType === 'stop_limit') {
      const parsedStop = parseFloat(stopPrice);
      if (!parsedStop || parsedStop <= 0) {
        setErrorMessage('Please specify a valid stop trigger price.');
        return;
      }
    }

    if (orderType === 'trailing_stop') {
      const parsedDelta = parseFloat(trailingDelta);
      if (!parsedDelta || parsedDelta <= 0) {
        setErrorMessage('Please specify a valid trailing delta amount.');
        return;
      }
    }

    if (side === 'buy') {
      const requiredUsdt = calculatedTotal * 1.001;
      if (currentAvailable < requiredUsdt) {
        setErrorMessage(
          `Insufficient USDT. Required: $${requiredUsdt.toFixed(2)}, Available: $${currentAvailable.toFixed(2)}`
        );
        return;
      }
    } else {
      if (currentAvailable < parsedAmount) {
        setErrorMessage(
          `Insufficient ${baseAsset}. Required: ${parsedAmount.toFixed(4)}, Available: ${currentAvailable.toFixed(4)}`
        );
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const receipt = await placeOrder({
        asset: activePair,
        side,
        orderType,
        price: execPrice,
        amount: parsedAmount,
        stopPrice: orderType === 'stop_limit' ? parseFloat(stopPrice) : undefined,
        trailingDelta: orderType === 'trailing_stop' ? parseFloat(trailingDelta) : undefined,
      });

      setExecutionReceipt(receipt);
      setAmount('');
      setPercentage(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Order submission failed';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-bg-panel border border-border/80 rounded-lg h-full flex flex-col text-xs select-none overflow-y-auto p-4 justify-between">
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
            className="w-full py-2.5 rounded-lg bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold text-xs transition-all shadow-md cursor-pointer"
          >
            Log In to Trade
          </button>
          <button
            onClick={() => {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.set('auth', 'register');
              setSearchParams(nextParams);
            }}
            className="w-full py-2.5 rounded-lg bg-bg-base hover:bg-bg-hover border border-border/80 text-text-primary font-semibold text-xs transition-all cursor-pointer"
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
    <div className="bg-bg-panel border border-border/80 rounded-lg h-full flex flex-col text-xs select-none overflow-hidden relative">
      {/* Top Selector: Order Type and Buy/Sell Mode */}
      <div className="px-4 py-2 border-b border-border/60 bg-bg-base/70 flex justify-between items-center shrink-0">
        <div className="flex space-x-2.5">
          {(['limit', 'market', 'stop_limit', 'trailing_stop'] as const).map((t) => (
            <button
              key={t}
              className={`font-bold pb-1 cursor-pointer transition-colors text-[11px] capitalize ${
                orderType === t
                  ? 'text-brand-yellow border-b-2 border-brand-yellow'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              onClick={() => {
                setOrderType(t);
                setErrorMessage(null);
              }}
            >
              {t === 'stop_limit' ? 'Stop-Limit' : t === 'trailing_stop' ? 'Trailing' : t}
            </button>
          ))}
        </div>

        {/* Side Tabs */}
        <div className="flex bg-bg-panel p-0.5 rounded-lg border border-border/60">
          <button
            onClick={() => {
              setSide('buy');
              setErrorMessage(null);
              setPercentage(null);
            }}
            className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
              side === 'buy' ? 'bg-trade-green text-white' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Buy {baseAsset}
          </button>
          <button
            onClick={() => {
              setSide('sell');
              setErrorMessage(null);
              setPercentage(null);
            }}
            className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
              side === 'sell' ? 'bg-trade-red text-white' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Sell {baseAsset}
          </button>
        </div>
      </div>

      <div className="flex-1 p-3.5 flex flex-col justify-between space-y-2.5 overflow-y-auto">
        {/* Available Balance with Quick Deposit Button */}
        <div className="flex justify-between items-center text-xs">
          <span className="text-text-secondary">Available:</span>
          <div className="flex items-center space-x-2">
            <span className="text-text-primary font-mono font-semibold">
              {side === 'buy'
                ? `${currentAvailable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`
                : `${currentAvailable.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} ${baseAsset}`}
            </span>
            <button
              onClick={() => setShowDepositModal(true)}
              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-yellow/15 hover:bg-brand-yellow/25 text-brand-yellow border border-brand-yellow/40 transition-colors cursor-pointer"
            >
              + Deposit
            </button>
            <button
              onClick={() => setShowWithdrawModal(true)}
              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/40 transition-colors cursor-pointer"
            >
              - Withdraw
            </button>
          </div>
        </div>

        {/* Conditional Stop Price for Stop-Limit */}
        {orderType === 'stop_limit' && (
          <div className="bg-bg-base border border-amber-500/50 rounded-lg flex items-center px-3 py-1.5">
            <span className="text-amber-400 w-16 font-semibold">Stop Trigger</span>
            <input
              type="text"
              value={stopPrice}
              onChange={(e) => {
                setStopPrice(e.target.value);
                setErrorMessage(null);
              }}
              placeholder={price.toFixed(precision)}
              className="bg-transparent flex-1 text-right outline-none text-text-primary font-mono text-sm"
            />
            <span className="text-text-secondary ml-2 font-semibold">USDT</span>
          </div>
        )}

        {/* Conditional Trailing Delta for Trailing-Stop */}
        {orderType === 'trailing_stop' && (
          <div className="bg-bg-base border border-amber-500/50 rounded-lg flex items-center px-3 py-1.5">
            <span className="text-amber-400 w-16 font-semibold">Trailing Δ</span>
            <input
              type="text"
              value={trailingDelta}
              onChange={(e) => {
                setTrailingDelta(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="50.00"
              className="bg-transparent flex-1 text-right outline-none text-text-primary font-mono text-sm"
            />
            <span className="text-text-secondary ml-2 font-semibold">USDT</span>
          </div>
        )}

        {/* Price Input or Market Display */}
        {orderType === 'limit' || orderType === 'stop_limit' ? (
          <div className="bg-bg-base border border-border rounded-lg flex items-center px-3 py-1.5">
            <span className="text-text-secondary w-14">Price</span>
            <input
              type="text"
              value={limitPrice}
              onChange={(e) => {
                setLimitPrice(e.target.value);
                setErrorMessage(null);
              }}
              placeholder={price.toFixed(precision)}
              className="bg-transparent flex-1 text-right outline-none text-text-primary font-mono text-sm"
            />
            <span className="text-text-secondary ml-2 font-semibold">USDT</span>
          </div>
        ) : (
          <div className="bg-bg-base/70 border border-border/60 rounded-lg flex items-center justify-between px-3 py-1.5">
            <span className="text-text-secondary">Price</span>
            <span className="text-brand-yellow font-mono font-semibold">Market Best Execution</span>
          </div>
        )}

        {/* Amount Input */}
        <div className="bg-bg-base border border-border rounded-lg flex items-center px-3 py-1.5">
          <span className="text-text-secondary w-14">Amount</span>
          <input
            type="text"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setPercentage(null);
              setErrorMessage(null);
            }}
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
                  : 'bg-bg-base border-border/60 text-text-secondary hover:text-text-primary hover:border-border'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>

        {/* Total Estimate */}
        <div className="bg-bg-base/60 border border-border/40 rounded-lg flex items-center justify-between px-3 py-1.5 text-xs">
          <span className="text-text-secondary">Total (est.)</span>
          <span className="text-text-primary font-mono font-semibold">
            ${calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
          </span>
        </div>

        {/* Inline Error Message */}
        {errorMessage && (
          <div className="p-2 rounded bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] leading-tight">
            {errorMessage}
          </div>
        )}

        {/* Submit Execution Button */}
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleOrderSubmit}
          className={`w-full py-2.5 rounded-lg font-bold text-sm tracking-wide transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            side === 'buy'
              ? 'bg-trade-green hover:bg-trade-greenHover text-white'
              : 'bg-trade-red hover:bg-trade-redHover text-white'
          }`}
        >
          {isSubmitting
            ? 'Matching on Engine...'
            : side === 'buy'
            ? `Buy ${baseAsset}`
            : `Sell ${baseAsset}`}
        </button>
      </div>

      {/* Execution Confirmation Modal */}
      {executionReceipt && (
        <ExecutionReceiptModal
          receipt={executionReceipt}
          onClose={() => setExecutionReceipt(null)}
        />
      )}

      {/* Institutional Multi-Coin & USDT Deposit Modal */}
      <DepositModal
        isOpen={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        defaultCurrency={side === 'buy' ? 'USDT' : baseAsset}
      />

      {/* Institutional Multi-Coin & USDT Withdraw Modal */}
      <WithdrawModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        defaultCurrency={side === 'buy' ? 'USDT' : baseAsset}
      />
    </div>
  );
};

export default OrderEntry;
