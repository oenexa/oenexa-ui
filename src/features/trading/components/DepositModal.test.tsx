import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { DepositModal } from './DepositModal';
import { walletService } from '../../../services/walletService';

describe('DepositModal Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <DepositModal isOpen={false} onClose={() => {}} defaultCurrency="USDT" />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders DepositModal with multi-coin tabs and default USDT TRC-20 details', () => {
    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    expect(screen.getByText(/Deposit Crypto & Funds/i)).toBeInTheDocument();
    expect(screen.getAllByText(/TRON \(TRC20\)/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Ethereum \(ERC20\)/i)).toBeInTheDocument();
    expect(screen.getByText(/BNB Smart Chain \(BEP20\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Solana \(SPL\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Address Tag \/ Memo \(Required\)/i)).toBeInTheDocument();
    expect(screen.getByText('782910')).toBeInTheDocument();
  });

  it('switches currency when clicking coin tabs (e.g. BTC, ETH, SOL, BNB)', () => {
    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    // Click BTC
    const btcBtn = screen.getByRole('button', { name: /BTC/i });
    fireEvent.click(btcBtn);

    expect(screen.getAllByText(/Bitcoin \(Native SegWit\)/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/bc1q/i)).toBeInTheDocument();

    // Click ETH
    const ethBtn = screen.getByRole('button', { name: /ETH/i });
    fireEvent.click(ethBtn);

    expect(screen.getAllByText(/Arbitrum One/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Optimism \(OP\)/i).length).toBeGreaterThan(0);
  });

  it('switches blockchain network for USDT and updates address format', () => {
    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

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

    const copyAddrBtn = screen.getByText(/Copy Address/i);
    fireEvent.click(copyAddrBtn);

    expect(writeTextMock).toHaveBeenCalledWith('TRx8eK4qA2n7mB1Z9vX6wL5pC3dE8fY9uJ');

    const copyTagBtn = screen.getByText(/Copy Tag/i);
    fireEvent.click(copyTagBtn);

    expect(writeTextMock).toHaveBeenCalledWith('782910');
  });

  it('executes deposit credit and shows transaction receipt', async () => {
    const depositSpy = vi.spyOn(walletService, 'deposit');

    render(<DepositModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    // Quick chip +$10,000
    const chip10k = screen.getByRole('button', { name: /\+\$10,000/i });
    fireEvent.click(chip10k);

    const submitBtn = screen.getByRole('button', { name: /Confirm Deposit Credit/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(depositSpy).toHaveBeenCalledWith('USDT', 10000);
      expect(screen.getByText(/Deposit Credited Successfully/i)).toBeInTheDocument();
      expect(screen.getByText(/12\/12 Blocks/i)).toBeInTheDocument();
    });
  });

  it('triggers onClose when close or ✕ button is clicked', () => {
    const closeMock = vi.fn();
    render(<DepositModal isOpen={true} onClose={closeMock} defaultCurrency="USDT" />);

    const closeBtn = screen.getByRole('button', { name: '✕' });
    fireEvent.click(closeBtn);

    expect(closeMock).toHaveBeenCalledTimes(1);
  });
});
