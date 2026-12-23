import { describe, it, expect } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { OrderBook } from './components/OrderBook';
import { PriceTicker } from './components/PriceTicker';
import { RecentTrades } from './components/RecentTrades';
import { ChartPlaceholder } from './components/ChartPlaceholder';
import { TradingDashboard } from '../../pages/TradingDashboard';

const flushAsyncEffects = async () => {
  await act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
};

describe('Trading Components Suite', () => {
  it('renders OrderBook with bids and asks', () => {
    render(
      <MemoryRouter initialEntries={['/trade?symbol=BTCUSDT']}>
        <ThemeProvider>
          <OrderBook />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Order Book/i)).toBeInTheDocument();
    expect(screen.getByText(/Price \(USDT\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Real-Time Feed/i)).toBeInTheDocument();
  });

  it('renders PriceTicker with pair details and 24h stats', () => {
    render(
      <MemoryRouter initialEntries={['/trade?symbol=BTCUSDT']}>
        <ThemeProvider>
          <PriceTicker />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/BTC\/USDT/i)).toBeInTheDocument();
    expect(screen.getByText(/24h Change/i)).toBeInTheDocument();
    expect(screen.getByText(/24h High/i)).toBeInTheDocument();
    expect(screen.getByText(/24h Low/i)).toBeInTheDocument();
  });

  it('renders RecentTrades with order executions', () => {
    render(
      <MemoryRouter initialEntries={['/trade?symbol=BTCUSDT']}>
        <ThemeProvider>
          <RecentTrades />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Market Trades/i)).toBeInTheDocument();
    expect(screen.getByText(/Price \(USDT\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Size/i)).toBeInTheDocument();
  });

  it('renders ChartPlaceholder with dynamic theme embed', () => {
    render(
      <MemoryRouter initialEntries={['/trade?symbol=BTCUSDT']}>
        <ThemeProvider>
          <ChartPlaceholder />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/TradingView BTC\/USDT/i)).toBeInTheDocument();
    const iframe = screen.getByTitle(/Chart for BTCUSDT/i);
    expect(iframe).toBeInTheDocument();
  });

  it('renders full TradingDashboard and toggles right panel tabs', async () => {
    render(
      <MemoryRouter initialEntries={['/trade?symbol=BTCUSDT']}>
        <ThemeProvider>
          <TradingDashboard />
        </ThemeProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    // Default right panel is Market Trades
    expect(screen.getByText(/Verified Users/i)).toBeInTheDocument();

    // Click Verified Users tab
    const usersTab = screen.getByText(/Verified Users/i);
    fireEvent.click(usersTab);

    expect(screen.getByText(/Own Users Community/i)).toBeInTheDocument();
    expect(screen.getByText(/100% Proof of Reserves/i)).toBeInTheDocument();
  });
});
