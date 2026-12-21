import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { BuyOnxcPage } from './BuyOnxcPage';
import { PaymentAdminPanel } from '../components/payments/PaymentAdminPanel';
import type { PaymentIntent, SettlementRecord } from '../services/paymentTypes';

function createPaymentBackendHarness() {
  const intents: PaymentIntent[] = [];
  const settlements: SettlementRecord[] = [];
  let feeSchedule = {
    cardFeeBps: '250',
    sepaFeeBps: '15',
    sepaFlatFeeMinor: '0',
    sepaMinFeeMinor: '0',
    promoZeroFeeThresholdMinor: null as string | null,
    overrideActive: false,
    override: null as null | { reason: string; updatedBy: string; updatedAt: string; expiresAt: null },
    base: {
      cardFeeBps: '250',
      sepaFeeBps: '15',
      sepaFlatFeeMinor: '0',
      sepaMinFeeMinor: '0',
      promoZeroFeeThresholdMinor: null,
    },
  };

  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method || 'GET').toUpperCase();
    const bodyText = typeof init?.body === 'string' ? init.body : '';

    // oenexa-node JSON-RPC endpoint
    if (url.includes('8545') || url.endsWith('/rpc')) {
      const rpc = JSON.parse(bodyText || '{}');
      if (rpc.method === 'onxc_getBalance') {
        return new Response(
          JSON.stringify({ jsonrpc: '2.0', id: rpc.id, result: { balance_nano_onxc: 42_500_000_000, balance_onxc: 42.5 } }),
          { status: 200 }
        );
      }
      if (rpc.method === 'onxc_getAddressTransactions') {
        return new Response(
          JSON.stringify({
            jsonrpc: '2.0',
            id: rpc.id,
            result: [
              {
                hash: '0x' + '99'.repeat(32),
                type: 1,
                direction: 'INBOUND',
                status: '0x1',
                nonce: 0,
                from: '0x' + '11'.repeat(32),
                to: '0x' + 'ab'.repeat(32),
                amount_nano_onxc: '25000000000',
                amount_onxc: 25,
                block_height: 1200,
                confirmations: 5,
                timestamp: 1760000000,
                memo_utf8: 'pi_demo_memo',
              },
            ],
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: rpc.id, result: {} }), { status: 200 });
    }

    if (url.endsWith('/health')) {
      return new Response(
        JSON.stringify({
          status: 'UP',
          service: 'oenexa-pay',
          database: 'memory',
          stripeConfigured: true,
          treasuryAutoDelivery: true,
          timestamp: '2026-12-21T14:00:00.000Z',
        }),
        { status: 200 }
      );
    }

    if (url.includes('/api/v1/pay/node-status')) {
      return new Response(
        JSON.stringify({
          success: true,
          data: { online: true, rpcUrl: 'http://127.0.0.1:8545', chainId: 1, height: 1205, baseFee: 10, ticker: 'ONXC' },
        }),
        { status: 200 }
      );
    }

    if (url.includes('/api/v1/onramp/quote')) {
      const parsed = new URL(url, 'http://localhost');
      const rail = parsed.searchParams.get('rail') || 'SEPA_INSTANT';
      const isCard = rail === 'CARD';
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            rail,
            fiatCurrency: parsed.searchParams.get('fiatCurrency') || 'EUR',
            fiatAmountMinor: '10000',
            fiatFeeMinor: isCard ? '250' : '15',
            fiatNetMinor: isCard ? '9750' : '9985',
            feeBps: isCard ? '250' : '15',
            sepaFlatFeeMinor: '0',
            promoApplied: false,
            overrideActive: false,
            overrideReason: null,
            onxcAmountNano: isCard ? '97500000000' : '99850000000',
            onxcDisplayAmount: isCard ? '97.5000' : '99.8500',
            priceMinorPerOnxc: '100',
            expiresAt: '2026-12-21T14:30:00.000Z',
          },
        }),
        { status: 200 }
      );
    }

    if (url.endsWith('/api/v1/onramp/orders') && method === 'POST') {
      const body = JSON.parse(bodyText);
      const isSepa = body.rail === 'SEPA_INSTANT';
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            id: 'ord_e2e_001',
            idempotencyKey: body.idempotencyKey,
            userId: body.userId,
            kycCheckId: 'kyc_001',
            rail: body.rail,
            status: 'AWAITING_PAYMENT',
            fiatAmountMinor: '10000',
            fiatFeeMinor: isSepa ? '15' : '250',
            fiatNetMinor: isSepa ? '9985' : '9750',
            fiatCurrency: body.fiatCurrency,
            onxcAmountNano: isSepa ? '99850000000' : '97500000000',
            destinationAddress: body.destinationAddress,
            ...(isSepa
              ? {
                  sepaInstructions: {
                    creditorName: 'OENEXA CLEARING INSTITUTION',
                    creditorIban: 'DE89370400440532013000',
                    creditorBic: 'COBADEFFXXX',
                    reference: 'ONX-ORDE2E00-ABCD',
                    currency: 'EUR',
                    expectedAmountMinor: '10000',
                    expectedAmountFormatted: '100.00',
                    epcQrPayload: 'BCD\n002\n1\nSCT\nCOBADEFFXXX\nOENEXA\nDE89370400440532013000\nEUR100.00\n\n\nONX-ORDE2E00-ABCD',
                  },
                }
              : { checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_001' }),
            quoteExpiresAt: '2026-12-21T14:30:00.000Z',
            createdAt: '2026-12-21T14:00:00.000Z',
            updatedAt: '2026-12-21T14:00:00.000Z',
          },
        }),
        { status: 201 }
      );
    }

    if (url.includes('/api/v1/pay/intents') && method === 'GET' && !url.includes('/instructions')) {
      return new Response(JSON.stringify({ success: true, data: intents, total: intents.length }), { status: 200 });
    }

    if (url.includes('/api/v1/pay/settlements') && method === 'GET') {
      return new Response(JSON.stringify({ success: true, data: settlements, total: settlements.length }), { status: 200 });
    }

    if (url.endsWith('/api/v1/pay/intents') && method === 'POST') {
      const body = JSON.parse(bodyText);
      const created: PaymentIntent = {
        id: 'pi_ui_live_001',
        merchantId: body.merchantId,
        amount: body.amount,
        currency: body.currency,
        rail: body.rail,
        status: 'PENDING',
        idempotencyKey: body.idempotencyKey,
        payoutAddress: body.payoutAddress,
        createdAt: '2026-12-21T14:00:00.000Z',
      };
      intents.unshift(created);
      return new Response(JSON.stringify({ success: true, data: created }), { status: 201 });
    }

    if (url.includes('/instructions')) {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            intentId: 'pi_ui_live_001',
            rail: 'ONXC_NATIVE',
            currency: 'ONXC',
            amount: '25.0000',
            amountNanoOnxc: '25000000000',
            recipientAddress: '0x' + '22'.repeat(32),
            memoUtf8: 'pi_ui_live_001',
            paymentUri: `onxc:${'0x' + '22'.repeat(32)}?amount=25.0000&memo=pi_ui_live_001`,
          },
        }),
        { status: 200 }
      );
    }

    if (url.includes('/verify-onchain') && method === 'POST') {
      const body = JSON.parse(bodyText);
      intents[0].status = 'SETTLED';
      const stl: SettlementRecord = {
        id: 'stl_l1_001',
        intentId: 'pi_ui_live_001',
        merchantId: intents[0].merchantId,
        rail: 'ONXC_NATIVE',
        grossAmount: '25.0000',
        feeAmount: '0.0250',
        netAmount: '24.9750',
        currency: 'ONXC',
        txReference: body.txHash,
        blockHeight: 1205,
        confirmations: 4,
        verifiedOnChain: true,
        settledAt: '2026-12-21T14:02:00.000Z',
      };
      settlements.unshift(stl);
      return new Response(JSON.stringify({ success: true, data: stl, verification: { verified: true } }), { status: 200 });
    }

    if (url.includes('/api/v1/onramp/reconciliation')) {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            database: 'memory',
            kycProvider: 'http-kyc-service',
            vaultSignerConfigured: true,
            stripeConfigured: true,
            treasuryAutoDeliveryEnabled: true,
            ledgerBalances: {
              sepaClearingEurMinor: '50000',
              stripeReceivableEurMinor: '25000',
              feeRevenueEurMinor: '700',
              hotTreasuryOnxcNetNano: '-743000000000',
            },
            onChainTreasury: { address: '0x' + '11'.repeat(32), balanceNanoOnxc: '1000000000000' },
            checkedAt: '2026-12-21T14:00:00.000Z',
          },
        }),
        { status: 200 }
      );
    }

    if (url.endsWith('/api/v1/onramp/fees') && method === 'GET') {
      return new Response(JSON.stringify({ success: true, data: feeSchedule }), { status: 200 });
    }

    if (url.includes('/api/v1/onramp/admin/fees') && method === 'PUT') {
      const body = JSON.parse(bodyText);
      feeSchedule = {
        ...feeSchedule,
        sepaFeeBps: String(body.sepaFeeBps ?? '10'),
        overrideActive: true,
        override: { reason: body.reason, updatedBy: 'admin-portal', updatedAt: '2026-12-21T14:05:00.000Z', expiresAt: null },
      };
      return new Response(JSON.stringify({ success: true, data: feeSchedule }), { status: 200 });
    }

    if (url.includes('/api/v1/onramp/admin/fees') && method === 'GET') {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            schedule: feeSchedule,
            auditLog: [
              { action: 'OVERRIDE_SET', reason: 'Launch promo', updatedBy: 'admin-portal', timestamp: '2026-12-21T14:05:00.000Z', expiresAt: null, schedule: feeSchedule },
            ],
          },
        }),
        { status: 200 }
      );
    }

    return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
  }) as typeof fetch;
}

describe('OENEXA Payment System UI (Buy ONXC + Merchant Tri-Rail + L1 Lookup + Admin)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = createPaymentBackendHarness();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('renders live telemetry, computes SEPA quote, verifies L1 balance, and generates EPC069-12 QR', async () => {
    render(
      <ThemeProvider>
        <LanguageProvider>
          <MemoryRouter initialEntries={['/buy']}>
            <BuyOnxcPage defaultTab="onramp" />
          </MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('payment-connectivity-strip')).toHaveTextContent('oenexa-pay: UP');
      expect(screen.getByTestId('payment-connectivity-strip')).toHaveTextContent('oenexa-node: ONLINE (H#1205)');
      expect(screen.getByTestId('onramp-quote-box')).toHaveTextContent('99.8500 ONXC');
    });

    fireEvent.click(screen.getByRole('button', { name: /Verify L1 Balance/i }));
    await waitFor(() => {
      expect(screen.getByTestId('dest-l1-balance')).toHaveTextContent('42.5000 ONXC');
    });

    fireEvent.click(screen.getByRole('button', { name: /Generate SEPA Instant QR/i }));
    await waitFor(() => {
      expect(screen.getByTestId('onramp-order-tracker')).toBeInTheDocument();
      expect(screen.getByTestId('sepa-epc-instructions')).toHaveTextContent('ONX-ORDE2E00-ABCD');
    });
  });

  it('creates an ONXC_NATIVE merchant intent, verifies finalized txHash on L1, and queries address payments', async () => {
    render(
      <ThemeProvider>
        <LanguageProvider>
          <MemoryRouter initialEntries={['/pay']}>
            <BuyOnxcPage defaultTab="merchant" />
          </MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /^Create Payment Intent$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('intent-card-pi_ui_live_001')).toBeInTheDocument();
    });

    const txInput = screen.getByLabelText(/On-chain tx hash for pi_ui_live_001/i);
    fireEvent.change(txInput, { target: { value: '0x' + '77'.repeat(32) } });
    fireEvent.click(screen.getByRole('button', { name: /Verify on L1 & Settle/i }));

    await waitFor(() => {
      expect(screen.getByText(/Verified on-chain tx/i)).toBeInTheDocument();
      expect(screen.getByText('stl_l1_001')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Order & L1 Tx Explorer/i }));
    fireEvent.click(screen.getByRole('button', { name: /Query L1/i }));
    await waitFor(() => {
      expect(screen.getByText(/Memo: pi_demo_memo/i)).toBeInTheDocument();
    });
  });

  it('renders admin ledger reconciliation and applies fail-closed manual fee overrides', async () => {
    render(<PaymentAdminPanel />);

    await waitFor(() => {
      expect(screen.getByTestId('payment-admin-panel')).toHaveTextContent('€500.00');
      expect(screen.getByTestId('payment-admin-panel')).toHaveTextContent('1000.0000 ONXC');
    });

    fireEvent.change(screen.getByLabelText(/Payment Admin Token/i), {
      target: { value: 'super-secret-admin-token-123456' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Audit reason/i), {
      target: { value: 'Launch promo' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Apply Override/i }));

    await waitFor(() => {
      expect(screen.getByText(/Applied manual fee override/i)).toBeInTheDocument();
      expect(screen.getByText(/OVERRIDE ACTIVE/i)).toBeInTheDocument();
    });
  });
});
