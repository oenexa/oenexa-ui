import { describe, it, expect } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../../contexts/ThemeContext';
import { TradingOrdersPanel } from './TradingOrdersPanel';

const flushAsyncEffects = async () => {
  await act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
};

describe('TradingOrdersPanel Component Suite', () => {
  it('renders tabs and defaults to open orders view', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <TradingOrdersPanel />
        </ThemeProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    expect(screen.getByRole('button', { name: /Open Orders/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Order History/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Wallet Balances/i })).toBeInTheDocument();
  });

  it('switches between tabs and displays order history and wallet assets', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <TradingOrdersPanel />
        </ThemeProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    // Switch to Order History
    const historyTab = screen.getByRole('button', { name: /Order History/i });
    fireEvent.click(historyTab);

    await waitFor(() => {
      // Either sample seed orders are loaded or empty state is rendered
      const tableOrEmpty =
        screen.queryByText(/Exec Price/i) || screen.queryByText(/No order history recorded/i);
      expect(tableOrEmpty).toBeInTheDocument();
    });

    // Switch to Wallet Balances
    const assetsTab = screen.getByRole('button', { name: /Wallet Balances/i });
    fireEvent.click(assetsTab);

    await waitFor(() => {
      expect(screen.getByText(/Total Balance/i)).toBeInTheDocument();
      expect(screen.getByText(/Tether USD/i)).toBeInTheDocument();
      expect(screen.getByText(/Open Network for the Next Generation Coin/i)).toBeInTheDocument();
    });
  });

  it('displays proof of reserves tab with cryptographic verification', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <TradingOrdersPanel />
        </ThemeProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    const reservesTab = screen.getByRole('button', { name: /1:1 Proof of Reserves/i });
    fireEvent.click(reservesTab);
    expect(screen.getByText(/100% Cryptographic Proof of Reserves/i)).toBeInTheDocument();
    expect(screen.getByText(/Reserve Ratio/i)).toBeInTheDocument();
  });
});
