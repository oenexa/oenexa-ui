import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { MarketWidget } from './MarketWidget';

describe('MarketWidget component', () => {
  it('renders tabs and cryptocurrency market list', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <MarketWidget />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Popular')).toBeInTheDocument();
    expect(screen.getByText(/Gainers/i)).toBeInTheDocument();
    expect(screen.getByText(/Volume/i)).toBeInTheDocument();
    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText('ETH')).toBeInTheDocument();
  });

  it('filters coins based on search query', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <MarketWidget />
        </ThemeProvider>
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/search coin/i);
    fireEvent.change(input, { target: { value: 'SOL' } });

    expect(screen.getByText('SOL')).toBeInTheDocument();
  });

  it('switches tabs to Gainers and Volume', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <MarketWidget />
        </ThemeProvider>
      </MemoryRouter>
    );

    const gainersTab = screen.getByText(/Gainers/i);
    fireEvent.click(gainersTab);
    expect(screen.getByText(/Asset/i)).toBeInTheDocument();

    const volumeTab = screen.getByText(/Volume/i);
    fireEvent.click(volumeTab);
    expect(screen.getByText(/Asset/i)).toBeInTheDocument();
  });
});
