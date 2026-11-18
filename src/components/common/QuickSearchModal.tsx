import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CoinIcon } from './CoinIcon';
import { CoinDetailModal } from './CoinDetailModal';
import { useMarketList } from '../../hooks/useMarketData';

export interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickNavLinks = [
  { label: 'Spot Trading Terminal', path: '/trade', icon: '📊', category: 'Exchange' },
  { label: 'Markets Overview & Coin Directory', path: '/markets', icon: '📈', category: 'Markets' },
  { label: 'Create Verified Account', path: '/register', icon: '✨', category: 'Auth' },
  { label: 'Sign In to Terminal', path: '/login', icon: '🔐', category: 'Auth' },
];

// Keyword mappings for search refinement
const COIN_KEYWORD_MAP: Record<string, string[]> = {
  BTC: ['bitcoin', 'digital gold', 'satoshi', 'store of value', 'layer 1', 'pow'],
  ETH: ['ethereum', 'smart contracts', 'vitalik', 'gas', 'evm', 'defi', 'layer 1'],
  USDT: ['tether', 'dollar', 'stablecoin', 'usd', 'trc20', 'erc20', 'fiat'],
  USDC: ['circle', 'usd coin', 'centre', 'dollar', 'stablecoin', 'fiat'],
  BNB: ['binance', 'bsc', 'binance smart chain', 'bep20', 'cz'],
  SOL: ['solana', 'fast', 'anatoly', 'spl', 'high tps', 'layer 1'],
  TRX: ['tron', 'justin sun', 'trc20', 'trc10', 'dpos'],
  XRP: ['ripple', 'xrp ledger', 'payments', 'cross border', 'interledger'],
  MATIC: ['polygon', 'layer 2', 'sidechain', 'zk', 'scaling'],
  DOGE: ['dogecoin', 'doge', 'meme', 'elon', 'shiba', 'community'],
  ADA: ['cardano', 'charles hoskinson', 'pos', 'research', 'ouroboros'],
  AVAX: ['avalanche', 'subnet', 'ava labs', 'snow', 'layer 1'],
  DOT: ['polkadot', 'gavin wood', 'parachain', 'relay chain', 'interoperability'],
  LINK: ['chainlink', 'oracle', 'sergey nazarov', 'data feeds', 'ccip'],
  ATOM: ['cosmos', 'tendermint', 'ibc', 'internet of blockchains'],
  SUI: ['sui network', 'mysten labs', 'move', 'high throughput'],
};

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedCoinForModal, setSelectedCoinForModal] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const { coins } = useMarketList();

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery('');
      setSelectedCoinForModal(null);
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (selectedCoinForModal) {
          setSelectedCoinForModal(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedCoinForModal, onClose]);

  const filteredCoins = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return coins.slice(0, 8); // popular default assets

    return coins.filter((c) => {
      const sym = c.symbol.toLowerCase();
      const name = c.name.toLowerCase();
      const cat = (c.category || '').toLowerCase();
      const keywords = COIN_KEYWORD_MAP[c.symbol.toUpperCase()] || [];

      return (
        sym.includes(q) ||
        name.includes(q) ||
        cat.includes(q) ||
        keywords.some((k) => k.includes(q))
      );
    });
  }, [coins, query]);

  const filteredNavLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickNavLinks;
    return quickNavLinks.filter(
      (item) => item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Search Modal"
        className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4 bg-black/70 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      >
        <div
          className="bg-bg-panel border border-border/90 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input Bar */}
          <div className="flex items-center px-4 py-3.5 border-b border-border/70 relative bg-bg-base/50">
            <span role="img" aria-label="search" className="text-lg mr-3 select-none text-text-secondary">
              🔍
            </span>

            <input
              ref={inputRef}
              type="text"
              role="searchbox"
              aria-label="Search coins, pairs, and pages"
              placeholder="Search any cryptocurrency (e.g. BTC, ETH, USDT, Solana, meme, DeFi)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
            />

            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-text-secondary hover:text-text-primary text-xs mr-2 px-2 py-1 rounded bg-bg-hover cursor-pointer"
                title="Clear Search"
              >
                Clear
              </button>
            )}

            <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-text-secondary bg-bg-hover border border-border/80 rounded-md">
              ESC
            </kbd>
          </div>

          {/* Results Container */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
            {/* Cryptocurrency Assets Section */}
            <div>
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                  {query ? 'Matching Cryptocurrencies' : 'Popular Trading Assets'}
                </span>
                <span className="text-[10px] text-text-muted">
                  {filteredCoins.length} {filteredCoins.length === 1 ? 'Coin' : 'Coins'}
                </span>
              </div>

              {filteredCoins.length === 0 ? (
                <div className="py-8 text-center text-xs text-text-secondary">
                  No cryptocurrency found matching "{query}". Try searching by ticker (e.g. BTC, ETH) or name (Solana).
                </div>
              ) : (
                <div className="space-y-1.5">
                  {filteredCoins.map((coin) => {
                    const isPositive = coin.change24h >= 0;
                    return (
                      <div
                        key={coin.pair}
                        className="flex items-center justify-between p-3 rounded-xl bg-bg-base/40 hover:bg-bg-hover/80 border border-border/50 hover:border-brand-yellow/30 transition-all cursor-pointer group"
                      >
                        <div
                          className="flex items-center space-x-3 flex-1"
                          onClick={() => {
                            navigate(`/trade?symbol=${coin.pair}`);
                            onClose();
                          }}
                        >
                          <CoinIcon symbol={coin.symbol} size="md" />
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-bold text-text-primary group-hover:text-brand-yellow transition-colors font-mono">
                                {coin.symbol}
                              </span>
                              <span className="text-xs text-text-muted">/USDT</span>
                              <span className="text-[9px] font-semibold px-2 py-0.5 rounded bg-bg-panel border border-border/60 text-text-secondary">
                                {coin.category || 'Layer 1'}
                              </span>
                            </div>
                            <div className="text-xs text-text-secondary truncate max-w-[180px] sm:max-w-xs">
                              {coin.name}
                            </div>
                          </div>
                        </div>

                        {/* Price & 24h Change */}
                        <div
                          className="text-right px-3 cursor-pointer"
                          onClick={() => {
                            navigate(`/trade?symbol=${coin.pair}`);
                            onClose();
                          }}
                        >
                          <div className="text-sm font-mono font-bold text-text-primary">
                            ${coin.price.toLocaleString(undefined, { minimumFractionDigits: coin.precision, maximumFractionDigits: coin.precision })}
                          </div>
                          <div
                            className={`text-xs font-semibold ${
                              isPositive ? 'text-trade-green' : 'text-trade-red'
                            }`}
                          >
                            {isPositive ? '+' : ''}
                            {coin.change24h.toFixed(2)}%
                          </div>
                        </div>

                        {/* Quick Actions (Info & Trade) */}
                        <div className="flex items-center space-x-1.5 pl-2 border-l border-border/60">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCoinForModal(coin.symbol);
                            }}
                            type="button"
                            className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-bg-panel border border-border hover:border-brand-yellow/50 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                            title={`View deep coin details for ${coin.symbol}`}
                          >
                            Info
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/trade?symbol=${coin.pair}`);
                              onClose();
                            }}
                            type="button"
                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-brand-yellow text-slate-950 hover:bg-yellow-400 transition-colors cursor-pointer shadow-sm"
                            title={`Trade ${coin.symbol}/USDT`}
                          >
                            Trade
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Navigation Pages Section */}
            <div className="pt-2 border-t border-border/50">
              <div className="text-[11px] font-bold text-text-secondary uppercase tracking-wider px-2 mb-2">
                Platform Navigation & Tools
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredNavLinks.map((item) => (
                  <div
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      onClose();
                    }}
                    className="flex items-center space-x-3 p-2.5 rounded-xl bg-bg-base/30 hover:bg-bg-hover transition-colors cursor-pointer group border border-border/40"
                  >
                    <span className="text-lg">{item.icon}</span>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-text-primary group-hover:text-brand-yellow transition-colors">
                        {item.label}
                      </span>
                      <span className="text-[10px] text-text-muted">{item.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer / Shortcut Navigation */}
          <div className="px-4 py-2.5 bg-bg-base/80 border-t border-border/70 flex items-center justify-between text-xs text-text-secondary">
            <div className="flex items-center space-x-3 text-[11px]">
              <span><kbd className="px-1.5 py-0.5 rounded bg-bg-panel border border-border text-[10px]">Enter</kbd> Trade</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-bg-panel border border-border text-[10px]">ESC</kbd> Close</span>
            </div>
            <span className="text-xs font-semibold text-brand-yellow">OENEXA Universal Asset Search</span>
          </div>
        </div>
      </div>

      {/* Deep Coin Information Modal */}
      {selectedCoinForModal && (
        <CoinDetailModal
          isOpen={true}
          onClose={() => setSelectedCoinForModal(null)}
          symbol={selectedCoinForModal}
        />
      )}
    </>
  );
};

export default QuickSearchModal;
