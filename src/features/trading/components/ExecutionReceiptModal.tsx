import React from 'react';
import type { OrderPlacementResponse } from '../../../services/walletService';

interface ExecutionReceiptModalProps {
  receipt: OrderPlacementResponse;
  onClose: () => void;
}

export const ExecutionReceiptModal: React.FC<ExecutionReceiptModalProps> = ({
  receipt,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 bg-bg-panel/95 backdrop-blur-sm z-30 p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-trade-green animate-ping" />
            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs uppercase tracking-wider">
              Order Filled & Settled
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary cursor-pointer text-sm font-bold"
          >
            ✕
          </button>
        </div>

        <div className="mt-3 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-text-secondary">Order ID:</span>
            <span className="font-mono text-text-primary font-semibold">{receipt.orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Pair:</span>
            <span className="font-semibold text-text-primary">{receipt.asset}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Side:</span>
            <span
              className={`font-bold uppercase ${
                receipt.side === 'buy' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {receipt.side}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Executed Price:</span>
            <span className="font-mono text-text-primary">
              ${receipt.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Executed Size:</span>
            <span className="font-mono text-text-primary">{receipt.amount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Exchange Fee (0.1%):</span>
            <span className="font-mono text-text-secondary">${receipt.fee.toFixed(4)} USDT</span>
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-border/40">
            <span className="text-text-secondary">TxHash:</span>
            <span className="font-mono text-[10px] text-amber-600 dark:text-brand-yellow font-bold truncate max-w-[150px]">
              {receipt.txHash}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={onClose}
        className="w-full py-2 bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold rounded-lg transition-colors cursor-pointer text-xs"
      >
        Done
      </button>
    </div>
  );
};
