import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminPortalPage } from './AdminPortalPage';
import { DocsPortalPage } from './DocsPortalPage';
import { oenexaSessionStore } from '../utils/sessionStore';
import { oenexaNodeService } from '../services/oenexaNodeService';

describe('AdminPortalPage and DocsPortalPage', () => {
  beforeEach(() => {
    oenexaSessionStore.clear();
    vi.restoreAllMocks();
  });

  it('shows administrator role gate when unauthenticated', () => {
    render(
      <MemoryRouter>
        <AdminPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByText('OENEXA Admin & Governance Portal')).toBeInTheDocument();
    expect(screen.getByTestId('admin-access-gate')).toBeInTheDocument();
    expect(screen.getByText('Administrator Role Required')).toBeInTheDocument();
  });

  it('renders admin governance console and live telemetry when user has ADMIN role', async () => {
    vi.spyOn(oenexaNodeService, 'checkNodeHealth').mockResolvedValue({
      status: 'ONLINE',
      url: '/rpc',
      height: 443377,
    });
    vi.spyOn(oenexaNodeService, 'getChainInfo').mockResolvedValue({
      chain_id: 1,
      network_id: 1,
      height: 443377,
      tip_hash: '0xabc',
      peer_count: 4,
      mempool_len: 2,
      base_fee: 100,
      gas_limit: 30000000,
      version: 'v1.0.0',
      ticker: 'ONXC',
    });

    oenexaSessionStore.setSession(
      'admin-token',
      'ops@oenexa.com',
      'ops-admin',
      ['ADMIN'],
      'TIER2'
    );

    render(
      <MemoryRouter>
        <AdminPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByTestId('admin-console-grid')).toBeInTheDocument();
    expect(screen.getByText('Asset & Ledger Governance')).toBeInTheDocument();
    expect(screen.getByText('Custody & KYC Oversight')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('ONLINE')).toBeInTheDocument();
      expect(screen.getByText('443377')).toBeInTheDocument();
    });
  });

  it('renders canonical ecosystem endpoints and runs live RPC test on DocsPortalPage', async () => {
    vi.spyOn(oenexaNodeService, 'getBlockHeight').mockResolvedValue(443390);

    render(
      <MemoryRouter>
        <DocsPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByText('OENEXA Developer Documentation')).toBeInTheDocument();
    expect(screen.getByText('https://app.oenexa.com')).toBeInTheDocument();
    expect(screen.getByText('https://rpc.oenexa.com')).toBeInTheDocument();
    expect(screen.getByText('https://admin.oenexa.com')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Test Live eth_blockNumber'));
    await waitFor(() => {
      expect(screen.getByTestId('docs-rpc-output')).toHaveTextContent('443390');
    });
  });
});
