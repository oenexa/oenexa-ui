import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { DepositModal } from './DepositModal';
import { walletService } from '../../../services/walletService';
import { bankingService } from '../../../services/bankingService';
import { kycService } from '../../../services/kycService';

const flushAsyncEffects = async () => {
  await act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
};

describe('DepositModal Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('does not render when isOpen is false', () => {
    const kycRequest = vi.spyOn(kycService, 'getKycOverview');
    const { container } = render(
      <DepositModal isOpen={false} onClose={() => {}} defaultCurrency="USDT" />
    );
    expect(container.firstChild).toBeNull();
    expect(kycRequest).not.toHaveBeenCalled();
  });

  it('renders DepositModal with multi-coin tabs and default USDT TRC-20 details', async () => {
    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    expect(screen.getByText(/Deposit Crypto & Funds/i)).toBeInTheDocument();
    expect(screen.getAllByText(/TRON \(TRC20\)/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Ethereum \(ERC20\)/i)).toBeInTheDocument();
    expect(screen.getByText(/BNB Smart Chain \(BEP20\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Solana \(SPL\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Address Tag \/ Memo \(Required\)/i)).toBeInTheDocument();
    expect(screen.getByText('782910')).toBeInTheDocument();
  });

  it('switches currency when clicking coin tabs (e.g. BTC, ETH, SOL, BNB)', async () => {
    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    // Click BTC
    const btcBtn = screen.getByRole('button', { name: /^BTC/i });
    fireEvent.click(btcBtn);

    expect(screen.getAllByText(/Bitcoin \(Native SegWit\)/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/bc1q/i)).toBeInTheDocument();

    // Click ETH
    const ethBtn = screen.getByRole('button', { name: /^ETH/i });
    fireEvent.click(ethBtn);

    expect(screen.getAllByText(/Arbitrum One/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Optimism \(OP\)/i).length).toBeGreaterThan(0);
  });

  it('switches blockchain network for USDT and updates address format', async () => {
    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    // Click ERC20 network
    const erc20Btn = screen.getByRole('button', { name: /Ethereum \(ERC20\)/i });
    fireEvent.click(erc20Btn);

    expect(screen.getByText(/0x742d/i)).toBeInTheDocument();
    expect(screen.queryByText(/Address Tag \/ Memo \(Required\)/i)).toBeNull();

    // Click Solana SPL network
    const solBtn = screen.getByRole('button', { name: /Solana \(SPL\)/i });
    fireEvent.click(solBtn);

    expect(screen.getByText(/4k3Dyjzv/i)).toBeInTheDocument();
  });

  it('copies address and tag to clipboard', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    const copyAddrBtn = screen.getByRole('button', { name: /^Copy$/i });
    fireEvent.click(copyAddrBtn);

    expect(writeTextMock).toHaveBeenCalledWith('TRx8eK4qA2n7mB1Z9vX6wL5pC3dE8fY9uJ');

    const copyTagBtn = screen.getByRole('button', { name: /Copy Tag/i });
    fireEvent.click(copyTagBtn);

    expect(writeTextMock).toHaveBeenCalledWith('782910');
  });

  it('executes crypto deposit credit and shows transaction receipt', async () => {
    const depositSpy = vi.spyOn(walletService, 'deposit').mockResolvedValue({
      USDT: { available: 15000, locked: 0 },
    });

    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    const submitBtn = screen.getByRole('button', { name: /Confirm Deposit Credit/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(depositSpy).toHaveBeenCalledWith('USDT', 5000);
      expect(screen.getByText(/Deposit Successfully Credited to Wallet/i)).toBeInTheDocument();
      expect(screen.getByText(/\+5,?000 USDT/i)).toBeInTheDocument();
    });
  });

  it('switches to real bank transfer mode and renders wire deposit instructions', async () => {
    vi.spyOn(bankingService, 'getDepositInstructions').mockResolvedValue({
      currency: 'EUR',
      bankingRail: 'SEPA_INSTANT',
      bankName: 'BNP Paribas / OENEXA European Treasury',
      bankAddress: '16 Boulevard des Italiens, 75009 Paris, France',
      beneficiaryName: 'OENEXA DIGITAL ASSET EXCHANGE LTD',
      iban: 'FR7630006000010000000104289',
      bicSwift: 'BNPAFR21XXX',
      paymentReference: 'ONXC-EUR-1042',
      settlementTime: 'Instant (~10 seconds via SEPA Instant)',
      minDeposit: 10.0,
      depositFee: 0.0,
      instructions: ['Send funds only from your verified account'],
    });

    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    // Switch to Bank Transfer tab
    const bankTabBtn = screen.getByRole('button', { name: /Bank Transfer \(Wire \/ SEPA \/ ACH \/ FPS\)/i });
    fireEvent.click(bankTabBtn);

    await waitFor(() => {
      expect(screen.getByText(/BNP Paribas/i)).toBeInTheDocument();
      expect(screen.getAllByText(/ONXC-EUR-1042/i).length).toBeGreaterThan(0);
      expect(screen.getByRole('button', { name: /Confirm Inbound Transfer & Credit Asset/i })).toBeInTheDocument();
    });
  });

  it('confirms bank wire deposit and credits double-entry ledger balance', async () => {
    vi.spyOn(bankingService, 'getDepositInstructions').mockResolvedValue({
      currency: 'EUR',
      bankingRail: 'SEPA_INSTANT',
      bankName: 'BNP Paribas',
      bankAddress: 'Paris, France',
      beneficiaryName: 'OENEXA',
      iban: 'FR7630006000010000000104289',
      bicSwift: 'BNPAFR21XXX',
      paymentReference: 'ONXC-EUR-9999',
      settlementTime: 'Instant (~10 seconds)',
      minDeposit: 10.0,
      depositFee: 0.0,
      instructions: [],
    });

    const confirmDepositSpy = vi.spyOn(bankingService, 'confirmBankDeposit').mockResolvedValue({
      depositId: 'DEP-BANK-TEST1234',
      amount: 5000,
      currency: 'EUR',
      bankingRail: 'SEPA_INSTANT',
      paymentReference: 'ONXC-EUR-9999',
      senderLegalName: 'Alexander Vance',
      bankTransactionReference: 'SEPA-E2E-TEST1234',
      status: 'CONFIRMED',
      creditedAt: new Date().toISOString(),
    });

    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    // Switch to Bank Transfer tab
    const bankTabBtn = screen.getByRole('button', { name: /Bank Transfer/i });
    fireEvent.click(bankTabBtn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Confirm Inbound Transfer & Credit Asset/i })).toBeInTheDocument();
    });

    const confirmBtn = screen.getByRole('button', { name: /Confirm Inbound Transfer & Credit Asset/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(confirmDepositSpy).toHaveBeenCalled();
      expect(screen.getByText(/Bank Transfer Received & Added to Trading Wallet/i)).toBeInTheDocument();
      expect(screen.getByText(/SEPA-E2E-TEST1234/i)).toBeInTheDocument();
    });
  });

  it('triggers onClose when close or ✕ button is clicked', async () => {
    const closeMock = vi.fn();
    render(<DepositModal isOpen={true} onClose={closeMock} defaultCurrency="USDT" />);
    await flushAsyncEffects();

    const closeBtn = screen.getByRole('button', { name: '✕' });
    fireEvent.click(closeBtn);

    expect(closeMock).toHaveBeenCalledTimes(1);
  });
});
