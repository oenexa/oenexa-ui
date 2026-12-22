import React from 'react';
import type { InDepthCoinInfo } from '../../../services/coinInfoService';
import { Sparkline } from '../Sparkline';
import {
  formatCoinCurrency,
  formatCoinNumber,
  formatOptionalDate,
} from './coinFormatters';

export interface CoinTokenomicsTabProps {
  coinInfo: InDepthCoinInfo | null;
  cleanSymbol: string;
  isPositive: boolean;
}

/**
 * Renders the "Market Metrics & Tokenomics" tab with supply ratios,
 * 24h valuation metrics, historical ATH/ATL cards, and 7-day sparkline.
 */
export const CoinTokenomicsTab: React.FC<CoinTokenomicsTabProps> = ({
  coinInfo,
  cleanSymbol,
  isPositive,
}) => {
  const hasHardCap = coinInfo?.maxSupply != null && coinInfo.maxSupply > 0;
  const supplyRatioPercent =
    hasHardCap && coinInfo?.maxSupply
      ? Math.min(100, Math.max(0, (coinInfo.circulatingSupply / coinInfo.maxSupply) * 100))
      : null;

  const supplyMetrics = [
    {
      label: 'Circulating Supply',
      value: `${formatCoinNumber(coinInfo?.circulatingSupply)} ${cleanSymbol}`,
    },
    {
      label: 'Total Supply',
      value: `${formatCoinNumber(coinInfo?.totalSupply)} ${cleanSymbol}`,
    },
    {
      label: 'Max Supply (Hard Cap)',
      value: hasHardCap
        ? `${formatCoinNumber(coinInfo?.maxSupply)} ${cleanSymbol}`
        : 'Infinite / Deflationary',
    },
  ];

  const valuationMetrics = [
    { label: 'Market Cap', value: formatCoinCurrency(coinInfo?.marketCap, 0), tone: 'text-text-primary' },
    { label: '24h Volume', value: formatCoinCurrency(coinInfo?.volume24h, 0), tone: 'text-text-primary' },
    { label: '24h High', value: formatCoinCurrency(coinInfo?.high24h), tone: 'text-trade-green' },
    { label: '24h Low', value: formatCoinCurrency(coinInfo?.low24h), tone: 'text-trade-red' },
  ];

  const hasAthChange =
    coinInfo?.athChangePercentage !== undefined &&
    Number.isFinite(coinInfo.athChangePercentage);

  return (
    <div
      className="space-y-6 animate-fade-in"
      data-testid="tokenomics-section"
      role="tabpanel"
      id="coin-tabpanel-tokenomics"
      aria-labelledby="coin-tab-tokenomics"
    >
      {coinInfo?.tokenomicsSummary && (
        <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60">
          <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-1">
            Tokenomics & Supply Dynamics
          </h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            {coinInfo.tokenomicsSummary}
          </p>
        </div>
      )}

      <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Circulating Supply Ratio
          </span>
          {supplyRatioPercent !== null && (
            <span className="text-xs font-bold text-brand-yellow">
              {supplyRatioPercent.toFixed(1)}% of Hard Cap
            </span>
          )}
        </div>

        {supplyRatioPercent !== null && (
          <div
            className="w-full bg-bg-hover rounded-full h-2.5 overflow-hidden"
            role="progressbar"
            aria-valuenow={Number(supplyRatioPercent.toFixed(1))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Circulating supply ratio"
          >
            <div
              className="bg-brand-yellow h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${supplyRatioPercent}%` }}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {supplyMetrics.map((metric) => (
            <div key={metric.label}>
              <span className="text-[11px] text-text-secondary">{metric.label}</span>
              <div className="text-sm font-bold text-text-primary mt-0.5">{metric.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {valuationMetrics.map((metric) => (
          <div key={metric.label} className="p-4 rounded-xl bg-bg-base/60 border border-border/60">
            <span className="text-[11px] text-text-secondary font-medium">{metric.label}</span>
            <div className={`text-sm font-bold mt-1 ${metric.tone}`}>{metric.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-text-secondary font-medium">
              All-Time High (ATH)
            </span>
            <div className="text-base font-black text-text-primary mt-0.5">
              {formatCoinCurrency(coinInfo?.ath)}
            </div>
            <span className="text-[10px] text-text-secondary/70">
              {formatOptionalDate(coinInfo?.athDate)}
            </span>
          </div>
          {hasAthChange && (
            <span className="text-xs font-bold text-trade-red px-2 py-1 rounded bg-trade-red/10 border border-trade-red/20">
              {coinInfo!.athChangePercentage.toFixed(1)}%
            </span>
          )}
        </div>

        <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-text-secondary font-medium">
              All-Time Low (ATL)
            </span>
            <div className="text-base font-black text-text-primary mt-0.5">
              {formatCoinCurrency(coinInfo?.atl)}
            </div>
            <span className="text-[10px] text-text-secondary/70">
              {formatOptionalDate(coinInfo?.atlDate)}
            </span>
          </div>
          <span className="text-xs font-bold text-trade-green px-2 py-1 rounded bg-trade-green/10 border border-trade-green/20">
            +Historic Low
          </span>
        </div>
      </div>

      {coinInfo?.sparkline && coinInfo.sparkline.length > 0 && (
        <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              7-Day Price Trajectory
            </span>
            <span className="text-xs text-text-secondary">Recent Trend</span>
          </div>
          <div className="flex justify-center py-2">
            <Sparkline data={coinInfo.sparkline} isPositive={isPositive} width={480} height={70} />
          </div>
        </div>
      )}
    </div>
  );
};
