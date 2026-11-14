import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  DashboardOverviewPage,
  PayPortalPage,
  BlockchainPortalPage,
  AiPortalPage,
  OengoPortalPage,
  SettingsPortalPage,
} from './EcosystemPortalPages';

describe('Ecosystem Portal Canonical Pages', () => {
  it('renders DashboardOverviewPage with portfolio metrics and ecosystem services', () => {
    render(
      <MemoryRouter>
        <DashboardOverviewPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Ecosystem Overview & Portfolio')).toBeInTheDocument();
    expect(screen.getByText('$124,582.40 USD')).toBeInTheDocument();
    expect(screen.getByText('OENXA Exchange')).toBeInTheDocument();
    expect(screen.getByText('OENXA Pay')).toBeInTheDocument();
    expect(screen.getByText('OENXA Blockchain')).toBeInTheDocument();
  });

  it('renders PayPortalPage with active payment rails', () => {
    render(
      <MemoryRouter>
        <PayPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/OENXA Pay · Tri-Rail Settlement Hub/)).toBeInTheDocument();
    expect(screen.getByText('ONXC Native Settlement')).toBeInTheDocument();
    expect(screen.getByText('SEPA Instant Rail')).toBeInTheDocument();
  });

  it('renders BlockchainPortalPage with RPC endpoints and consensus status', () => {
    render(
      <MemoryRouter>
        <BlockchainPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByText('OENXA Sovereign Layer 1 Blockchain')).toBeInTheDocument();
    expect(screen.getByText('https://rpc.oenexa.com')).toBeInTheDocument();
  });

  it('renders AiPortalPage and OengoPortalPage correctly', () => {
    render(
      <MemoryRouter>
        <AiPortalPage />
        <OengoPortalPage />
        <SettingsPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/OENXA AI · Autonomous Engineering Studio/)).toBeInTheDocument();
    expect(screen.getByText(/OENGO · Decentralized Commerce & Delivery/)).toBeInTheDocument();
    expect(screen.getByText('Account & Ecosystem Settings')).toBeInTheDocument();
  });
});
