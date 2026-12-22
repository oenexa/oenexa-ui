import { describe, it, expect, beforeEach } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { TradingTerminalPage } from './TradingTerminalPage';

const flushAsyncEffects = async () => {
  await act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
};

describe('TradingTerminalPage Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders pair ticker header, order execution form, and depth widgets', async () => {
    render(
      <MemoryRouter initialEntries={['/trade/BTC_USDT']}>
        <LanguageProvider>
          <ThemeProvider>
            <Routes>
              <Route path="/trade/:symbol" element={<TradingTerminalPage />} />
            </Routes>
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    expect(screen.getByText('BTC/USDT')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Buy BTC/i })[0]).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Sell BTC/i })[0]).toBeInTheDocument();
    expect(screen.getAllByText('Open Orders')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Order History (0)')[0]).toBeInTheDocument();
  });

  it('switches chart position between Up (Top) and Below and persists to localStorage', async () => {
    render(
      <MemoryRouter initialEntries={['/trade/BTC_USDT']}>
        <LanguageProvider>
          <ThemeProvider>
            <Routes>
              <Route path="/trade/:symbol" element={<TradingTerminalPage />} />
            </Routes>
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    const belowBtn = screen.getByRole('button', { name: /below/i });
    fireEvent.click(belowBtn);
    expect(localStorage.getItem('oenexa_trade_chart_pos')).toBe('bottom');

    const topBtn = screen.getByRole('button', { name: /up/i });
    fireEvent.click(topBtn);
    expect(localStorage.getItem('oenexa_trade_chart_pos')).toBe('top');
  });

  it('renders Native L1 badge for ONXC pairs', async () => {
    render(
      <MemoryRouter initialEntries={['/trade/ONXC_USDT']}>
        <LanguageProvider>
          <ThemeProvider>
            <Routes>
              <Route path="/trade/:symbol" element={<TradingTerminalPage />} />
            </Routes>
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );
    await flushAsyncEffects();

    expect(screen.getByText('ONXC/USDT')).toBeInTheDocument();
    expect(screen.getAllByText(/Native L1/i)[0]).toBeInTheDocument();
  });
});
