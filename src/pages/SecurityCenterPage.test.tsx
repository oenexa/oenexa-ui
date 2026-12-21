import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SecurityCenterPage } from './SecurityCenterPage';
import { oenexaSessionStore } from '../utils/sessionStore';

describe('SecurityCenterPage', () => {
  beforeEach(() => {
    oenexaSessionStore.clear();
  });

  it('renders sign-in CTA when no active SSO session is present', () => {
    render(
      <MemoryRouter>
        <SecurityCenterPage />
      </MemoryRouter>
    );

    expect(screen.getByText('OENEXA Quantum Security Center')).toBeInTheDocument();
    expect(screen.getByText('Not Signed In')).toBeInTheDocument();
    expect(screen.getByText('Sign In with Quantum Auth')).toBeInTheDocument();
  });

  it('renders authenticated SSO identity and revokes session on click', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 200 }));
    oenexaSessionStore.setSession(
      'pq1.test.token',
      'alice@oenexa.com',
      'Alice',
      ['ROLE_USER', 'ROLE_TRADER'],
      'TIER2',
      '0x' + 'ab'.repeat(32),
      'PQ_HYBRID_KEY_PASSWORD'
    );

    render(
      <MemoryRouter>
        <SecurityCenterPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Alice (alice@oenexa.com)')).toBeInTheDocument();
    expect(screen.getByText('Roles: ROLE_USER, ROLE_TRADER')).toBeInTheDocument();
    expect(screen.getByText('Verification Tier: TIER2')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Revoke Session & Sign Out'));
    expect(oenexaSessionStore.getAccessToken()).toBeNull();
    fetchSpy.mockRestore();
  });
});
