import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { TradingTerminalPage } from './TradingTerminalPage';

describe('TradingTerminalPage Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders pair ticker header, order execution form, and depth widgets', () => {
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

    expect(screen.getByText('BTC/USDT')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Buy BTC/i })[0]).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Sell BTC/i })[0]).toBeInTheDocument();
    expect(screen.getByText('Open Orders')).toBeInTheDocument();
    expect(screen.getByText('Order History (0)')).toBeInTheDocument();
  });
});
