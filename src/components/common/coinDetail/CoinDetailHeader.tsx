import React from 'react';
import type { InDepthCoinInfo } from '../../../services/coinInfoService';
import { CoinIcon } from '../CoinIcon';
import { formatCoinCurrency, sanitizeAssetLogoUrl } from './coinFormatters';

export interface CoinDetailHeaderProps {
  coinInfo: InDepthCoinInfo | null;
  cleanSymbol: string;
  displayName: string;
  isPositive: boolean;
  onClose: () => void;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
}

/**
 * Renders the modal header with coin identity, rank badge, 24h price summary,
 * and the accessible close button.
 */
export const CoinDetailHeader: React.FC<CoinDetailHeaderProps> = ({
  coinInfo,
  cleanSymbol,
  displayName,
  isPositive,
  onClose,
  closeButtonRef,
}) => {
  const safeLogoUrl = sanitizeAssetLogoUrl(coinInfo?.logoUrl);

  return (
    <div className="p-6 border-b border-border/60 bg-bg-base/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center space-x-4">
        <CoinIcon symbol={cleanSymbol} logoUrl={safeLogoUrl} size="lg" />
        <div>
          <div className="flex items-center space-x-2.5">
            <h2
              id="coin-detail-title"
              className="text-2xl font-black tracking-tight text-text-primary"
            >
              {displayName}
            </h2>
            <span className="text-sm font-bold px-2 py-0.5 rounded bg-bg-hover text-text-secondary border border-border/60">
              {cleanSymbol}
            </span>
            {coinInfo?.rank != null && coinInfo.rank > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-yellow/15 text-brand-yellow border border-brand-yellow/30">
                Rank #{coinInfo.rank}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            {coinInfo?.categories?.map((cat) => (
              <span key={cat} className="text-[11px] text-text-secondary/70">
                • {cat}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="text-right">
          <div className="text-2xl font-black text-text-primary tracking-tight">
            {formatCoinCurrency(coinInfo?.price)}
          </div>
          <div className="flex items-center justify-end space-x-1.5 mt-0.5">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded ${
                isPositive
                  ? 'bg-trade-green/15 text-trade-green border border-trade-green/30'
                  : 'bg-trade-red/15 text-trade-red border border-trade-red/30'
              }`}
            >
              {isPositive ? '+' : ''}
              {coinInfo?.change24h?.toFixed(2) ?? '0.00'}%
            </span>
            <span className="text-[11px] text-text-secondary">24h</span>
          </div>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-xl bg-bg-hover/80 hover:bg-bg-hover text-text-secondary hover:text-text-primary border border-border/80 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close coin details"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
