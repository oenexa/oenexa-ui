import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { coinInfoService, type InDepthCoinInfo } from '../../services/coinInfoService';
import { CoinAboutTab, type CopyFeedback } from './coinDetail/CoinAboutTab';
import { CoinDetailHeader } from './coinDetail/CoinDetailHeader';
import { CoinTokenomicsTab } from './coinDetail/CoinTokenomicsTab';
import { CoinTradingTab } from './coinDetail/CoinTradingTab';
import { normalizeCoinSymbol } from './coinDetail/coinFormatters';

export interface CoinDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string; // e.g. "BTC", "ETH", "USDT"
  onDepositClick?: (symbol: string) => void;
  onWithdrawClick?: (symbol: string) => void;
  coinInfoProvider?: Pick<typeof coinInfoService, 'getCoinDetail'>;
}

type TabType = 'about' | 'tokenomics' | 'trading';

const TAB_ORDER: readonly TabType[] = ['about', 'tokenomics', 'trading'];
const COPY_FEEDBACK_DURATION_MS = 2000;

/**
 * Displays in-depth cryptocurrency intelligence, tokenomics, and trading actions
 * in an accessible modal dialog, defaulting to the "About" tab first.
 *
 * Architectural notes:
 * - Tab panels and URL/currency formatters live under `./coinDetail/` to enforce
 *   single-responsibility boundaries (< 385 LOC ceiling).
 * - External URLs and asset logos are protocol-validated before rendering.
 * - Dialog manages initial focus, Escape dismissal, roving tab navigation,
 *   and focus restoration on close.
 */
export const CoinDetailModal: React.FC<CoinDetailModalProps> = ({
  isOpen,
  onClose,
  symbol,
  onDepositClick,
  onWithdrawClick,
  coinInfoProvider = coinInfoService,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('about');
  const [coinInfo, setCoinInfo] = useState<InDepthCoinInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const copyTimerRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<TabType, HTMLButtonElement | null>>>({});
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const cleanSymbol = normalizeCoinSymbol(symbol);

  const clearCopyTimer = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return clearCopyTimer;
  }, [clearCopyTimer]);

  // Capture trigger element focus on open and restore it when the modal closes.
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    return () => {
      const previous = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (previous && previous.isConnected) {
        previous.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      clearCopyTimer();
      setCopyFeedback(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setLoadError(null);
    setCoinInfo(null);
    setCopyFeedback(null);
    setActiveTab('about'); // Requirement: Always show "About the coin" FIRST

    coinInfoProvider
      .getCoinDetail(cleanSymbol)
      .then((info) => {
        if (isMounted) {
          setCoinInfo(info);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load asset details.');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, cleanSymbol, reloadToken, clearCopyTimer, coinInfoProvider]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const scheduleCopyReset = useCallback(() => {
    clearCopyTimer();
    copyTimerRef.current = window.setTimeout(() => {
      setCopyFeedback(null);
      copyTimerRef.current = null;
    }, COPY_FEEDBACK_DURATION_MS);
  }, [clearCopyTimer]);

  const copyToClipboard = useCallback(
    async (text: string, identifier: string) => {
      try {
        if (!navigator.clipboard?.writeText) {
          throw new Error('Clipboard API unavailable');
        }
        await navigator.clipboard.writeText(text);
        setCopyFeedback({ chain: identifier, ok: true });
      } catch {
        setCopyFeedback({ chain: identifier, ok: false });
      }
      scheduleCopyReset();
    },
    [scheduleCopyReset]
  );

  const handleTabListKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const currentIndex = TAB_ORDER.indexOf(activeTab);
      let nextIndex: number | null = null;

      if (e.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % TAB_ORDER.length;
      } else if (e.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length;
      } else if (e.key === 'Home') {
        nextIndex = 0;
      } else if (e.key === 'End') {
        nextIndex = TAB_ORDER.length - 1;
      }

      if (nextIndex !== null) {
        e.preventDefault();
        const nextTab = TAB_ORDER[nextIndex];
        setActiveTab(nextTab);
        tabButtonRefs.current[nextTab]?.focus();
      }
    },
    [activeTab]
  );

  const handleOpenTrade = useCallback(() => {
    onClose();
    navigate(`/trade?symbol=${cleanSymbol}USDT`);
  }, [cleanSymbol, navigate, onClose]);

  const handleDeposit = useCallback(() => {
    onClose();
    if (onDepositClick) {
      onDepositClick(cleanSymbol);
    } else {
      navigate('/trade?action=deposit');
    }
  }, [cleanSymbol, navigate, onClose, onDepositClick]);

  const handleWithdraw = useCallback(() => {
    onClose();
    if (onWithdrawClick) {
      onWithdrawClick(cleanSymbol);
    } else {
      navigate('/trade?action=withdraw');
    }
  }, [cleanSymbol, navigate, onClose, onWithdrawClick]);

  const displayName = coinInfo?.name || cleanSymbol;

  const tabs = useMemo<{ id: TabType; label: string }[]>(
    () => [
      { id: 'about', label: `📖 About ${displayName}` },
      { id: 'tokenomics', label: '📊 Market Metrics & Tokenomics' },
      { id: 'trading', label: '⚡ Trade & Wallets' },
    ],
    [displayName]
  );

  if (!isOpen) return null;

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
        <CoinDetailHeader
          coinInfo={coinInfo}
          cleanSymbol={cleanSymbol}
          displayName={displayName}
          isPositive={isPositive}
          onClose={onClose}
          closeButtonRef={closeButtonRef}
        />

        {/* Navigation Tabs - ABOUT THE COIN IS FIRST */}
        <div
          className="flex items-center space-x-2 px-6 pt-4 border-b border-border/40 bg-bg-panel shrink-0 overflow-x-auto"
          role="tablist"
          aria-label="Coin detail sections"
          onKeyDown={handleTabListKeyDown}
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`coin-tab-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-controls={`coin-tabpanel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 px-3 text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
                  isSelected
                    ? 'border-brand-yellow text-brand-yellow'
                    : 'border-transparent text-text-secondary hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div
              className="py-20 flex flex-col items-center justify-center space-y-4 text-text-secondary"
              role="status"
              aria-live="polite"
            >
              <div className="w-8 h-8 border-2 border-brand-yellow border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-medium">
                Fetching real-time cryptocurrency intelligence...
              </span>
            </div>
          ) : loadError ? (
            <div
              className="py-16 flex flex-col items-center justify-center text-center space-y-3"
              role="alert"
            >
              <p className="text-sm font-semibold text-trade-red">{loadError}</p>
              <button
                type="button"
                onClick={() => setReloadToken((prev) => prev + 1)}
                className="px-4 py-2 rounded-xl bg-brand-yellow text-slate-950 font-bold text-xs hover:bg-yellow-400 transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'about' && (
                <CoinAboutTab
                  coinInfo={coinInfo}
                  copyFeedback={copyFeedback}
                  onCopyAddress={copyToClipboard}
                />
              )}
              {activeTab === 'tokenomics' && (
                <CoinTokenomicsTab
                  coinInfo={coinInfo}
                  cleanSymbol={cleanSymbol}
                  isPositive={isPositive}
                />
              )}
              {activeTab === 'trading' && (
                <CoinTradingTab
                  cleanSymbol={cleanSymbol}
                  onTradeClick={handleOpenTrade}
                  onDepositClick={handleDeposit}
                  onWithdrawClick={handleWithdraw}
                />
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-border/40 bg-bg-base/60 backdrop-blur-md flex items-center justify-between text-xs text-text-secondary shrink-0">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2 h-2 rounded-full bg-trade-green" />
            <span className="font-medium">
              Data feed sourced via CoinGecko & Binance institutional APIs
            </span>
          </div>
          <button
            type="button"
            onClick={handleOpenTrade}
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
