import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { GlobalHeader } from './GlobalHeader';

describe('GlobalHeader Suite', () => {
  it('renders OENEXA brand logo and primary navigation links', () => {
    render(
      <BrowserRouter>
        <GlobalHeader />
      </BrowserRouter>
    );

    expect(screen.getByText('OENEXA')).toBeInTheDocument();
    expect(screen.getByText('Markets')).toBeInTheDocument();
    expect(screen.getByText('Earn')).toBeInTheDocument();
    expect(screen.getByText('Wallet')).toBeInTheDocument();
    expect(screen.getByText('ONXC PRIME')).toBeInTheDocument();
  });

  it('toggles mega menus on click', () => {
    render(
      <BrowserRouter>
        <GlobalHeader />
      </BrowserRouter>
    );

    const buyCryptoBtn = screen.getByRole('button', { name: /^Buy Crypto/i });
    fireEvent.click(buyCryptoBtn);
    expect(screen.getByText('Pay With')).toBeInTheDocument();
    expect(screen.getByText('Bank Deposit')).toBeInTheDocument();

    const tradeBtn = screen.getByRole('button', { name: /^Trade/i });
    fireEvent.click(tradeBtn);
    expect(screen.getByText('Spot Trading')).toBeInTheDocument();
    expect(screen.getByText('ONXC Native Market')).toBeInTheDocument();

    const futuresBtn = screen.getByRole('button', { name: /^Futures$/i });
    fireEvent.click(futuresBtn);
    expect(screen.getByText('USDT-M Perpetual')).toBeInTheDocument();

    const instBtn = screen.getByRole('button', { name: /^Institution/i });
    fireEvent.click(instBtn);
    expect(screen.getByText('Quant & Market Maker Program')).toBeInTheDocument();

    const ecoBtn = screen.getByRole('button', { name: /^Ecosystem/i });
    fireEvent.click(ecoBtn);
    expect(screen.getByText('AI Market Swarms')).toBeInTheDocument();
  });

  it('renders unauthenticated auth triggers', () => {
    render(
      <BrowserRouter>
        <GlobalHeader />
      </BrowserRouter>
    );

    expect(screen.getByRole('link', { name: /Log in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sign up/i })).toBeInTheDocument();
  });
});
