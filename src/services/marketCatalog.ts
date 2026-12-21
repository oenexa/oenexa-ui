export interface CoinDefinition {
  symbol: string;
  name: string;
  pair: string;
  category: 'Popular' | 'Layer 1' | 'DeFi' | 'Meme' | 'AI';
  precision: number;
  defaultPrice: number;
  defaultChange: number;
}

export interface CoinMarketData {
  symbol: string;
  name: string;
  pair: string;
  category: 'Popular' | 'Layer 1' | 'DeFi' | 'Meme' | 'AI';
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  baseVolume24h: number;
  precision: number;
  sparkline: number[];
  lastUpdate: number;
  direction?: 'up' | 'down' | 'neutral';
}

export const OFFICIAL_COINS: CoinDefinition[] = [
  { symbol: 'ONXC', name: 'Oenexa (Native)', pair: 'ONXCUSDT', category: 'Layer 1', precision: 4, defaultPrice: 12.50, defaultChange: 8.45 },
  { symbol: 'BTC', name: 'Bitcoin', pair: 'BTCUSDT', category: 'Popular', precision: 2, defaultPrice: 75140, defaultChange: 1.2 },
  { symbol: 'ETH', name: 'Ethereum', pair: 'ETHUSDT', category: 'Popular', precision: 2, defaultPrice: 2130, defaultChange: 0.5 },
  { symbol: 'USDT', name: 'Tether USD', pair: 'USDTUSDT', category: 'Popular', precision: 4, defaultPrice: 1.0000, defaultChange: 0.0 },
  { symbol: 'USDC', name: 'USD Coin', pair: 'USDCUSDT', category: 'Popular', precision: 4, defaultPrice: 1.0000, defaultChange: 0.01 },
  { symbol: 'SOL', name: 'Solana', pair: 'SOLUSDT', category: 'Layer 1', precision: 2, defaultPrice: 185.0, defaultChange: 2.1 },
  { symbol: 'BNB', name: 'BNB', pair: 'BNBUSDT', category: 'Popular', precision: 2, defaultPrice: 690, defaultChange: 1.2 },
  { symbol: 'XRP', name: 'XRP', pair: 'XRPUSDT', category: 'Popular', precision: 4, defaultPrice: 1.28, defaultChange: 2.1 },
  { symbol: 'DOGE', name: 'Dogecoin', pair: 'DOGEUSDT', category: 'Meme', precision: 4, defaultPrice: 0.145, defaultChange: 1.8 },
  { symbol: 'ADA', name: 'Cardano', pair: 'ADAUSDT', category: 'Layer 1', precision: 4, defaultPrice: 0.48, defaultChange: 0.5 },
  { symbol: 'AVAX', name: 'Avalanche', pair: 'AVAXUSDT', category: 'Layer 1', precision: 2, defaultPrice: 28.50, defaultChange: 1.4 },
  { symbol: 'TRX', name: 'TRON', pair: 'TRXUSDT', category: 'Layer 1', precision: 4, defaultPrice: 0.158, defaultChange: 0.5 },
  { symbol: 'MATIC', name: 'Polygon', pair: 'MATICUSDT', category: 'Layer 1', precision: 4, defaultPrice: 0.52, defaultChange: 1.1 },
  { symbol: 'DOT', name: 'Polkadot', pair: 'DOTUSDT', category: 'Layer 1', precision: 4, defaultPrice: 7.20, defaultChange: 0.8 },
  { symbol: 'LINK', name: 'Chainlink', pair: 'LINKUSDT', category: 'DeFi', precision: 2, defaultPrice: 16.80, defaultChange: 2.4 },
  { symbol: 'ATOM', name: 'Cosmos Hub', pair: 'ATOMUSDT', category: 'Layer 1', precision: 3, defaultPrice: 6.40, defaultChange: -0.4 },
  { symbol: 'SUI', name: 'Sui', pair: 'SUIUSDT', category: 'Layer 1', precision: 4, defaultPrice: 1.85, defaultChange: 3.2 },
  { symbol: 'NEAR', name: 'NEAR Protocol', pair: 'NEARUSDT', category: 'Layer 1', precision: 2, defaultPrice: 4.87, defaultChange: 1.6 },
  { symbol: 'LTC', name: 'Litecoin', pair: 'LTCUSDT', category: 'Popular', precision: 2, defaultPrice: 68.5, defaultChange: 0.6 },
  { symbol: 'UNI', name: 'Uniswap', pair: 'UNIUSDT', category: 'DeFi', precision: 2, defaultPrice: 7.85, defaultChange: 1.5 },
  { symbol: 'PEPE', name: 'Pepe', pair: 'PEPEUSDT', category: 'Meme', precision: 8, defaultPrice: 0.00000987, defaultChange: 4.1 },
  { symbol: 'SHIB', name: 'Shiba Inu', pair: 'SHIBUSDT', category: 'Meme', precision: 8, defaultPrice: 0.00001464, defaultChange: 2.4 },
  { symbol: 'APT', name: 'Aptos', pair: 'APTUSDT', category: 'Layer 1', precision: 2, defaultPrice: 8.12, defaultChange: 1.8 },
  { symbol: 'RENDER', name: 'Render', pair: 'RENDERUSDT', category: 'AI', precision: 2, defaultPrice: 5.75, defaultChange: 4.2 },
  { symbol: 'FET', name: 'Artificial Superintelligence', pair: 'FETUSDT', category: 'AI', precision: 4, defaultPrice: 1.25, defaultChange: 2.1 },
];
