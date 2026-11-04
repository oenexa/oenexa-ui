import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CoinIcon } from './CoinIcon';
import { useMarketList } from '../../hooks/useMarketData';

export interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickNavLinks = [
  { label: 'Spot Trading Terminal', path: '/trade', icon: '📊', category: 'Exchange' },
  { label: 'Markets Overview', path: '/markets', icon: '📈', category: 'Markets' },
  { label: 'Create Account', path: '/register', icon: '✨', category: 'Auth' },
  { label: 'Sign In', path: '/login', icon: '🔐', category: 'Auth' },
];

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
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
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredCoins = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return coins.slice(0, 6); // default popular recommendations
    return coins.filter(
      (c) => c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search Modal"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/65 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-bg-panel border border-border/90 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[82vh] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-border/70 relative">
          <svg
            className="w-5 h-5 text-text-secondary mr-3 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>

          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            aria-label="Search coins, pairs, and pages"
            placeholder="Search crypto assets, trading pairs, or pages..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
          />

          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-text-secondary hover:text-text-primary text-xs mr-2 p-1"
              title="Clear"
            >
              ✕
            </button>
          )}

          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-text-secondary bg-bg-hover border border-border/80 rounded-md">
            ESC
          </kbd>
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Cryptocurrency Assets Section */}
          <div>
            <div className="text-[11px] font-bold text-text-secondary uppercase tracking-wider px-2 mb-2">
              {query ? 'Matching Cryptocurrencies' : 'Popular Trading Assets'}
            </div>

            {filteredCoins.length === 0 ? (
              <div className="py-4 text-center text-xs text-text-secondary">
                No crypto assets found matching "{query}"
              </div>
            ) : (
              <div className="space-y-1">
                {filteredCoins.map((coin) => {
                  const isPositive = coin.change24h >= 0;
                  return (
                    <div
                      key={coin.pair}
                      onClick={() => {
                        navigate(`/trade?symbol=${coin.pair}`);
                        onClose();
                      }}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-bg-hover transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center space-x-3">
                        <CoinIcon symbol={coin.symbol} size="sm" />
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-bold text-text-primary group-hover:text-brand-yellow transition-colors">
                              {coin.symbol}
                            </span>
                            <span className="text-[10px] text-text-muted">/USDT</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-bg-base border border-border/50 text-text-secondary">
                              {coin.category}
                            </span>
                          </div>
                          <div className="text-[11px] text-text-secondary truncate max-w-[140px] sm:max-w-none">
                            {coin.name}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-text-primary">
                          ${coin.price.toLocaleString(undefined, { minimumFractionDigits: coin.precision, maximumFractionDigits: coin.precision })}
                        </div>
                        <div
                          className={`text-[11px] font-semibold ${
                            isPositive ? 'text-trade-green' : 'text-trade-red'
                          }`}
                        >
                          {isPositive ? '+' : ''}
                          {coin.change24h.toFixed(2)}%
                        </div>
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
              Platform Navigation
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {filteredNavLinks.map((item) => (
                <div
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-bg-hover transition-colors cursor-pointer group"
                >
                  <span className="text-base">{item.icon}</span>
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

        {/* Footer / Helper bar */}
        <div className="px-4 py-2 bg-bg-base/70 border-t border-border/60 flex items-center justify-between text-[11px] text-text-secondary">
          <div className="flex items-center space-x-3">
            <span>Navigation: <kbd className="px-1.5 py-0.5 rounded bg-bg-panel border border-border text-[10px]">Click</kbd></span>
            <span>Close: <kbd className="px-1.5 py-0.5 rounded bg-bg-panel border border-border text-[10px]">ESC</kbd></span>
          </div>
          <span className="font-semibold text-brand-yellow">OENEXA Quick Search</span>
        </div>
      </div>
    </div>
  );
};

export default QuickSearchModal;
