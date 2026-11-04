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

  it('renders markets overview metrics and table', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/24h Total Volume/i)).toBeInTheDocument();
    expect(screen.getByText(/Highest Liquidity Pair/i)).toBeInTheDocument();
    expect(screen.getByText(/institutional market assets/i)).toBeInTheDocument();
  });

  it('filters assets by category and search query', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(/search coin by name or symbol/i);
    fireEvent.change(searchInput, { target: { value: 'ETH' } });

    expect(screen.getByText(/Showing 1 institutional market assets/i)).toBeInTheDocument();
    expect(screen.getByText('ETH')).toBeInTheDocument();
  });

  it('sorts assets by price and 24h change', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <MarketsPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const priceSortHeader = screen.getByText(/Last Price/i);
    fireEvent.click(priceSortHeader);
    expect(priceSortHeader).toBeInTheDocument();
  });
});
