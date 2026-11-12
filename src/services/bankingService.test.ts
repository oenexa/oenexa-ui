import { describe, it, expect, beforeEach, vi } from 'vitest';
import { bankingService, BANKING_UPDATED_EVENT } from './bankingService';

describe('bankingService Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('validates IBAN format correctly', () => {
    const valid = bankingService.validateIban('FR7630006000011234567890189');
    expect(valid.valid).toBe(true);
    expect(valid.countryCode).toBe('FR');

    const invalid = bankingService.validateIban('12345');
    expect(invalid.valid).toBe(false);

    const empty = bankingService.validateIban('');
    expect(empty.valid).toBe(false);
  });

  it('retrieves EUR SEPA deposit instructions with Dedicated Virtual IBAN', async () => {
    const instructions = await bankingService.getDepositInstructions('EUR', 'SEPA_INSTANT');
    expect(instructions.currency).toBe('EUR');
    expect(instructions.bankingRail).toBe('SEPA_INSTANT');
    expect(instructions.iban).toMatch(/^FR76/);
    expect(instructions.bicSwift).toBe('BNPAFR21XXX');
    expect(instructions.paymentReference).toMatch(/^ONXC-EUR-/);
    expect(instructions.instructions.length).toBeGreaterThan(0);
  });

  it('retrieves USD Fedwire deposit instructions with routing number', async () => {
    const instructions = await bankingService.getDepositInstructions('USD', 'FEDWIRE');
    expect(instructions.currency).toBe('USD');
    expect(instructions.bankingRail).toBe('FEDWIRE');
    expect(instructions.routingNumber).toBe('021000021');
    expect(instructions.bankName).toBe('JPMorgan Chase Bank, N.A.');
    expect(instructions.paymentReference).toMatch(/^ONXC-USD-/);
  });

  it('retrieves GBP Faster Payments instructions with sort code', async () => {
    const instructions = await bankingService.getDepositInstructions('GBP', 'FASTER_PAYMENTS');
    expect(instructions.currency).toBe('GBP');
    expect(instructions.sortCode).toBe('04-00-04');
    expect(instructions.paymentReference).toMatch(/^ONXC-GBP-/);
  });

  it('confirms bank deposit, generates transaction reference, and credits ledger balance', async () => {
    const eventSpy = vi.fn();
    window.addEventListener(BANKING_UPDATED_EVENT, eventSpy);

    const receipt = await bankingService.confirmBankDeposit({
      amount: 5000,
      currency: 'EUR',
      bankingRail: 'SEPA_INSTANT',
      paymentReference: 'ONXC-EUR-1042',
      senderLegalName: 'Alexander Vance',
      senderIban: 'FR7630006000011234567890189',
    });

    expect(receipt.depositId).toMatch(/^DEP-BANK-/);
    expect(receipt.amount).toBe(5000);
    expect(receipt.currency).toBe('EUR');
    expect(receipt.status).toBe('CONFIRMED');
    expect(receipt.bankTransactionReference).toMatch(/^SEPA-E2E-/);
    expect(eventSpy).toHaveBeenCalled();

    window.removeEventListener(BANKING_UPDATED_EVENT, eventSpy);
  });

  it('initiates bank wire withdrawal, calculates fee, and generates wire receipt', async () => {
    const receipt = await bankingService.initiateBankWithdrawal({
      amount: 1000,
      currency: 'EUR',
      bankingRail: 'SEPA_INSTANT',
      beneficiaryName: 'Alexander Vance',
      beneficiaryIban: 'FR7630006000011234567890189',
      beneficiaryBankName: 'BNP Paribas',
      twoFactorPin: '000000',
    });

    expect(receipt.withdrawalId).toMatch(/^WTH-BANK-/);
    expect(receipt.grossAmount).toBe(1000);
    expect(receipt.bankingFee).toBe(1.5);
    expect(receipt.netAmount).toBe(998.5);
    expect(receipt.status).toBe('PROCESSING');
    expect(receipt.uetr).toBeDefined();
    expect(receipt.endToEndId).toBeDefined();
  });

  it('rejects withdrawal if amount is less than banking execution fee', async () => {
    await expect(
      bankingService.initiateBankWithdrawal({
        amount: 1.0, // Fee for SEPA_INSTANT is 1.5
        currency: 'EUR',
        bankingRail: 'SEPA_INSTANT',
        beneficiaryName: 'Alexander Vance',
        beneficiaryIban: 'FR7630006000011234567890189',
        beneficiaryBankName: 'BNP Paribas',
        twoFactorPin: '000000',
      })
    ).rejects.toThrow(/must exceed banking execution fee/i);
  });
});
