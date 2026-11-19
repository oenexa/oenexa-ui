import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RealCoin } from '../../services/marketTypes';

const DEFAULT_POPULAR_COINS: RealCoin[] = [
  {
    id: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin',
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    current_price: 64250.0,
    current_price_eur: 59100.0,
    market_cap: 1250000000000,
    market_cap_rank: 1,
    total_volume: 32000000000,
    high_24h: 65100.0,
    low_24h: 63200.0,
    price_change_24h: 1530.0,
    price_change_percentage_24h: 2.45,
    circulating_supply: 19700000,
    total_supply: 21000000,
    max_supply: 21000000,
    ath: 73750.0,
    atl: 67.81,
    sparkline_in_7d: { price: [62000, 63000, 64250] },
    last_updated: new Date().toISOString(),
  },
  {
    id: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    current_price: 3450.0,
    current_price_eur: 3175.0,
    market_cap: 415000000000,
    market_cap_rank: 2,
    total_volume: 18000000000,
    high_24h: 3520.0,
    low_24h: 3410.0,
    price_change_24h: -42.0,
    price_change_percentage_24h: -1.2,
    circulating_supply: 120000000,
    total_supply: 120000000,
    max_supply: null,
    ath: 4891.7,
    atl: 0.42,
    sparkline_in_7d: { price: [3500, 3480, 3450] },
    last_updated: new Date().toISOString(),
  },
  {
    id: 'solana',
    symbol: 'SOL',
    name: 'Solana',
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 155.0,
    current_price_eur: 142.5,
    market_cap: 72000000000,
    market_cap_rank: 5,
    total_volume: 6000000000,
    high_24h: 158.0,
    low_24h: 146.0,
    price_change_24h: 8.2,
    price_change_percentage_24h: 5.6,
    circulating_supply: 465000000,
    total_supply: 580000000,
    max_supply: null,
    ath: 260.06,
    atl: 0.5,
    sparkline_in_7d: { price: [145, 150, 155] },
    last_updated: new Date().toISOString(),
  },
];

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  coins?: RealCoin[];
}

export const QuickSearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  coins = [],
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const activeCoins = coins.length > 0 ? coins : DEFAULT_POPULAR_COINS;

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const matches = query.trim()
    ? activeCoins
        .filter(
          (c) =>
            c.name.toLowerCase().includes(query.toLowerCase()) ||
            c.symbol.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 8)
    : activeCoins.slice(0, 8);

  const handleSelect = (symbol: string) => {
    onClose();
    navigate(`/trade/${symbol}_USDT`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm p-4 sm:p-6 md:p-20 flex justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#0D1015] border border-[#1F242D] rounded-2xl shadow-2xl overflow-hidden self-start"
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#1F242D] flex items-center space-x-3">
          <span className="text-[#848E9C]">🔍</span>
          <input
            role="searchbox"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search coin name or symbol (e.g. BTC, ETH, SOL)..."
            className="w-full bg-transparent text-sm text-white placeholder-[#848E9C] focus:outline-none font-sans"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-xs px-2 py-1 rounded bg-[#141820] text-[#848E9C] hover:text-white"
          >
            ESC
          </button>
        </div>

        {/* Section Header */}
        <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#848E9C] bg-[#141820]/50 border-b border-[#1F242D]/40">
          {query.trim() ? 'Matching Cryptocurrencies' : 'Popular Trading Assets'}
        </div>

        {/* Results List */}
        <div className="divide-y divide-[#1F242D]/40 max-h-96 overflow-y-auto p-2">
          {matches.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#848E9C]">
              No cryptocurrencies matching &quot;{query}&quot;
            </div>
          ) : (
            matches.map((coin) => {
              const isPositive = coin.price_change_percentage_24h >= 0;

              return (
                <button
                  key={coin.id}
                  type="button"
                  onClick={() => handleSelect(coin.symbol)}
                  className="w-full p-2.5 rounded-xl hover:bg-[#141820] flex items-center justify-between transition-colors text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-[#00F0FF] transition-colors flex items-center space-x-1">
                        <span>{coin.symbol}</span>
                        <span className="text-[#848E9C] font-normal">/USDT</span>
                      </div>
                      <div className="text-[10px] text-[#848E9C]">{coin.name}</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-xs font-bold text-white tabular-nums">
                      ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${
                        isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {coin.price_change_percentage_24h.toFixed(2)}%
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickSearchModal;
