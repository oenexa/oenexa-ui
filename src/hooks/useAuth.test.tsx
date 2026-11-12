import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { useAuth } from './useAuth';
import { oenexaSessionStore } from '../utils/sessionStore';

describe('useAuth Zero-LocalStorage-JWT Security Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    oenexaSessionStore.clear();
  });

  it('stores JWT strictly in memory (never localStorage) on login and clears on logout', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MemoryRouter>{children}</MemoryRouter>
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAuthenticated).toBe(false);

    act(() => {
      result.current.login('rs256.test.jwt', 'alice@oenexa.com', 'alice', 'refresh.secret.token');
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.userEmail).toBe('alice@oenexa.com');
    expect(result.current.username).toBe('alice');
    expect(oenexaSessionStore.getAccessToken()).toBe('rs256.test.jwt');

    // Critical SEC-05 invariant: tokens must NEVER be persisted to localStorage
    expect(localStorage.getItem('oenexa_jwt')).toBeNull();
    expect(localStorage.getItem('oenexa_refresh_token')).toBeNull();

    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(oenexaSessionStore.getAccessToken()).toBeNull();
    expect(localStorage.getItem('oenexa_jwt')).toBeNull();
  });
});
