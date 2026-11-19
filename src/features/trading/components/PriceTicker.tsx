import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMarketData } from '../../../hooks/useMarketData';
import { CoinIcon } from '../../../components/common/CoinIcon';
import { CoinDetailModal } from '../../../components/common/CoinDetailModal';
import { OFFICIAL_COINS } from '../../../services/marketService';

export const PriceTicker: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCoinInfoOpen, setIsCoinInfoOpen] = useState(false);

  // Normalize symbol
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  const {
    ticker,
    price,
    change,
    high,
    low,
    volume,
    baseVolume,
    isConnected,
    priceFlash,
    formatPrice,
  } = useMarketData(activePair);

  const isUp = change.startsWith('+');

  const selectPair = (pair: string) => {
    setSearchParams({ symbol: pair });
    setIsDropdownOpen(false);
  };

  const formatLargeNum = (num: number) => {
    return num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="bg-bg-panel border-b border-border/80 flex items-center justify-between px-4 py-2 shrink-0 h-16 relative z-30 select-none">
      <div className="flex items-center space-x-6 min-w-max">
        {/* Pair Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-bg-base border border-border/60 hover:border-brand-yellow/50 transition-all cursor-pointer"
          >
            <CoinIcon symbol={baseAsset} size="sm" />
            <span className="text-base font-bold text-text-primary tracking-wide">
              {baseAsset}/USDT
            </span>
            <span className="text-xs text-text-secondary">▾</span>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-bg-panel border border-border rounded-xl shadow-2xl py-2 z-50 max-h-80 overflow-y-auto">
              <div className="px-3 py-1 text-[11px] font-semibold text-text-secondary uppercase tracking-wider border-b border-border/40 mb-1">
                Select Market Pair
              </div>
              {OFFICIAL_COINS.map((c) => (
                <button
                  key={c.pair}
                  onClick={() => selectPair(c.pair)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-bg-hover transition-colors cursor-pointer ${
                    c.pair === activePair ? 'bg-bg-hover text-amber-600 dark:text-brand-yellow font-bold' : 'text-text-primary'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <CoinIcon symbol={c.symbol} size="xs" />
                    <span>{c.symbol}/USDT</span>
                  </div>
                  <span className="text-text-secondary text-[11px]">{c.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* In-Depth Coin Intelligence Button */}
        <button
          onClick={() => setIsCoinInfoOpen(true)}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/60 hover:border-amber-500/50 dark:hover:border-brand-yellow/50 text-xs font-semibold text-text-secondary hover:text-text-primary transition-all cursor-pointer shadow-sm group"
          title={`View in-depth intelligence, tokenomics & contracts for ${baseAsset}`}
        >
          <span className="text-amber-600 dark:text-brand-yellow text-xs group-hover:scale-110 transition-transform">ℹ️</span>
          <span className="hidden md:inline">About {baseAsset}</span>
        </button>

        {/* Current Price & Live Flash */}
        <div className="flex flex-col">
          <div
            className={`font-bold text-lg leading-tight transition-colors duration-300 px-1 rounded ${
              priceFlash === 'up'
                ? 'bg-trade-green/20 text-trade-green'
                : priceFlash === 'down'
                ? 'bg-trade-red/20 text-trade-red'
                : isUp
                ? 'text-trade-green'
                : 'text-trade-red'
            }`}
          >
            {formatPrice(price, ticker?.precision ?? 2)}
          </div>
          <span className="text-text-secondary text-[11px] leading-tight">
            Index: {formatPrice(price, ticker?.precision ?? 2)}
          </span>
        </div>

        {/* 24h Change */}
        <div className="flex flex-col">
          <span className="text-text-secondary text-[11px]">24h Change</span>
          <span className={`text-xs font-bold ${isUp ? 'text-trade-green' : 'text-trade-red'}`}>
            {change}
          </span>
        </div>

        {/* 24h High */}
        <div className="flex flex-col">
          <span className="text-text-secondary text-[11px]">24h High</span>
          <span className="text-text-primary text-xs font-semibold">
            {formatPrice(high, ticker?.precision ?? 2)}
          </span>
        </div>

        {/* 24h Low */}
        <div className="flex flex-col">
          <span className="text-text-secondary text-[11px]">24h Low</span>
          <span className="text-text-primary text-xs font-semibold">
            {formatPrice(low, ticker?.precision ?? 2)}
          </span>
        </div>

        {/* 24h Volume USDT */}
        <div className="flex flex-col">
          <span className="text-text-secondary text-[11px]">24h Volume(USDT)</span>
          <span className="text-text-primary text-xs font-semibold">
            ${formatLargeNum(volume)}
          </span>
        </div>

        {/* 24h Base Asset Volume */}
        <div className="hidden sm:flex flex-col">
          <span className="text-text-secondary text-[11px]">24h Volume({baseAsset})</span>
          <span className="text-text-primary text-xs font-semibold">
            {formatLargeNum(baseVolume)}
          </span>
        </div>
      </div>

      {/* Live Stream Beacon */}
      <div className="flex items-center space-x-2 shrink-0">
        <div
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
            isConnected
              ? 'bg-trade-green/10 border-trade-green/30 text-trade-green'
              : 'bg-trade-red/10 border-trade-red/30 text-trade-red'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isConnected ? 'bg-trade-green animate-ping' : 'bg-trade-red'
            }`}
          />
          <span className="hidden sm:inline">{isConnected ? 'LIVE WS FEED' : 'SYNCING'}</span>
        </div>
      </div>

      {/* In-Depth Coin Detail Modal */}
      <CoinDetailModal
        isOpen={isCoinInfoOpen}
        onClose={() => setIsCoinInfoOpen(false)}
        symbol={baseAsset}
      />
    </div>
  );
};

export default PriceTicker;
