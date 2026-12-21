import type {
  EffectiveFeeSchedule,
  FeeAuditEntry,
  OnChainPaymentInstructions,
  OnRampOrder,
  OnRampOrderListFilter,
  OnRampQuote,
  OnRampRail,
  OnRampReconciliationReport,
  PayHealthStatus,
  PaymentIntent,
  PaymentIntentDetail,
  PaymentRail,
  PayNodeStatus,
  RefundRecord,
  SepaDepositInstructions,
  SettlementRecord,
  SupportedFiatCurrency,
} from './paymentTypes';
import { PaymentApiError } from './paymentFormatters';

export class PaymentServiceClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    const envUrl =
      typeof import.meta !== 'undefined' && import.meta.env?.VITE_PAY_API_URL
        ? String(import.meta.env.VITE_PAY_API_URL)
        : '';
    this.baseUrl = (baseUrl ?? envUrl).replace(/\/+$/, '');
  }

  public setBaseUrl(url: string): void {
    this.baseUrl = url.replace(/\/+$/, '');
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body && typeof init.body === 'string' && !path.includes('camt053')
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(init?.headers || {}),
      },
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new PaymentApiError(
        res.status,
        String(json?.code || 'PAYMENT_API_ERROR'),
        String(json?.error || `Payment API request failed (HTTP ${res.status})`),
        Array.isArray(json?.issues) ? json.issues : undefined
      );
    }
    return json as T;
  }

  public async getHealth(): Promise<PayHealthStatus> {
    return this.request<PayHealthStatus>('/api/v1/pay/health');
  }

  public async getNodeStatus(): Promise<PayNodeStatus> {
    const res = await this.request<{ data: PayNodeStatus }>('/api/v1/pay/node-status');
    return res.data;
  }

  public async getSupportedCurrencies(): Promise<SupportedFiatCurrency[]> {
    const res = await this.request<{ data: SupportedFiatCurrency[] }>('/api/v1/pay/config/currencies');
    return Array.isArray(res.data) ? res.data : [];
  }

  public async getFeeSchedule(): Promise<EffectiveFeeSchedule> {
    const res = await this.request<{ data: EffectiveFeeSchedule }>('/api/v1/onramp/fees');
    return res.data;
  }

  public async getOnRampQuote(params: {
    rail: OnRampRail;
    fiatAmount: string;
    fiatCurrency: string;
  }): Promise<OnRampQuote> {
    const qs = new URLSearchParams({
      rail: params.rail,
      fiatAmount: params.fiatAmount,
      fiatCurrency: params.fiatCurrency,
    });
    const res = await this.request<{ data: OnRampQuote }>(`/api/v1/onramp/quote?${qs.toString()}`);
    return res.data;
  }

  public async createOnRampOrder(input: {
    userId: string;
    rail: OnRampRail;
    fiatAmount: string;
    fiatCurrency: string;
    destinationAddress: string;
    idempotencyKey: string;
  }): Promise<OnRampOrder> {
    const res = await this.request<{ data: OnRampOrder }>('/api/v1/onramp/orders', {
      method: 'POST',
      headers: { 'Idempotency-Key': input.idempotencyKey },
      body: JSON.stringify(input),
    });
    return res.data;
  }

  public async getOnRampOrder(orderId: string): Promise<OnRampOrder> {
    const res = await this.request<{ data: OnRampOrder }>(`/api/v1/onramp/orders/${encodeURIComponent(orderId)}`);
    return res.data;
  }

  public async getSepaOrderDetails(orderId: string): Promise<SepaDepositInstructions> {
    const res = await this.request<{ data: SepaDepositInstructions }>(
      `/api/v1/onramp/orders/${encodeURIComponent(orderId)}/sepa`
    );
    return res.data;
  }

  public async listOnRampOrders(
    filterOrUserId?: string | OnRampOrderListFilter,
    limit = 25
  ): Promise<OnRampOrder[]> {
    const filter: OnRampOrderListFilter =
      typeof filterOrUserId === 'string'
        ? { userId: filterOrUserId, limit }
        : { limit, ...(filterOrUserId ?? {}) };
    const qs = new URLSearchParams({ limit: String(filter.limit ?? 25) });
    if (filter.userId) qs.set('userId', filter.userId);
    if (filter.status) qs.set('status', filter.status);
    const res = await this.request<{ data: OnRampOrder[] }>(`/api/v1/onramp/orders?${qs.toString()}`);
    return Array.isArray(res.data) ? res.data : [];
  }

  public async createPaymentIntent(input: {
    merchantId: string;
    amount: string;
    currency: string;
    rail: PaymentRail;
    idempotencyKey: string;
    payoutAddress?: string;
    sepaIban?: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentIntent> {
    const res = await this.request<{ data: PaymentIntent }>('/api/v1/pay/intents', {
      method: 'POST',
      headers: { 'Idempotency-Key': input.idempotencyKey },
      body: JSON.stringify(input),
    });
    return res.data;
  }

  public async getPaymentIntentDetail(intentId: string): Promise<PaymentIntentDetail> {
    const res = await this.request<{
      data: PaymentIntent;
      settlement: SettlementRecord | null;
      refunds: RefundRecord[];
    }>(`/api/v1/pay/intents/${encodeURIComponent(intentId)}`);
    return {
      intent: res.data,
      settlement: res.settlement ?? null,
      refunds: Array.isArray(res.refunds) ? res.refunds : [],
    };
  }

  public async listPaymentIntents(merchantId?: string): Promise<PaymentIntent[]> {
    const qs = merchantId ? `?merchantId=${encodeURIComponent(merchantId)}` : '';
    const res = await this.request<{ data: PaymentIntent[] }>(`/api/v1/pay/intents${qs}`);
    return Array.isArray(res.data) ? res.data : [];
  }

  public async listSettlements(merchantId?: string): Promise<SettlementRecord[]> {
    const qs = merchantId ? `?merchantId=${encodeURIComponent(merchantId)}` : '';
    const res = await this.request<{ data: SettlementRecord[] }>(`/api/v1/pay/settlements${qs}`);
    return Array.isArray(res.data) ? res.data : [];
  }

  public async getOnChainInstructions(intentId: string): Promise<OnChainPaymentInstructions> {
    const res = await this.request<{ data: OnChainPaymentInstructions }>(
      `/api/v1/pay/intents/${encodeURIComponent(intentId)}/instructions`
    );
    return res.data;
  }

  public async verifyOnChainPayment(
    intentId: string,
    payload: { txHash: string; minConfirmations?: number; requireMemo?: boolean }
  ): Promise<{ settlement: SettlementRecord; verification: Record<string, unknown> }> {
    const res = await this.request<{ data: SettlementRecord; verification: Record<string, unknown> }>(
      `/api/v1/pay/intents/${encodeURIComponent(intentId)}/verify-onchain`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return { settlement: res.data, verification: res.verification };
  }

  public async confirmPaymentIntent(intentId: string): Promise<SettlementRecord> {
    const res = await this.request<{ data: SettlementRecord }>(
      `/api/v1/pay/intents/${encodeURIComponent(intentId)}/confirm`,
      { method: 'POST', body: JSON.stringify({}) }
    );
    return res.data;
  }

  public async refundPaymentIntent(payload: {
    intentId: string;
    amount?: string;
    reason: string;
  }): Promise<RefundRecord> {
    const res = await this.request<{ data: RefundRecord }>('/api/v1/pay/refunds', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  }

  public async getReconciliation(): Promise<OnRampReconciliationReport> {
    const res = await this.request<{ data: OnRampReconciliationReport }>('/api/v1/onramp/reconciliation');
    return res.data;
  }

  public async getAdminFees(adminToken: string): Promise<{
    schedule: EffectiveFeeSchedule;
    auditLog: FeeAuditEntry[];
  }> {
    const res = await this.request<{ data: { schedule: EffectiveFeeSchedule; auditLog: FeeAuditEntry[] } }>(
      '/api/v1/onramp/admin/fees',
      { headers: { 'X-Admin-Token': adminToken } }
    );
    return res.data;
  }

  public async setAdminFeeOverride(
    adminToken: string,
    payload: {
      cardFeeBps?: number;
      sepaFeeBps?: number;
      promoZeroFeeThresholdMinor?: number | null;
      reason: string;
      updatedBy?: string;
    }
  ): Promise<EffectiveFeeSchedule> {
    const res = await this.request<{ data: EffectiveFeeSchedule }>('/api/v1/onramp/admin/fees', {
      method: 'PUT',
      headers: { 'X-Admin-Token': adminToken },
      body: JSON.stringify(payload),
    });
    return res.data;
  }

  public async clearAdminFeeOverride(adminToken: string): Promise<EffectiveFeeSchedule> {
    const res = await this.request<{ data: EffectiveFeeSchedule }>('/api/v1/onramp/admin/fees', {
      method: 'DELETE',
      headers: { 'X-Admin-Token': adminToken },
    });
    return res.data;
  }

  public async settleSepaManually(
    adminToken: string,
    payload: {
      reference: string;
      amountMinor: string;
      debtorName: string;
      debtorIban: string;
      debtorBic?: string;
      currency?: string;
    }
  ): Promise<{ deduplicated: boolean; order?: OnRampOrder }> {
    return this.request<{ deduplicated: boolean; order?: OnRampOrder }>('/api/v1/onramp/admin/sepa/settle', {
      method: 'POST',
      headers: { 'X-Admin-Token': adminToken },
      body: JSON.stringify(payload),
    });
  }

  public async reconcileCamt053(xmlPayload: string): Promise<Record<string, unknown>> {
    const res = await this.request<{ data: Record<string, unknown> }>('/api/v1/onramp/reconciliation/camt053', {
      method: 'POST',
      headers: { 'Content-Type': 'application/xml' },
      body: xmlPayload,
    });
    return res.data;
  }
}

export const paymentService = new PaymentServiceClient();
export * from './paymentFormatters';
export * from './paymentTypes';
