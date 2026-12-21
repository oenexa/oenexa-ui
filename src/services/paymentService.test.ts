import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  formatBpsPercent,
  formatMinorCurrency,
  formatNanoOnxc,
  formatPaymentError,
  PaymentApiError,
  PaymentServiceClient,
} from './paymentService';

describe('PaymentServiceClient & Formatting Helpers', () => {
  const originalFetch = global.fetch;
  let client: PaymentServiceClient;

  beforeEach(() => {
    client = new PaymentServiceClient('http://127.0.0.1:8086');
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('formats exact minor currency units and nano-ONXC without floating-point loss', () => {
    expect(formatMinorCurrency('10050', 'EUR')).toBe('€100.50');
    expect(formatMinorCurrency('-250', 'USD')).toBe('-$2.50');
    expect(formatMinorCurrency('999', 'GBP')).toBe('£9.99');
    expect(formatMinorCurrency('1500', 'JPY', 0)).toBe('JPY 1500');
    expect(formatNanoOnxc('99850000000')).toBe('99.8500');
    expect(formatNanoOnxc('47347525000000000', 0)).toBe('47347525');
    expect(formatNanoOnxc('-1500000000')).toBe('-1.5000');
    expect(formatNanoOnxc(null)).toBe('0.0000');
    expect(formatBpsPercent('15')).toBe('0.15%');
    expect(formatBpsPercent('250')).toBe('2.50%');

    const friendly = formatPaymentError(
      new PaymentApiError(503, 'COMPLIANCE_UNAVAILABLE', 'KYC provider offline')
    );
    expect(friendly.title).toMatch(/KYC/i);
    expect(friendly.hint).toMatch(/KYC_SERVICE_URL/i);
  });

  it('handles quotes, on-ramp orders, on-chain intent verification, and typed API errors', async () => {
    const requests: Array<{ url: string; method: string; headers: Record<string, string> }> = [];

    global.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || 'GET';
      const headers = (init?.headers as Record<string, string>) || {};
      requests.push({ url, method, headers });

      if (url.includes('/api/v1/onramp/quote')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              rail: 'SEPA_INSTANT',
              fiatCurrency: 'EUR',
              fiatAmountMinor: '10000',
              fiatFeeMinor: '15',
              fiatNetMinor: '9985',
              feeBps: '15',
              sepaFlatFeeMinor: '0',
              promoApplied: false,
              overrideActive: false,
              overrideReason: null,
              onxcAmountNano: '99850000000',
              onxcDisplayAmount: '99.8500',
              priceMinorPerOnxc: '100',
              expiresAt: '2026-12-21T14:30:00.000Z',
            },
          }),
          { status: 200 }
        );
      }

      if (url.includes('/verify-onchain')) {
        return new Response(
          JSON.stringify({
            success: false,
            code: 'UNDERPAID',
            error: 'received 1000000000 nano-ONXC, required at least 25000000000 nano-ONXC',
          }),
          { status: 422 }
        );
      }

      if (url.includes('/api/v1/pay/intents') && method === 'POST') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'pi_test_101',
              merchantId: 'mch_alpha',
              amount: '25.0000',
              currency: 'ONXC',
              rail: 'ONXC_NATIVE',
              status: 'PENDING',
              idempotencyKey: 'idemp_key_101',
              createdAt: '2026-12-21T14:00:00.000Z',
            },
          }),
          { status: 201 }
        );
      }

      return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
    }) as typeof fetch;

    const quote = await client.getOnRampQuote({
      rail: 'SEPA_INSTANT',
      fiatAmount: '100.00',
      fiatCurrency: 'EUR',
    });
    expect(quote.onxcDisplayAmount).toBe('99.8500');
    expect(quote.fiatFeeMinor).toBe('15');

    const intent = await client.createPaymentIntent({
      merchantId: 'mch_alpha',
      amount: '25.0000',
      currency: 'ONXC',
      rail: 'ONXC_NATIVE',
      idempotencyKey: 'idemp_key_101',
    });
    expect(intent.id).toBe('pi_test_101');
    expect(requests[1].headers['Idempotency-Key']).toBe('idemp_key_101');

    await expect(
      client.verifyOnChainPayment('pi_test_101', { txHash: '0x' + '11'.repeat(32) })
    ).rejects.toThrow(PaymentApiError);
  });
});
