import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ProofOfReservesPage } from './ProofOfReservesPage';

describe('ProofOfReservesPage Suite', () => {
  it('renders proof of reserves ratios and mainnet contract registry', () => {
    render(
      <BrowserRouter>
        <ProofOfReservesPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Proof of Reserves & Mainnet Registry')).toBeInTheDocument();
    expect(screen.getByText('117.00%')).toBeInTheDocument();
    expect(screen.getByText('Official Mainnet Contract Registry')).toBeInTheDocument();
    expect(screen.getByText('ONXC Native Token (Mainnet)')).toBeInTheDocument();
    expect(screen.getByText('OENEXA MPC Timelock Vault')).toBeInTheDocument();
  });

  it('runs interactive cryptographic Merkle verification', async () => {
    render(
      <BrowserRouter>
        <ProofOfReservesPage />
      </BrowserRouter>
    );

    const verifyBtn = screen.getByRole('button', { name: /Verify Balance Inclusion/i });
    fireEvent.click(verifyBtn);

    await waitFor(() => {
      expect(screen.getByText(/Cryptographic Invariant Verified/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Tree Depth: 18 levels/i)).toBeInTheDocument();
  });
});
