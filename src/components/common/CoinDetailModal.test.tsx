import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CoinDetailModal } from './CoinDetailModal';

describe('CoinDetailModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <MemoryRouter>
        <CoinDetailModal isOpen={false} onClose={vi.fn()} symbol="BTC" />
      </MemoryRouter>
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders and displays "About the coin" tab FIRST by default', async () => {
    render(
      <MemoryRouter>
        <CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="BTC" />
      </MemoryRouter>
    );

    // Verify title and rank badge appear
    await waitFor(() => {
      expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    });

    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText(/Rank #1/i)).toBeInTheDocument();

    // Verify About tab is active by default and contains in-depth description
    const aboutSection = screen.getByTestId('about-section');
    expect(aboutSection).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive Overview & Architecture/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Proof[- ]of[- ]Work/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SHA-256/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Satoshi Nakamoto/i).length).toBeGreaterThan(0);

    // Verify Whitepaper & official links are displayed
    expect(screen.getByText(/📄 Whitepaper/i)).toBeInTheDocument();
    expect(screen.getByText(/🌐 Website/i)).toBeInTheDocument();
  });

  it('renders in-depth multi-chain smart contracts for Tether USD', async () => {
    render(
      <MemoryRouter>
        <CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="USDT" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Tether USD')).toBeInTheDocument();
    });

    // Check multi-chain contract addresses
    expect(screen.getByText(/TRC20/i)).toBeInTheDocument();
    expect(screen.getByText(/ERC20/i)).toBeInTheDocument();
    expect(screen.getByText(/Solana SPL/i)).toBeInTheDocument();
  });

  it('switches between tabs: Tokenomics and Trading', async () => {
    render(
      <MemoryRouter>
        <CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="ETH" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ethereum')).toBeInTheDocument();
    });

    // Click Tokenomics tab
    const tokenomicsTab = screen.getByText(/Market Metrics & Tokenomics/i);
    fireEvent.click(tokenomicsTab);

    expect(screen.getByTestId('tokenomics-section')).toBeInTheDocument();
    expect(screen.getByText(/Circulating Supply Ratio/i)).toBeInTheDocument();
    expect(screen.getByText(/All-Time High \(ATH\)/i)).toBeInTheDocument();

    // Click Trading & Wallets tab
    const tradingTab = screen.getByText(/Trade & Wallets/i);
    fireEvent.click(tradingTab);

    expect(screen.getByTestId('trading-section')).toBeInTheDocument();
    expect(screen.getByText(/Spot Trading/i)).toBeInTheDocument();
    expect(screen.getByText(/Oenexa Institutional Fee Schedule/i)).toBeInTheDocument();
    expect(screen.getByText(/Maker Fee/i)).toBeInTheDocument();
  });

  it('triggers onClose when close button or backdrop is clicked', async () => {
    const handleClose = vi.fn();

    render(
      <MemoryRouter>
        <CoinDetailModal isOpen={true} onClose={handleClose} symbol="SOL" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Solana')).toBeInTheDocument();
    });

    const closeBtn = screen.getByLabelText('Close coin details');
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    const backdrop = screen.getByTestId('coin-detail-modal-backdrop');
    fireEvent.click(backdrop);
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
