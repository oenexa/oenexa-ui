import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { MarketsPage } from './MarketsPage';

describe('MarketsPage Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.body.className = '';
  });

  it('renders multi-asset markets overview metrics, benchmarks, and table', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Markets Overview & Multi-Asset Screener/i)).toBeInTheDocument();
    expect(screen.getByText(/Global Indices/i)).toBeInTheDocument();
    expect(screen.getByText('Calendar')).toBeInTheDocument();
    expect(screen.getByText('Initial jobless claims')).toBeInTheDocument();
    expect(screen.getByText('BTCUSDT')).toBeInTheDocument();
  });

  it('filters assets by category tabs (Stocks, Commodities, Crypto)', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const stocksTab = screen.getByRole('button', { name: /Stocks \(TradFi\)/i });
    fireEvent.click(stocksTab);

    expect(screen.getByText('TSLAonUSDT')).toBeInTheDocument();
    expect(screen.getByText('MSTRonUSDT')).toBeInTheDocument();

    const allTypeBtn = screen.getByRole('button', { name: /^All$/i });
    fireEvent.click(allTypeBtn);
    expect(screen.getByText('NVDAonUSDT')).toBeInTheDocument();
  });

  it('filters assets by search query and opens Details drawer', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(/search coin \/ pair \/ sector/i);
    fireEvent.change(searchInput, { target: { value: 'BTC' } });

    expect(screen.getByText('BTCUSDT')).toBeInTheDocument();

    const detailsButtons = screen.getAllByRole('button', { name: /Details/i });
    fireEvent.click(detailsButtons[0]);

    // Drawer should open and display OENEXA AI Sentiment and Tier-2 tokenomics
    expect(screen.getByText(/OENEXA AI Sentiment/i)).toBeInTheDocument();
    expect(screen.getByText(/Institutional Market Data/i)).toBeInTheDocument();
    expect(screen.getByText(/Trade BTC Now/i)).toBeInTheDocument();
  });
});
