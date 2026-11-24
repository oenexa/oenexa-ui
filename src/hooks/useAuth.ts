import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { oenexaSessionStore, type SessionSnapshot } from '../utils/sessionStore';

export interface AuthUser {
  email: string | null;
  username: string | null;
}

export const useAuth = () => {
  const [session, setSession] = useState<SessionSnapshot>(() => oenexaSessionStore.getSnapshot());
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = oenexaSessionStore.subscribe(setSession);
    const currentToken = oenexaSessionStore.getAccessToken();

    // Hydrate profile if token exists or BFF cookie session exists in live browser environments
    if (typeof window !== 'undefined' && import.meta.env?.MODE !== 'test') {
      const headers: Record<string, string> = {};
      if (currentToken) {
        headers['Authorization'] = `Bearer ${currentToken}`;
      }
      fetch('/api/v1/auth/me', { method: 'GET', headers, credentials: 'include' })
        .then(async (res) => {
          if (!res.ok) return;
          const data = await res.json();
          oenexaSessionStore.setSession(
            currentToken,
            data.email || session.email || null,
            data.username || session.username || (data.email ? data.email.split('@')[0] : 'User'),
            Array.isArray(data.roles) ? data.roles : ['ROLE_USER'],
            data.kycTier || data.kyc_tier || null
          );
        })
        .catch(() => {
          // Ignore unauthenticated session probes silently
        });
    }
    return unsubscribe;
  }, []);

  const login = useCallback(
    (
      token: string,
      email?: string | null,
      user?: string | null,
      _refreshToken?: string | null,
      redirectPath?: string
    ) => {
      const resolvedUser = user || (email ? email.split('@')[0] : 'User');
      oenexaSessionStore.setSession(token, email || null, resolvedUser);

      if (email && typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('oenexa_email', email);
        localStorage.setItem('oenexa_username', resolvedUser);
      }

      userService.registerUser({ username: resolvedUser, email: email || undefined });
      if (redirectPath !== undefined) {
        if (redirectPath) navigate(redirectPath);
      } else {
        navigate('/trade');
      }
    },
    [navigate]
  );

  const logout = useCallback(() => {
    oenexaSessionStore.clear();
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('oenexa_email');
      localStorage.removeItem('oenexa_username');
    }
    if (typeof fetch === 'function' && import.meta.env?.MODE !== 'test') {
      fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    }
    navigate('/login');
  }, [navigate]);

  return {
    isAuthenticated: session.isAuthenticated,
    userEmail: session.email,
    username: session.username,
    roles: session.roles,
    kycTier: session.kycTier,
    login,
    logout,
  };
};
