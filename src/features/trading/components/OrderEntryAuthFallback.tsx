import React from 'react';
import { useSearchParams } from 'react-router-dom';

export interface OrderEntryAuthFallbackProps {
  baseAsset: string;
}

export const OrderEntryAuthFallback: React.FC<OrderEntryAuthFallbackProps> = ({
  baseAsset,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  return (
    <div className="bg-bg-panel border border-border/80 rounded-lg h-full flex flex-col text-xs select-none overflow-y-auto p-4 justify-between">
      <div className="flex flex-col items-center justify-center text-center py-2 space-y-2">
        <div className="w-10 h-10 rounded-full bg-amber-500/10 dark:bg-brand-yellow/10 border border-amber-500/30 dark:border-brand-yellow/30 flex items-center justify-center text-amber-600 dark:text-brand-yellow text-lg shadow-inner">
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
};

export default OrderEntryAuthFallback;
