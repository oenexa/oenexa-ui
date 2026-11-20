import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { EarnPage } from './EarnPage';

describe('EarnPage Suite', () => {
  it('renders earn vaults header, APY metrics, and cards', () => {
    render(
      <BrowserRouter>
        <EarnPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Earn Simple & Institutional Yield')).toBeInTheDocument();
    expect(screen.getByText('14.20%')).toBeInTheDocument();
    expect(screen.getByText('ONXC Native Layer-1 Validator Staking')).toBeInTheDocument();
  });

  it('filters vaults between all, flexible, and locked', () => {
    render(
      <BrowserRouter>
        <EarnPage />
      </BrowserRouter>
    );

    const flexibleBtn = screen.getByRole('button', { name: /Flexible Withdrawal/i });
    fireEvent.click(flexibleBtn);
    expect(screen.getByText('USDT Institutional Lending Vault')).toBeInTheDocument();
    expect(screen.queryByText('ONXC Native Layer-1 Validator Staking')).not.toBeInTheDocument();

    const lockedBtn = screen.getByRole('button', { name: /Fixed Term Staking/i });
    fireEvent.click(lockedBtn);
    expect(screen.getByText('ONXC Native Layer-1 Validator Staking')).toBeInTheDocument();
  });
});
