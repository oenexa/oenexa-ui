import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminPortalPage } from './AdminPortalPage';
import { DocsPortalPage } from './DocsPortalPage';
import { oenexaSessionStore } from '../utils/sessionStore';

describe('AdminPortalPage and DocsPortalPage', () => {
  beforeEach(() => {
    oenexaSessionStore.clear();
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

  it('renders admin governance console when user has ADMIN role', () => {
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
  });

  it('renders canonical ecosystem endpoints on DocsPortalPage', () => {
    render(
      <MemoryRouter>
        <DocsPortalPage />
      </MemoryRouter>
    );

    expect(screen.getByText('OENEXA Developer Documentation')).toBeInTheDocument();
    expect(screen.getByText('https://app.oenexa.com')).toBeInTheDocument();
    expect(screen.getByText('https://rpc.oenexa.com')).toBeInTheDocument();
    expect(screen.getByText('https://admin.oenexa.com')).toBeInTheDocument();
  });
});
