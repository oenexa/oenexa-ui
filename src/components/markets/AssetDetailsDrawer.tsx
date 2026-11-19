import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { MultiAssetItem } from '../../services/multiAssetMarketData';

interface DrawerProps {
  isOpen: boolean;
  asset: MultiAssetItem | null;
  onClose: () => void;
}

export const AssetDetailsDrawer: React.FC<DrawerProps> = ({ isOpen, asset, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !asset) return null;

  const handleCopy = () => {
    if (asset.contractAddress) {
      navigator.clipboard.writeText(asset.contractAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const isPositive = asset.change24h >= 0;
  const volMcapRatio = asset.marketCap > 0 ? ((asset.volumeQuote / asset.marketCap) * 100).toFixed(2) : 'N/A';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-over panel */}
      <div className="relative w-full max-w-md bg-[#11141A] border-l border-[#1F242D] h-full shadow-2xl p-6 sm:p-7 flex flex-col justify-between overflow-y-auto z-10 animate-in slide-in-from-right duration-200">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-[#1F242D]">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-black text-white">{asset.symbol}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#161A22] text-[#00F0FF] border border-[#00F0FF]/30">
                  {asset.sector}
                </span>
              </div>
              <p className="text-xs text-[#848E9C] mt-0.5">{asset.name} · {asset.category}</p>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="p-1.5 rounded-lg bg-[#161A22] border border-[#1F242D] hover:border-white text-[#848E9C] hover:text-white transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Price & 24h Delta */}
          <div className="p-4 rounded-xl bg-[#090B0E] border border-[#1F242D] flex items-center justify-between">
            <div>
              <div className="text-xs text-[#848E9C]">Current Last Price</div>
              <div className="text-2xl font-black text-white font-mono tabular-nums mt-0.5">
                ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
              </div>
              <div className="text-[11px] text-[#848E9C] font-mono">
                ≈ €{asset.priceEur.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
              </div>
            </div>

            <div
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono ${
                isPositive
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
              }`}
            >
              {isPositive ? '+' : ''}{asset.change24h.toFixed(2)}%
            </div>
          </div>

          {/* OENEXA AI Sentiment Summary */}
          <div className="p-4 rounded-xl bg-[#161A22] border border-[#00F0FF]/30 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#00F0FF] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
                OENEXA AI Sentiment
              </span>
              <span className="text-xs font-bold text-white font-mono">
                {asset.aiSentiment.score}% Confidence
              </span>
            </div>
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wide">
              {asset.aiSentiment.rating}
            </div>
            <p className="text-xs text-[#848E9C] leading-relaxed">
              {asset.aiSentiment.catalyst}
            </p>
          </div>

          {/* Tier-2 Tokenomics & Market Depth Metadata */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
              Institutional Market Data
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0D1015] border border-[#1F242D]">
                <div className="text-[10px] text-[#848E9C]">Market Cap</div>
                <div className="font-bold text-white font-mono mt-0.5">
                  {asset.marketCap > 0 ? `$${(asset.marketCap / 1e9).toFixed(2)}B` : 'Sovereign Macro'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0D1015] border border-[#1F242D]">
                <div className="text-[10px] text-[#848E9C]">24h Volume / MCap</div>
                <div className="font-bold text-white font-mono mt-0.5">
                  {volMcapRatio !== 'N/A' ? `${volMcapRatio}%` : 'N/A'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0D1015] border border-[#1F242D]">
                <div className="text-[10px] text-[#848E9C]">24h High / Low</div>
                <div className="font-bold text-white font-mono mt-0.5">
                  ${asset.high24h} / ${asset.low24h}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0D1015] border border-[#1F242D]">
                <div className="text-[10px] text-[#848E9C]">All-Time High</div>
                <div className="font-bold text-white font-mono mt-0.5">
                  ${asset.allTimeHigh}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#0D1015] border border-[#1F242D] space-y-1">
              <div className="text-[10px] text-[#848E9C]">Circulating / Total Supply</div>
              <div className="font-bold text-xs text-white font-mono">
                {asset.circulatingSupply} / {asset.totalSupply}
              </div>
            </div>

            {/* Contract / Custody Address */}
            <div className="p-3 rounded-lg bg-[#0D1015] border border-[#1F242D] space-y-1">
              <div className="text-[10px] text-[#848E9C]">Custody & Settlement Address</div>
              <div className="flex items-center justify-between text-xs font-mono text-[#00F0FF] break-all">
                <span className="truncate mr-2">{asset.contractAddress}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2 py-0.5 rounded bg-[#161A22] border border-[#1F242D] hover:border-[#00F0FF] text-[10px] text-white shrink-0 cursor-pointer"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="pt-6 border-t border-[#1F242D] flex items-center space-x-3">
          <Link
            to={`/trade?symbol=${asset.symbol}`}
            className="flex-1 py-3 rounded-xl bg-[#00F0FF] hover:bg-[#00DFC0] text-black font-extrabold text-xs text-center transition-all shadow-md shadow-[#00F0FF]/15"
          >
            Trade {asset.base} Now →
          </Link>
          <a
            href="https://docs.oenexa.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 rounded-xl bg-[#161A22] border border-[#1F242D] hover:border-white text-xs font-semibold text-white transition-colors"
          >
            Whitepaper ↗
          </a>
        </div>
      </div>
    </div>
  );
};

export default AssetDetailsDrawer;
