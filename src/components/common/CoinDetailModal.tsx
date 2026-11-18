import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { coinInfoService, type InDepthCoinInfo } from '../../services/coinInfoService';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';

export interface CoinDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string; // e.g. "BTC", "ETH", "USDT"
  onDepositClick?: (symbol: string) => void;
  onWithdrawClick?: (symbol: string) => void;
}

type TabType = 'about' | 'tokenomics' | 'trading';

export const CoinDetailModal: React.FC<CoinDetailModalProps> = ({
  isOpen,
  onClose,
  symbol,
  onDepositClick,
  onWithdrawClick,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('about');
  const [coinInfo, setCoinInfo] = useState<InDepthCoinInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  // Normalize symbol (e.g. BTCUSDT -> BTC, but keeps USDT as USDT)
  const rawSymbol = (symbol || 'BTC').toUpperCase().trim();
  const cleanSymbol = rawSymbol.length > 4 && rawSymbol.endsWith('USDT') ? rawSymbol.slice(0, -4) : rawSymbol;

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);
    setActiveTab('about'); // Requirement: Always show "About the coin" FIRST

    coinInfoService
      .getCoinDetail(cleanSymbol)
      .then((info) => {
        if (isMounted) {
          setCoinInfo(info);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, cleanSymbol]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, identifier: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedAddress(identifier);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const formatCurrency = (val?: number | null, precision = 2) => {
    if (val === undefined || val === null) return 'N/A';
    if (val < 0.01 && val > 0) {
      return `$${val.toFixed(6)}`;
    }
    return `$${val.toLocaleString(undefined, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    })}`;
  };

  const formatNumber = (val?: number | null) => {
    if (val === undefined || val === null) return 'N/A';
    return val.toLocaleString(undefined, { maximumFractionDigits: 0 });
  };

  const isPositive = (coinInfo?.change24h ?? 0) >= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      data-testid="coin-detail-modal-backdrop"
    >
      <div
        className="bg-bg-panel border border-border/80 rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl relative text-text-primary"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="coin-detail-title"
      >
        {/* Header Section */}
        <div className="p-6 border-b border-border/60 bg-bg-base/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <CoinIcon symbol={cleanSymbol} logoUrl={coinInfo?.logoUrl} size="lg" />
            <div>
              <div className="flex items-center space-x-2.5">
                <h2 id="coin-detail-title" className="text-2xl font-black tracking-tight text-text-primary">
                  {coinInfo?.name || cleanSymbol}
                </h2>
                <span className="text-sm font-bold px-2 py-0.5 rounded bg-bg-hover text-text-secondary border border-border/60">
                  {cleanSymbol}
                </span>
                {coinInfo?.rank && (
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
                {formatCurrency(coinInfo?.price)}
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
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-bg-hover/80 hover:bg-bg-hover text-text-secondary hover:text-text-primary border border-border/80 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close coin details"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Navigation Tabs - ABOUT THE COIN IS FIRST */}
        <div className="flex items-center space-x-2 px-6 pt-4 border-b border-border/40 bg-bg-panel shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-3 px-3 text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
              activeTab === 'about'
                ? 'border-brand-yellow text-brand-yellow'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            📖 About {coinInfo?.name || cleanSymbol}
          </button>
          <button
            onClick={() => setActiveTab('tokenomics')}
            className={`pb-3 px-3 text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
              activeTab === 'tokenomics'
                ? 'border-brand-yellow text-brand-yellow'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            📊 Market Metrics & Tokenomics
          </button>
          <button
            onClick={() => setActiveTab('trading')}
            className={`pb-3 px-3 text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
              activeTab === 'trading'
                ? 'border-brand-yellow text-brand-yellow'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            ⚡ Trade & Wallets
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4 text-text-secondary">
              <div className="w-8 h-8 border-2 border-brand-yellow border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-medium">Fetching real-time cryptocurrency intelligence...</span>
            </div>
          ) : (
            <>
              {/* TAB 1: ABOUT THE COIN (SHOWN FIRST) */}
              {activeTab === 'about' && (
                <div className="space-y-6 animate-fade-in" data-testid="about-section">
                  {/* Headline Banner */}
                  {coinInfo?.headline && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-brand-yellow/10 via-brand-yellow/5 to-transparent border border-brand-yellow/20">
                      <p className="text-sm font-semibold text-text-primary leading-relaxed">
                        {coinInfo.headline}
                      </p>
                    </div>
                  )}

                  {/* Primary Narrative Description */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Comprehensive Overview & Architecture
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                      {coinInfo?.description}
                    </p>
                  </div>

                  {/* Key Highlights Grid */}
                  {coinInfo?.keyHighlights && coinInfo.keyHighlights.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                        Key Architectural Features & Capabilities
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {coinInfo.keyHighlights.map((hl, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-bg-base/60 border border-border/60 flex items-start space-x-3"
                          >
                            <span className="text-brand-yellow font-bold text-sm">✦</span>
                            <span className="text-xs font-medium text-text-primary leading-snug">
                              {hl}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technical & Consensus Specifications */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Technical & Consensus Specifications
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-xl bg-bg-base/60 border border-border/60">
                        <span className="text-[11px] text-text-secondary font-medium">Consensus</span>
                        <div className="text-xs font-bold text-text-primary mt-1">
                          {coinInfo?.consensusMechanism || 'N/A'}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-bg-base/60 border border-border/60">
                        <span className="text-[11px] text-text-secondary font-medium">Algorithm</span>
                        <div className="text-xs font-bold text-text-primary mt-1">
                          {coinInfo?.hashingAlgorithm || 'N/A'}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-bg-base/60 border border-border/60">
                        <span className="text-[11px] text-text-secondary font-medium">Genesis Date</span>
                        <div className="text-xs font-bold text-text-primary mt-1">
                          {coinInfo?.genesisDate || 'N/A'}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-bg-base/60 border border-border/60">
                        <span className="text-[11px] text-text-secondary font-medium">Founders / Core</span>
                        <div className="text-xs font-bold text-text-primary mt-1 truncate" title={coinInfo?.founders}>
                          {coinInfo?.founders || 'Decentralized Community'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Chain Smart Contracts */}
                  {coinInfo?.contracts && coinInfo.contracts.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                          Official Multi-Chain Smart Contract Addresses
                        </h3>
                        <span className="text-[11px] text-text-secondary/70">
                          {coinInfo.contracts.length} Verified Deployments
                        </span>
                      </div>
                      <div className="space-y-2">
                        {coinInfo.contracts.map((contract) => {
                          const isCopied = copiedAddress === contract.chain;
                          return (
                            <div
                              key={contract.chain}
                              className="p-3 rounded-xl bg-bg-base/60 border border-border/60 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="flex items-center space-x-3 min-w-0">
                                <span className="font-bold text-brand-yellow uppercase text-[11px] px-2 py-0.5 rounded bg-brand-yellow/10 border border-brand-yellow/20">
                                  {contract.chain}
                                </span>
                                <span className="font-semibold text-text-primary hidden sm:inline">
                                  {contract.chainName}
                                </span>
                                <span className="font-mono text-text-secondary truncate text-[11px] max-w-[200px] sm:max-w-xs md:max-w-md">
                                  {contract.address}
                                </span>
                              </div>
                              <button
                                onClick={() => copyToClipboard(contract.address, contract.chain)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                                  isCopied
                                    ? 'bg-trade-green/20 text-trade-green border border-trade-green/30'
                                    : 'bg-bg-hover hover:bg-border text-text-secondary hover:text-text-primary border border-border'
                                }`}
                              >
                                {isCopied ? '✓ Copied' : 'Copy'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Verified Links & Whitepapers */}
                  {coinInfo?.links && (
                    <div className="space-y-3 pt-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                        Official Resources & Intelligence Links
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {coinInfo.links.homepage && (
                          <a
                            href={coinInfo.links.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/70 text-xs font-semibold text-text-primary flex items-center space-x-1.5 transition-colors"
                          >
                            <span>🌐 Website</span>
                          </a>
                        )}
                        {coinInfo.links.whitepaper && (
                          <a
                            href={coinInfo.links.whitepaper}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-brand-yellow/10 hover:bg-brand-yellow/20 border border-brand-yellow/30 text-xs font-semibold text-brand-yellow flex items-center space-x-1.5 transition-colors"
                          >
                            <span>📄 Whitepaper</span>
                          </a>
                        )}
                        {coinInfo.links.github && (
                          <a
                            href={coinInfo.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/70 text-xs font-semibold text-text-primary flex items-center space-x-1.5 transition-colors"
                          >
                            <span>💻 GitHub</span>
                          </a>
                        )}
                        {coinInfo.links.twitter && (
                          <a
                            href={`https://twitter.com/${coinInfo.links.twitter}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/70 text-xs font-semibold text-text-primary flex items-center space-x-1.5 transition-colors"
                          >
                            <span>🐦 X (Twitter)</span>
                          </a>
                        )}
                        {coinInfo.links.blockchainSite?.map((explorer, i) => (
                          <a
                            key={i}
                            href={explorer}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/70 text-xs font-semibold text-text-primary flex items-center space-x-1.5 transition-colors"
                          >
                            <span>🔍 Explorer {i + 1}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: MARKET METRICS & TOKENOMICS */}
              {activeTab === 'tokenomics' && (
                <div className="space-y-6 animate-fade-in" data-testid="tokenomics-section">
                  {/* Tokenomics Narrative Summary */}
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

                  {/* Supply Dynamics Card */}
                  <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                        Circulating Supply Ratio
                      </span>
                      {coinInfo?.maxSupply && (
                        <span className="text-xs font-bold text-brand-yellow">
                          {((coinInfo.circulatingSupply / coinInfo.maxSupply) * 100).toFixed(1)}% of Hard Cap
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    {coinInfo?.maxSupply && (
                      <div className="w-full bg-bg-hover rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-brand-yellow h-2.5 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (coinInfo.circulatingSupply / coinInfo.maxSupply) * 100)}%`,
                          }}
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      <div>
                        <span className="text-[11px] text-text-secondary">Circulating Supply</span>
                        <div className="text-sm font-bold text-text-primary mt-0.5">
                          {formatNumber(coinInfo?.circulatingSupply)} {cleanSymbol}
                        </div>
                      </div>
                      <div>
                        <span className="text-[11px] text-text-secondary">Total Supply</span>
                        <div className="text-sm font-bold text-text-primary mt-0.5">
                          {formatNumber(coinInfo?.totalSupply)} {cleanSymbol}
                        </div>
                      </div>
                      <div>
                        <span className="text-[11px] text-text-secondary">Max Supply (Hard Cap)</span>
                        <div className="text-sm font-bold text-text-primary mt-0.5">
                          {coinInfo?.maxSupply ? `${formatNumber(coinInfo.maxSupply)} ${cleanSymbol}` : 'Infinite / Deflationary'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Valuation & 24h Trading High/Low */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60">
                      <span className="text-[11px] text-text-secondary font-medium">Market Cap</span>
                      <div className="text-sm font-bold text-text-primary mt-1">
                        {formatCurrency(coinInfo?.marketCap, 0)}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60">
                      <span className="text-[11px] text-text-secondary font-medium">24h Volume</span>
                      <div className="text-sm font-bold text-text-primary mt-1">
                        {formatCurrency(coinInfo?.volume24h, 0)}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60">
                      <span className="text-[11px] text-text-secondary font-medium">24h High</span>
                      <div className="text-sm font-bold text-trade-green mt-1">
                        {formatCurrency(coinInfo?.high24h)}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60">
                      <span className="text-[11px] text-text-secondary font-medium">24h Low</span>
                      <div className="text-sm font-bold text-trade-red mt-1">
                        {formatCurrency(coinInfo?.low24h)}
                      </div>
                    </div>
                  </div>

                  {/* Historical ATH & ATL */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-text-secondary font-medium">All-Time High (ATH)</span>
                        <div className="text-base font-black text-text-primary mt-0.5">
                          {formatCurrency(coinInfo?.ath)}
                        </div>
                        <span className="text-[10px] text-text-secondary/70">
                          {coinInfo?.athDate ? new Date(coinInfo.athDate).toLocaleDateString() : ''}
                        </span>
                      </div>
                      {coinInfo?.athChangePercentage !== undefined && (
                        <span className="text-xs font-bold text-trade-red px-2 py-1 rounded bg-trade-red/10 border border-trade-red/20">
                          {coinInfo.athChangePercentage.toFixed(1)}%
                        </span>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-bg-base/60 border border-border/60 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-text-secondary font-medium">All-Time Low (ATL)</span>
                        <div className="text-base font-black text-text-primary mt-0.5">
                          {formatCurrency(coinInfo?.atl)}
                        </div>
                        <span className="text-[10px] text-text-secondary/70">
                          {coinInfo?.atlDate ? new Date(coinInfo.atlDate).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-trade-green px-2 py-1 rounded bg-trade-green/10 border border-trade-green/20">
                        +Historic Low
                      </span>
                    </div>
                  </div>

                  {/* 7-Day Trend Chart */}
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
              )}

              {/* TAB 3: TRADING & WALLETS */}
              {activeTab === 'trading' && (
                <div className="space-y-6 animate-fade-in" data-testid="trading-section">
                  {/* Action Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Spot Trading */}
                    <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-xs font-bold text-brand-yellow uppercase tracking-wider">
                          Spot Trading
                        </span>
                        <div className="text-base font-bold text-text-primary mt-1">
                          {cleanSymbol}/USDT
                        </div>
                        <p className="text-xs text-text-secondary mt-1">
                          Trade with sub-millisecond execution and institutional order routing.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onClose();
                          navigate(`/trade?symbol=${cleanSymbol}USDT`);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-brand-yellow text-slate-950 font-bold text-xs hover:bg-yellow-400 transition-colors shadow-md cursor-pointer text-center"
                      >
                        Trade {cleanSymbol}/USDT
                      </button>
                    </div>

                    {/* Deposit */}
                    <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-xs font-bold text-trade-green uppercase tracking-wider">
                          Deposit Asset
                        </span>
                        <div className="text-base font-bold text-text-primary mt-1">
                          Receive {cleanSymbol}
                        </div>
                        <p className="text-xs text-text-secondary mt-1">
                          Dedicated user deposit address across multi-chain networks.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onClose();
                          if (onDepositClick) {
                            onDepositClick(cleanSymbol);
                          } else {
                            navigate('/trade?action=deposit');
                          }
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-trade-green/15 text-trade-green border border-trade-green/30 font-bold text-xs hover:bg-trade-green hover:text-white transition-colors cursor-pointer text-center"
                      >
                        Deposit {cleanSymbol}
                      </button>
                    </div>

                    {/* Withdraw */}
                    <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                          Withdraw Asset
                        </span>
                        <div className="text-base font-bold text-text-primary mt-1">
                          Send {cleanSymbol}
                        </div>
                        <p className="text-xs text-text-secondary mt-1">
                          Institutional cold custody security with multi-sig protection.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onClose();
                          if (onWithdrawClick) {
                            onWithdrawClick(cleanSymbol);
                          } else {
                            navigate('/trade?action=withdraw');
                          }
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-bg-hover hover:bg-border text-text-primary border border-border/80 font-bold text-xs transition-colors cursor-pointer text-center"
                      >
                        Withdraw {cleanSymbol}
                      </button>
                    </div>
                  </div>

                  {/* Institutional Trading Tiers */}
                  <div className="p-5 rounded-2xl bg-bg-base/60 border border-border/60 space-y-3">
                    <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                      Oenexa Institutional Fee Schedule
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-bg-panel border border-border/40">
                        <span className="text-text-secondary text-[11px]">Maker Fee</span>
                        <div className="text-brand-yellow font-bold mt-0.5">0.00% (Zero Fee)</div>
                      </div>
                      <div className="p-3 rounded-xl bg-bg-panel border border-border/40">
                        <span className="text-text-secondary text-[11px]">Taker Fee</span>
                        <div className="text-text-primary font-bold mt-0.5">0.05%</div>
                      </div>
                      <div className="p-3 rounded-xl bg-bg-panel border border-border/40">
                        <span className="text-text-secondary text-[11px]">Execution Speed</span>
                        <div className="text-trade-green font-bold mt-0.5">&lt; 1 millisecond</div>
                      </div>
                      <div className="p-3 rounded-xl bg-bg-panel border border-border/40">
                        <span className="text-text-secondary text-[11px]">Custody Reserve</span>
                        <div className="text-text-primary font-bold mt-0.5">95% Cold Storage</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-border/40 bg-bg-base/60 backdrop-blur-md flex items-center justify-between text-xs text-text-secondary shrink-0">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2 h-2 rounded-full bg-trade-green" />
            <span className="font-medium">Data feed sourced via CoinGecko & Binance institutional APIs</span>
          </div>
          <button
            onClick={() => {
              onClose();
              navigate(`/trade?symbol=${cleanSymbol}USDT`);
            }}
            className="font-bold text-brand-yellow hover:text-yellow-400 transition-colors flex items-center gap-1 cursor-pointer"
          >
            Open {cleanSymbol}/USDT Terminal →
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoinDetailModal;
