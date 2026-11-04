import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMarketData } from '../../../hooks/useMarketData';
import { useAuth } from '../../../hooks/useAuth';
import { useWallet } from '../../../hooks/useWallet';
import type { OrderPlacementResponse } from '../../../services/walletService';

export const OrderEntry: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  const { isAuthenticated } = useAuth();
  const { available, placeOrder, deposit } = useWallet();
  const { price, ticker } = useMarketData(activePair);
  const precision = ticker?.precision ?? 2;

  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [percentage, setPercentage] = useState<number | null>(null);

  // Execution states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [executionReceipt, setExecutionReceipt] = useState<OrderPlacementResponse | null>(null);

  // Deposit modal state
  const [showDepositModal, setShowDepositModal] = useState<boolean>(false);
  const [depositCurrency, setDepositCurrency] = useState<string>('USDT');
  const [depositAmount, setDepositAmount] = useState<string>('5000');
  const [depositSuccess, setDepositSuccess] = useState<string | null>(null);

  // Update limit price when switching pair
  useEffect(() => {
    if (price > 0 && !limitPrice) {
      setLimitPrice(price.toFixed(precision));
    }
  }, [price, precision, activePair, limitPrice]);

  // Real live available balance from double-entry ledger
  const currentAvailable = side === 'buy' ? available('USDT') : available(baseAsset);

  const handlePercentageClick = (pct: number) => {
    setPercentage(pct);
    setErrorMessage(null);
    const execPrice = orderType === 'limit' ? (parseFloat(limitPrice) || price) : price;

    if (side === 'buy') {
      if (execPrice > 0 && currentAvailable > 0) {
        // Reserve 0.1% for fee
        const maxSpendUsdt = (currentAvailable * pct) / 100;
        const netSpendUsdt = maxSpendUsdt / 1.001;
        const calculatedAmount = (netSpendUsdt / execPrice).toFixed(4);
        setAmount(calculatedAmount);
      } else {
        setAmount('0.00');
      }
    } else {
      const calculatedAmount = ((currentAvailable * pct) / 100).toFixed(4);
      setAmount(calculatedAmount);
    }
  };

  const calculatedTotal =
    (parseFloat(orderType === 'limit' ? (limitPrice || price.toString()) : price.toString()) || 0) *
    (parseFloat(amount) || 0);

  const handleOrderSubmit = async () => {
    setErrorMessage(null);
    setExecutionReceipt(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter a valid order amount greater than 0.');
      return;
    }

    const execPrice = orderType === 'limit' ? parseFloat(limitPrice) : price;
    if (!execPrice || execPrice <= 0) {
      setErrorMessage('Invalid market price. Waiting for market feed.');
      return;
    }

    // Balance check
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

  const handleDepositSubmit = async () => {
    const val = parseFloat(depositAmount);
    if (!val || val <= 0) return;
    try {
      await deposit(depositCurrency, val);
      setDepositSuccess(`Successfully deposited +${val.toLocaleString()} ${depositCurrency}`);
      setTimeout(() => {
        setDepositSuccess(null);
        setShowDepositModal(false);
      }, 1200);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Deposit failed');
    }
  };

  // Prompt user to log in or register inside the dashboard if unauthenticated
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
        <div className="flex space-x-4">
          <button
            className={`font-bold pb-1 cursor-pointer transition-colors ${
              orderType === 'limit'
                ? 'text-brand-yellow border-b-2 border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => {
              setOrderType('limit');
              setErrorMessage(null);
            }}
          >
            Limit
          </button>
          <button
            className={`font-bold pb-1 cursor-pointer transition-colors ${
              orderType === 'market'
                ? 'text-brand-yellow border-b-2 border-brand-yellow'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => {
              setOrderType('market');
              setErrorMessage(null);
            }}
          >
            Market
          </button>
        </div>

        {/* Side Tabs for Mobile/Compact View */}
        <div className="flex bg-bg-panel p-0.5 rounded-lg border border-border/60">
          <button
            onClick={() => {
              setSide('buy');
              setErrorMessage(null);
              setPercentage(null);
            }}
            className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
              side === 'buy' ? 'bg-trade-green text-bg-panel' : 'text-text-secondary hover:text-text-primary'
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
              title="Deposit testnet funds"
            >
              + Deposit
            </button>
          </div>
        </div>

        {/* Limit Price Input */}
        {orderType === 'limit' ? (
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
              ? 'bg-trade-green hover:bg-emerald-400 text-bg-panel'
              : 'bg-trade-red hover:bg-rose-500 text-white'
          }`}
        >
          {isSubmitting
            ? 'Matching on Engine...'
            : side === 'buy'
            ? `Buy ${baseAsset}`
            : `Sell ${baseAsset}`}
        </button>
      </div>

      {/* Execution Confirmation Toast / Modal */}
      {executionReceipt && (
        <div className="absolute inset-0 bg-bg-panel/95 backdrop-blur-sm z-30 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-trade-green animate-ping" />
                <span className="font-bold text-emerald-400 text-xs uppercase tracking-wider">
                  Order Filled & Settled
                </span>
              </div>
              <button
                onClick={() => setExecutionReceipt(null)}
                className="text-text-secondary hover:text-text-primary cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-text-secondary">Order ID:</span>
                <span className="font-mono text-text-primary font-semibold">{executionReceipt.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Pair:</span>
                <span className="font-semibold text-text-primary">{executionReceipt.asset}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Side:</span>
                <span
                  className={`font-bold uppercase ${
                    executionReceipt.side === 'buy' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {executionReceipt.side}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Executed Price:</span>
                <span className="font-mono text-text-primary">
                  ${executionReceipt.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Executed Size:</span>
                <span className="font-mono text-text-primary">{executionReceipt.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Exchange Fee (0.1%):</span>
                <span className="font-mono text-text-secondary">${executionReceipt.fee.toFixed(4)} USDT</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-border/40">
                <span className="text-text-secondary">TxHash:</span>
                <span className="font-mono text-[10px] text-brand-yellow truncate max-w-[150px]">
                  {executionReceipt.txHash}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setExecutionReceipt(null)}
            className="w-full py-2 bg-brand-yellow hover:bg-yellow-400 text-bg-panel font-bold rounded-lg transition-colors cursor-pointer text-xs"
          >
            Done
          </button>
        </div>
      )}

      {/* Quick Deposit Top-Up Modal */}
      {showDepositModal && (
        <div className="absolute inset-0 bg-bg-panel/95 backdrop-blur-sm z-30 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-bold text-text-primary text-xs flex items-center space-x-1.5">
                <span>⚡</span>
                <span>Instant Wallet Deposit</span>
              </span>
              <button
                onClick={() => {
                  setShowDepositModal(false);
                  setDepositSuccess(null);
                }}
                className="text-text-secondary hover:text-text-primary cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <div>
                <label className="text-text-secondary block mb-1">Select Asset</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {['USDT', 'BTC', 'ETH', 'SOL'].map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => {
                        setDepositCurrency(cur);
                        setDepositAmount(cur === 'USDT' ? '5000' : '1');
                      }}
                      className={`py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${
                        depositCurrency === cur
                          ? 'bg-brand-yellow/20 border-brand-yellow text-brand-yellow'
                          : 'bg-bg-base border-border text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-text-secondary block mb-1">Amount to Credit</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-bg-base border border-border rounded-lg px-3 py-1.5 outline-none text-text-primary font-mono text-sm"
                />
              </div>

              <div className="flex space-x-1.5">
                {depositCurrency === 'USDT' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setDepositAmount('1000')}
                      className="flex-1 py-1 bg-bg-base border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary cursor-pointer"
                    >
                      +$1,000
                    </button>
                    <button
                      type="button"
                      onClick={() => setDepositAmount('10000')}
                      className="flex-1 py-1 bg-bg-base border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary cursor-pointer"
                    >
                      +$10,000
                    </button>
                    <button
                      type="button"
                      onClick={() => setDepositAmount('50000')}
                      className="flex-1 py-1 bg-bg-base border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary cursor-pointer"
                    >
                      +$50,000
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setDepositAmount('0.5')}
                      className="flex-1 py-1 bg-bg-base border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary cursor-pointer"
                    >
                      +0.5
                    </button>
                    <button
                      type="button"
                      onClick={() => setDepositAmount('2.0')}
                      className="flex-1 py-1 bg-bg-base border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary cursor-pointer"
                    >
                      +2.0
                    </button>
                    <button
                      type="button"
                      onClick={() => setDepositAmount('10.0')}
                      className="flex-1 py-1 bg-bg-base border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary cursor-pointer"
                    >
                      +10.0
                    </button>
                  </>
                )}
              </div>

              {depositSuccess && (
                <div className="p-2 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-semibold">
                  {depositSuccess}
                </div>
              )}
            </div>
          </div>

          <div className="flex space-x-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowDepositModal(false);
                setDepositSuccess(null);
              }}
              className="flex-1 py-2 bg-bg-base hover:bg-bg-hover border border-border text-text-secondary rounded-lg font-semibold cursor-pointer text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDepositSubmit}
              className="flex-1 py-2 bg-brand-yellow hover:bg-yellow-400 text-bg-panel font-bold rounded-lg transition-colors cursor-pointer text-xs"
            >
              Confirm Credit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderEntry;
