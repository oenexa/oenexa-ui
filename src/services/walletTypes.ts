/**
 * OENEXA Enterprise Wallet & Trading Settlement Types & Seed Models
 * Conforms to Inviolable Law 7 (< 385 LOC ceiling).
 */

export interface AssetBalance {
  currency: string;
  available: number;
  locked: number;
  usdValue: number;
}

export interface ActiveOrder {
  orderId: string;
  asset: string;       // e.g. "BTCUSDT" or "ONXCUSDT"
  side: 'buy' | 'sell';
  orderType: 'limit' | 'market' | 'stop_limit' | 'trailing_stop';
  price: number;
  amount: number;
  filledAmount: number;
  status: 'NEW' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELLED';
  fee: number;
  timestamp: number;
  txHash: string;
  stopPrice?: number;
  trailingDelta?: number;
}

export interface OrderPlacementRequest {
  asset: string;       // e.g. "BTCUSDT"
  side: 'buy' | 'sell';
  orderType: 'limit' | 'market' | 'stop_limit' | 'trailing_stop';
  price: number;
  amount: number;
  stopPrice?: number;
  trailingDelta?: number;
}

export interface OrderPlacementResponse {
  orderId: string;
  asset: string;
  side: 'buy' | 'sell';
  orderType: 'limit' | 'market' | 'stop_limit' | 'trailing_stop';
  price: number;
  amount: number;
  status: 'FILLED' | 'ACCEPTED' | 'REJECTED';
  fee: number;
  timestamp: number;
  txHash: string;
  stopPrice?: number;
  trailingDelta?: number;
}

export interface WithdrawFundsRequest {
  currency: string;
  blockchain: string;
  amount: number;
  destinationAddress: string;
  addressTag?: string;
  description?: string;
}

export interface WithdrawFundsResponse {
  withdrawalId: string;
  walletId: number;
  userId: number;
  currency: string;
  blockchain: string;
  grossAmount: number;
  networkFee: number;
  netAmount: number;
  destinationAddress: string;
  addressTag?: string;
  txHash: string;
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
  remainingBalance: number;
  timestamp: string;
}

export interface NetworkFeeDto {
  currency: string;
  blockchain: string;
  networkName: string;
  fee: number;
  minWithdrawal: number;
  confirmations: number;
  memoRequired: boolean;
}

// Default initial balances for verified accounts upon first initialization
export const DEFAULT_INITIAL_BALANCES: Record<string, { available: number; locked: number }> = {
  USDT: { available: 25000.0, locked: 0.0 },
  BTC: { available: 1.25, locked: 0.0 },
  ETH: { available: 12.5, locked: 0.0 },
  SOL: { available: 85.0, locked: 0.0 },
  BNB: { available: 45.0, locked: 0.0 },
  ONXC: { available: 5000.0, locked: 0.0 },
};

// Seed sample institutional order history
export const SEED_ORDERS: ActiveOrder[] = [
  {
    orderId: 'ord_1794216000000_init_1',
    asset: 'BTCUSDT',
    side: 'buy',
    orderType: 'limit',
    price: 68450.0,
    amount: 0.25,
    filledAmount: 0.25,
    status: 'FILLED',
    fee: 17.11,
    timestamp: Date.now() - 3600000 * 2,
    txHash: '0x3fa88c21a1005b82d49911efb42001e9912015fa',
  },
  {
    orderId: 'ord_1794216000000_init_2',
    asset: 'ONXCUSDT',
    side: 'buy',
    orderType: 'limit',
    price: 12.50,
    amount: 500.0,
    filledAmount: 500.0,
    status: 'FILLED',
    fee: 6.25,
    timestamp: Date.now() - 3600000 * 1,
    txHash: '0x99e120aa87b2c019d5540091bbff110034a70921',
  },
];

export const DEFAULT_NETWORK_FEES: NetworkFeeDto[] = [
  { currency: 'USDT', blockchain: 'TRC20', networkName: 'TRON (TRC20)', fee: 1.0, minWithdrawal: 10.0, confirmations: 12, memoRequired: false },
  { currency: 'USDT', blockchain: 'ERC20', networkName: 'Ethereum (ERC20)', fee: 12.0, minWithdrawal: 30.0, confirmations: 12, memoRequired: false },
  { currency: 'USDT', blockchain: 'BEP20', networkName: 'BNB Smart Chain (BEP20)', fee: 0.8, minWithdrawal: 10.0, confirmations: 15, memoRequired: false },
  { currency: 'USDT', blockchain: 'SOLANA', networkName: 'Solana SPL', fee: 1.0, minWithdrawal: 10.0, confirmations: 32, memoRequired: false },
  { currency: 'BTC', blockchain: 'BITCOIN', networkName: 'Bitcoin Native SegWit', fee: 0.0002, minWithdrawal: 0.0008, confirmations: 2, memoRequired: false },
  { currency: 'ETH', blockchain: 'ETHEREUM', networkName: 'Ethereum (ERC20)', fee: 0.0025, minWithdrawal: 0.01, confirmations: 12, memoRequired: false },
  { currency: 'ETH', blockchain: 'ARBITRUM', networkName: 'Arbitrum One', fee: 0.00025, minWithdrawal: 0.003, confirmations: 12, memoRequired: false },
  { currency: 'ETH', blockchain: 'OPTIMISM', networkName: 'OP Mainnet', fee: 0.00025, minWithdrawal: 0.003, confirmations: 12, memoRequired: false },
  { currency: 'SOL', blockchain: 'SOLANA', networkName: 'Solana Native', fee: 0.008, minWithdrawal: 0.05, confirmations: 32, memoRequired: false },
  { currency: 'BNB', blockchain: 'BSC', networkName: 'BNB Smart Chain', fee: 0.001, minWithdrawal: 0.02, confirmations: 15, memoRequired: false },
  { currency: 'ONXC', blockchain: 'OENEXA', networkName: 'Oenexa PQC Mainnet', fee: 0.01, minWithdrawal: 0.1, confirmations: 1, memoRequired: false },
];
