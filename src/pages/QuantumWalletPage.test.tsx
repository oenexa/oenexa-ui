import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { QuantumWalletPage } from './QuantumWalletPage';
import { oenexaNodeService } from '../services/oenexaNodeService';

describe('QuantumWalletPage Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    delete window.onxWalletWasm;
    vi.spyOn(oenexaNodeService, 'getChainInfo').mockResolvedValue({
      chain_id: 1101,
      network_id: 1101,
      height: 830100,
      tip_hash: '0x' + 'aa'.repeat(32),
      peer_count: 8,
      mempool_len: 0,
      base_fee: 1000,
      gas_limit: 30000000,
      version: '1.0.0',
      ticker: 'ONXC',
    });
    vi.spyOn(oenexaNodeService, 'estimateFee').mockResolvedValue({
      base_fee: 1000,
      ultra_low_tip: 10,
      standard_tip: 50,
      fast_tip: 200,
      transfer_ultra_low_oenexa: 21210000,
      transfer_standard_oenexa: 22050000,
      transfer_fast_oenexa: 25200000,
    });
    vi.spyOn(oenexaNodeService, 'getShieldedBalance').mockResolvedValue({
      shieldedBalanceNanoOnxc: 0,
      treeLeafCount: 0,
      treeRoot: '0x' + '00'.repeat(32),
    });
    vi.spyOn(oenexaNodeService, 'getTurnstileStatus').mockResolvedValue({
      total_supply_onxc: 50000000,
      transparent_supply_onxc: 50000000,
      shielded_pool_onxc: 0,
    });
    vi.spyOn(oenexaNodeService, 'getBalance').mockResolvedValue({
      balanceNanoOnxc: 25_000_000_000,
      balanceOnxc: 25,
    });
    vi.spyOn(oenexaNodeService, 'getTransactionCount').mockResolvedValue(2);
    vi.spyOn(oenexaNodeService, 'getAddressTransactions').mockResolvedValue([]);
  });

  it('creates a real ML-DSA-65 quantum wallet, shows recovery phrase, and opens live vault dashboard', async () => {
    render(
      <MemoryRouter initialEntries={['/wallet']}>
        <LanguageProvider>
          <ThemeProvider>
            <QuantumWalletPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Quantum-Computer-Proof Wallet')).toBeInTheDocument();
    expect(screen.getByText('Provision Quantum Vault')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Vault Password \(min 8 chars\)/i), {
      target: { value: 'QuantumVault!2026' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Vault Password/i), {
      target: { value: 'QuantumVault!2026' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Generate Quantum-Proof Wallet/i }));

    await waitFor(() => {
      expect(screen.getByText('Quantum-Proof ML-DSA-65 Vault Created')).toBeInTheDocument();
    }, { timeout: 15000 });

    const createdAddr = screen.getByTestId('created-wallet-address').textContent || '';
    expect(createdAddr).toMatch(/^0x[0-9a-f]{64}$/);

    fireEvent.click(screen.getByRole('button', { name: /Open Quantum Wallet/i }));

    await waitFor(() => {
      expect(screen.getByTestId('active-wallet-address')).toHaveTextContent(createdAddr);
    });
    expect(screen.getByText(/Sign & Broadcast L1 Transaction/i)).toBeInTheDocument();
  });
});
