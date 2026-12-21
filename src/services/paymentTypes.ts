export type PaymentRail = 'ONXC_NATIVE' | 'SEPA_INSTANT' | 'CARD';
export type OnRampRail = 'CARD' | 'SEPA_INSTANT';

export type OnRampOrderStatus =
  | 'AWAITING_PAYMENT'
  | 'FIAT_SETTLED'
  | 'DELIVERING'
  | 'DELIVERED'
  | 'MANUAL_REVIEW'
  | 'DISPUTED'
  | 'FAILED';

export type PaymentIntentStatus =
  | 'PENDING'
  | 'AUTHORIZED'
  | 'SETTLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'FAILED';

export interface SepaDepositInstructions {
  creditorName: string;
  creditorIban: string;
  creditorBic: string;
  reference: string;
  currency: 'EUR';
  expectedAmountMinor: string;
  expectedAmountFormatted: string;
  epcQrPayload: string;
}

export interface TreasuryDeliveryResult {
  deliveryId: string;
  orderId: string;
  destinationAddress: string;
  amountNanoOnxc: string;
  txHash: string;
  blockHeight: number;
  explorerUrl: string;
  status: 'CONFIRMED';
  confirmedAt: string;
}

export interface OnRampQuote {
  rail: OnRampRail;
  fiatCurrency: string;
  fiatAmountMinor: string;
  fiatFeeMinor: string;
  fiatNetMinor: string;
  feeBps: string;
  sepaFlatFeeMinor: string;
  promoApplied: boolean;
  overrideActive: boolean;
  overrideReason: string | null;
  onxcAmountNano: string;
  onxcDisplayAmount: string;
  priceMinorPerOnxc: string;
  expiresAt: string;
}

export interface OnRampOrder {
  id: string;
  idempotencyKey: string;
  userId: string;
  kycCheckId: string;
  rail: OnRampRail;
  status: OnRampOrderStatus;
  fiatAmountMinor: string;
  fiatFeeMinor: string;
  fiatNetMinor: string;
  fiatCurrency: string;
  onxcAmountNano: string;
  destinationAddress: string;
  providerRef?: string;
  clientSecret?: string;
  checkoutUrl?: string;
  sepaInstructions?: SepaDepositInstructions;
  delivery?: TreasuryDeliveryResult;
  manualReviewReason?: string;
  quoteExpiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeeScheduleValues {
  cardFeeBps: string;
  sepaFeeBps: string;
  sepaFlatFeeMinor: string;
  sepaMinFeeMinor: string;
  promoZeroFeeThresholdMinor: string | null;
}

export interface EffectiveFeeSchedule extends FeeScheduleValues {
  overrideActive: boolean;
  override: {
    reason: string;
    updatedBy: string;
    updatedAt: string;
    expiresAt: string | null;
  } | null;
  base: FeeScheduleValues;
}

export interface FeeAuditEntry {
  action: 'OVERRIDE_SET' | 'OVERRIDE_CLEARED';
  reason: string;
  updatedBy: string;
  timestamp: string;
  expiresAt: string | null;
  schedule: FeeScheduleValues;
}

export interface OnRampReconciliationReport {
  database: string;
  kycProvider: string;
  vaultSignerConfigured: boolean;
  stripeConfigured: boolean;
  treasuryAutoDeliveryEnabled: boolean;
  ledgerBalances: {
    sepaClearingEurMinor: string;
    stripeReceivableEurMinor: string;
    feeRevenueEurMinor: string;
    hotTreasuryOnxcNetNano: string;
  };
  onChainTreasury: {
    address: string;
    balanceNanoOnxc: string | null;
  };
  checkedAt: string;
}

export interface PaymentIntent {
  id: string;
  merchantId: string;
  amount: string;
  currency: string;
  rail: PaymentRail;
  status: PaymentIntentStatus;
  idempotencyKey: string;
  payoutAddress?: string;
  sepaIban?: string;
  metadata?: Record<string, string>;
  createdAt: string;
  settledAt?: string;
  refundedAmount?: string;
  refundedAt?: string;
}

export interface SettlementRecord {
  id: string;
  intentId: string;
  merchantId: string;
  rail: PaymentRail;
  grossAmount: string;
  feeAmount: string;
  netAmount: string;
  currency: string;
  txReference: string;
  blockHeight?: number;
  confirmations?: number;
  verifiedOnChain?: boolean;
  ledgerJournalId?: string;
  settledAt: string;
}

export interface RefundRecord {
  id: string;
  intentId: string;
  merchantId: string;
  amount: string;
  currency: string;
  reason: string;
  rail: PaymentRail;
  txReference: string;
  refundedAt: string;
}

export interface PaymentIntentDetail {
  intent: PaymentIntent;
  settlement: SettlementRecord | null;
  refunds: RefundRecord[];
}

export interface OnChainPaymentInstructions {
  intentId: string;
  rail: 'ONXC_NATIVE';
  currency: string;
  amount: string;
  amountNanoOnxc: string;
  recipientAddress: string;
  memoUtf8: string;
  paymentUri: string;
}

export interface PayNodeStatus {
  online: boolean;
  rpcUrl: string;
  chainId?: number;
  height?: number;
  tipHash?: string;
  peerCount?: number;
  mempoolLen?: number;
  baseFee?: number;
  ticker?: string;
  version?: string;
  error?: string;
}

export interface PayHealthStatus {
  status: string;
  service: string;
  database: string;
  stripeConfigured: boolean;
  treasuryAutoDelivery: boolean;
  onxNodeRpcUrl?: string;
  timestamp: string;
}

export interface SupportedFiatCurrency {
  code: string;
  numeric: string;
  name: string;
  symbol: string;
  decimals: number;
  countryAlpha2: string;
  paymentRails: string[];
}

export interface OnRampOrderListFilter {
  userId?: string;
  status?: OnRampOrderStatus;
  limit?: number;
}
