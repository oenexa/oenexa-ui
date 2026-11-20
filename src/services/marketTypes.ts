export type QuoteCurrency = 'USD' | 'EUR';
export type ChartPosition = 'top' | 'bottom' | 'hidden';

export interface RealCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  current_price_eur: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  atl: number;
  sparkline_in_7d?: {
    price: number[];
  };
  last_updated: string;
  isNativeL1?: boolean;
}

export interface DeepCoinMetadata {
  id: string;
  symbol: string;
  name: string;
  description: string;
  homepage: string;
  explorer: string;
  market_cap_rank: number;
  market_cap: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  max_supply: number | null;
  ath: number;
  atl: number;
  ath_change_percentage: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d: number;
  price_change_percentage_30d: number;
}

export interface KlineCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OrderBookLevel {
  price: number;
  amount: number;
  total: number;
}

export interface RecentTradeItem {
  id: string;
  price: number;
  amount: number;
  time: string | number;
  side: 'buy' | 'sell';
  isBuyerMaker?: boolean;
}

export interface PaperOrder {
  id: string;
  pair: string;
  symbol?: string;
  side: 'buy' | 'sell';
  type: 'limit' | 'market';
  price: number;
  amount: number;
  filled: number;
  total: number;
  createdAt: string | number;
  timestamp?: number;
  status: 'open' | 'filled' | 'canceled';
}

export interface PortfolioBalance {
  symbol: string;
  free: number;
  locked: number;
  name?: string;
  currentPriceUsd?: number;
  currentPriceEur?: number;
  totalValueUsd?: number;
  totalValueEur?: number;
  change24h?: number;
}
