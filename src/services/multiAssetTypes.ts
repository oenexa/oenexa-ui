export type AssetCategory = 'Crypto' | 'Stocks' | 'Commodities' | 'Indices' | 'Forex' | 'Onchain';
export type MarketType = 'Spot' | 'Futures' | 'Margin';

export interface MultiAssetItem {
  symbol: string;
  base: string;
  quote: string;
  name: string;
  category: AssetCategory;
  marketType: MarketType;
  sector: string;
  isPerp: boolean;
  price: number;
  priceEur: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  volumeQuote: number;
  sparkline: number[];
  marketCap: number;
  circulatingSupply: string;
  totalSupply: string;
  allTimeHigh: number;
  contractAddress: string;
  aiSentiment: {
    score: number;
    rating: 'STRONG BUY' | 'BULLISH ACCUMULATION' | 'NEUTRAL' | 'HIGH VOLATILITY';
    catalyst: string;
  };
}
