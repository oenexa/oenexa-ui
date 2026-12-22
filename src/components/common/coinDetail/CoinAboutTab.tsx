import React from 'react';
import type { InDepthCoinInfo } from '../../../services/coinInfoService';
import { buildTwitterUrl, sanitizeExternalUrl } from './coinFormatters';

export interface CopyFeedback {
  chain: string;
  ok: boolean;
}

export interface CoinAboutTabProps {
  coinInfo: InDepthCoinInfo | null;
  copyFeedback: CopyFeedback | null;
  onCopyAddress: (address: string, chain: string) => void;
}

interface ResourceLinkItem {
  key: string;
  href: string;
  label: string;
  featured?: boolean;
}

const DEFAULT_LINK_CLASS =
  'px-3 py-1.5 rounded-lg bg-bg-base/80 hover:bg-bg-hover border border-border/70 text-xs font-semibold text-text-primary flex items-center space-x-1.5 transition-colors';
const FEATURED_LINK_CLASS =
  'px-3 py-1.5 rounded-lg bg-brand-yellow/10 hover:bg-brand-yellow/20 border border-brand-yellow/30 text-xs font-semibold text-brand-yellow flex items-center space-x-1.5 transition-colors';

function buildResourceLinks(coinInfo: InDepthCoinInfo | null): ResourceLinkItem[] {
  const links = coinInfo?.links;
  if (!links) return [];

  const items: ResourceLinkItem[] = [];
  const pushIfValid = (key: string, href: string | null, label: string, featured = false) => {
    if (href) items.push({ key, href, label, featured });
  };

  pushIfValid('homepage', sanitizeExternalUrl(links.homepage), '🌐 Website');
  pushIfValid('whitepaper', sanitizeExternalUrl(links.whitepaper), '📄 Whitepaper', true);
  pushIfValid('github', sanitizeExternalUrl(links.github), '💻 GitHub');
  pushIfValid('twitter', buildTwitterUrl(links.twitter), '🐦 X (Twitter)');

  links.blockchainSite?.forEach((explorer, index) => {
    pushIfValid(
      `explorer-${index}-${explorer}`,
      sanitizeExternalUrl(explorer),
      `🔍 Explorer ${index + 1}`
    );
  });

  return items;
}

/**
 * Renders the "About" tab with architecture highlights, consensus specs,
 * multi-chain contract addresses, and sanitized official links.
 */
export const CoinAboutTab: React.FC<CoinAboutTabProps> = ({
  coinInfo,
  copyFeedback,
  onCopyAddress,
}) => {
  const specs = [
    { label: 'Consensus', value: coinInfo?.consensusMechanism || 'N/A' },
    { label: 'Algorithm', value: coinInfo?.hashingAlgorithm || 'N/A' },
    { label: 'Genesis Date', value: coinInfo?.genesisDate || 'N/A' },
    {
      label: 'Founders / Core',
      value: coinInfo?.founders || 'Decentralized Community',
      truncate: true,
    },
  ];

  const resourceLinks = buildResourceLinks(coinInfo);

  return (
    <div
      className="space-y-6 animate-fade-in"
      data-testid="about-section"
      role="tabpanel"
      id="coin-tabpanel-about"
      aria-labelledby="coin-tab-about"
    >
      {coinInfo?.headline && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-brand-yellow/10 via-brand-yellow/5 to-transparent border border-brand-yellow/20">
          <p className="text-sm font-semibold text-text-primary leading-relaxed">
            {coinInfo.headline}
          </p>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
          Comprehensive Overview & Architecture
        </h3>
        <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
          {coinInfo?.description}
        </p>
      </div>

      {coinInfo?.keyHighlights && coinInfo.keyHighlights.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Key Architectural Features & Capabilities
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {coinInfo.keyHighlights.map((highlight) => (
              <div
                key={highlight}
                className="p-3.5 rounded-xl bg-bg-base/60 border border-border/60 flex items-start space-x-3"
              >
                <span className="text-brand-yellow font-bold text-sm" aria-hidden="true">
                  ✦
                </span>
                <span className="text-xs font-medium text-text-primary leading-snug">
                  {highlight}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
          Technical & Consensus Specifications
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {specs.map((spec) => (
            <div key={spec.label} className="p-3 rounded-xl bg-bg-base/60 border border-border/60">
              <span className="text-[11px] text-text-secondary font-medium">{spec.label}</span>
              <div
                className={`text-xs font-bold text-text-primary mt-1 ${spec.truncate ? 'truncate' : ''}`}
                title={spec.truncate ? spec.value : undefined}
              >
                {spec.value}
              </div>
            </div>
          ))}
        </div>
      </div>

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
              const isCurrentChain = copyFeedback?.chain === contract.chain;
              const isCopied = isCurrentChain && copyFeedback.ok;
              const isCopyFailed = isCurrentChain && !copyFeedback.ok;
              const buttonClass = isCopied
                ? 'bg-trade-green/20 text-trade-green border border-trade-green/30'
                : isCopyFailed
                  ? 'bg-trade-red/20 text-trade-red border border-trade-red/30'
                  : 'bg-bg-hover hover:bg-border text-text-secondary hover:text-text-primary border border-border';

              return (
                <div
                  key={`${contract.chain}-${contract.address}`}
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
                    type="button"
                    onClick={() => onCopyAddress(contract.address, contract.chain)}
                    aria-label={`Copy ${contract.chain} contract address`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${buttonClass}`}
                  >
                    {isCopied ? '✓ Copied' : isCopyFailed ? 'Copy failed' : 'Copy'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {resourceLinks.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Official Resources & Intelligence Links
          </h3>
          <div className="flex flex-wrap gap-2">
            {resourceLinks.map((link) => (
              <a
                key={link.key}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={link.featured ? FEATURED_LINK_CLASS : DEFAULT_LINK_CLASS}
              >
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
