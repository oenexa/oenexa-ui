import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { PortfolioPage } from './PortfolioPage';

describe('PortfolioPage Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders portfolio valuation, assets table, and deposit trigger', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <PortfolioPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Institutional Portfolio')).toBeInTheDocument();
    expect(screen.getByText('Total Portfolio Value')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\+ Quick Deposit USDT/i })).toBeInTheDocument();
    expect(screen.getAllByText('USDT')[0]).toBeInTheDocument();
    expect(screen.getAllByText('BTC')[0]).toBeInTheDocument();
  });
});
