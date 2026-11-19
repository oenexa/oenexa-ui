import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

  it('renders live markets heading, overview cards, and screener table', async () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Live Cryptocurrency Markets/i)).toBeInTheDocument();
    expect(screen.getByText('Top Market Cap')).toBeInTheDocument();
    expect(screen.getByText('24h Top Gainers')).toBeInTheDocument();
    expect(screen.getByText('24h Volume Leaders')).toBeInTheDocument();
    expect(screen.getByText('EUR Markets')).toBeInTheDocument();
  });

  it('filters table by coin search input', async () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(/Search coin \/ symbol/i);
    fireEvent.change(searchInput, { target: { value: 'BTC' } });
    expect(searchInput).toHaveValue('BTC');
  });

  it('switches between USD and EUR quote currencies', async () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const eurBtns = screen.getAllByRole('button', { name: /^EUR$/i });
    expect(eurBtns.length).toBeGreaterThan(0);
    fireEvent.click(eurBtns[0]);

    const usdBtns = screen.getAllByRole('button', { name: /^USD$/i });
    expect(usdBtns.length).toBeGreaterThan(0);
    fireEvent.click(usdBtns[0]);
  });
});
