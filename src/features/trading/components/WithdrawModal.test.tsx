import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WithdrawModal } from './WithdrawModal';
import { walletService } from '../../../services/walletService';

describe('WithdrawModal Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    render(<WithdrawModal isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText(/Institutional On-Chain Withdrawal/i)).not.toBeInTheDocument();
  });

  it('renders modal with default asset and networks when isOpen is true', async () => {
    render(<WithdrawModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    expect(screen.getByText(/Institutional On-Chain Withdrawal/i)).toBeInTheDocument();
    expect(screen.getByText('Tether')).toBeInTheDocument();
    expect(screen.getByText('TRON (TRC20)')).toBeInTheDocument();
    expect(screen.getByText(/Destination Address/i)).toBeInTheDocument();
    expect(screen.getByText(/Withdrawal Amount/i)).toBeInTheDocument();
  });

  it('switches asset when another coin chip is clicked', async () => {
    render(<WithdrawModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    // Click BTC chip
    const btcButton = screen.getByRole('button', { name: /BTC/i });
    fireEvent.click(btcButton);

    await waitFor(() => {
      expect(screen.getByText('Bitcoin (Native SegWit)')).toBeInTheDocument();
    });
  });

  it('shows address validation feedback when typing destination address', async () => {
    render(<WithdrawModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    const addressInput = screen.getByPlaceholderText(/Paste recipient TRON \(TRC20\) address.../i);

    // Enter invalid address (starts with 0x instead of T for TRC20)
    fireEvent.change(addressInput, { target: { value: '0x1234567890123456789012345678901234567890' } });
    expect(screen.getByText(/Invalid Address Format/i)).toBeInTheDocument();

    // Enter valid Tron address (starts with T, length 34)
    fireEvent.change(addressInput, { target: { value: 'TNDpEeVqC2p4hSjD5rZ8tKv9wL3mN7xY1a' } });
    expect(screen.getByText(/Valid TRON \(TRC20\)/i)).toBeInTheDocument();
  });

  it('calculates amount when clicking percentage chips', async () => {
    // Mock getBalances
    vi.spyOn(walletService, 'getBalances').mockResolvedValue({
      USDT: { available: 1000.0, locked: 0 },
      BTC: { available: 1.0, locked: 0 },
      ETH: { available: 5.0, locked: 0 },
      SOL: { available: 20.0, locked: 0 },
      BNB: { available: 10.0, locked: 0 },
    });

    render(<WithdrawModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    await waitFor(() => {
      expect(screen.getByText(/1000\.00 USDT/i)).toBeInTheDocument();
    });

    const maxChip = screen.getByRole('button', { name: /MAX/i });
    fireEvent.click(maxChip);

    const amountInput = screen.getByPlaceholderText(/Min 10/i) as HTMLInputElement;
    expect(amountInput.value).toBe('1000.00');
  });

  it('displays error if submitted below minimum withdrawal amount', async () => {
    render(<WithdrawModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    const addressInput = screen.getByPlaceholderText(/Paste recipient TRON \(TRC20\) address.../i);
    fireEvent.change(addressInput, { target: { value: 'TNDpEeVqC2p4hSjD5rZ8tKv9wL3mN7xY1a' } });

    const amountInput = screen.getByPlaceholderText(/Min 10/i);
    fireEvent.change(amountInput, { target: { value: '5.00' } }); // Min is 10 for USDT TRC20

    const submitBtn = screen.getByRole('button', { name: /Confirm Withdrawal/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Minimum withdrawal amount is 10/i)).toBeInTheDocument();
    });
  });

  it('completes successful withdrawal and displays transaction receipt', async () => {
    vi.spyOn(walletService, 'getBalances').mockResolvedValue({
      USDT: { available: 500.0, locked: 0 },
      BTC: { available: 1.0, locked: 0 },
      ETH: { available: 5.0, locked: 0 },
      SOL: { available: 20.0, locked: 0 },
      BNB: { available: 10.0, locked: 0 },
    });

    vi.spyOn(walletService, 'withdraw').mockResolvedValue({
      withdrawalId: 'WTH-TEST8888',
      walletId: 1,
      userId: 1,
      currency: 'USDT',
      blockchain: 'TRC20',
      grossAmount: 100.0,
      networkFee: 1.0,
      netAmount: 99.0,
      destinationAddress: 'TNDpEeVqC2p4hSjD5rZ8tKv9wL3mN7xY1a',
      addressTag: '782910',
      txHash: '0xabcdef1234567890abcdef1234567890abcdef12',
      status: 'COMPLETED',
      remainingBalance: 400.0,
      timestamp: new Date().toISOString(),
    });

    render(<WithdrawModal isOpen={true} onClose={() => {}} defaultCurrency="USDT" />);

    await waitFor(() => {
      expect(screen.getByText(/500\.00 USDT/i)).toBeInTheDocument();
    });

    const addressInput = screen.getByPlaceholderText(/Paste recipient TRON \(TRC20\) address.../i);
    fireEvent.change(addressInput, { target: { value: 'TNDpEeVqC2p4hSjD5rZ8tKv9wL3mN7xY1a' } });

    const amountInput = screen.getByPlaceholderText(/Min 10/i);
    fireEvent.change(amountInput, { target: { value: '100.00' } });

    const submitBtn = screen.getByRole('button', { name: /Confirm Withdrawal/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Withdrawal Broadcasted Successfully/i)).toBeInTheDocument();
      expect(screen.getByText('WTH-TEST8888')).toBeInTheDocument();
      expect(screen.getByText(/99 USDT/i)).toBeInTheDocument();
      expect(screen.getByText(/0xabcdef1234567890abcdef1234567890abcdef12/i)).toBeInTheDocument();
    });
  });

  it('triggers onClose when close button or cancel is clicked', () => {
    const handleClose = vi.fn();
    render(<WithdrawModal isOpen={true} onClose={handleClose} defaultCurrency="USDT" />);

    const closeBtn = screen.getByRole('button', { name: /Close/i });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    const cancelBtn = screen.getByRole('button', { name: /Cancel/i });
    fireEvent.click(cancelBtn);
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
