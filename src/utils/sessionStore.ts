/**
 * Zero-localStorage-JWT in-memory session store for OENEXA Portal & Exchange.
 * Tokens live in memory with tab-scoped sessionStorage persistence,
 * strictly never touching localStorage to prevent cross-tab/XSS exfiltration.
 */
export interface SessionSnapshot {
  isAuthenticated: boolean;
  email: string | null;
  username: string | null;
  roles: string[];
  kycTier: string | null;
  pqKeyFingerprint: string | null;
  authMethod: string | null;
}

type Listener = (snapshot: SessionSnapshot) => void;

class OenexaSessionStore {
  private accessToken: string | null = null;
  private snapshot: SessionSnapshot = {
    isAuthenticated: false,
    email: null,
    username: null,
    roles: [],
    kycTier: null,
    pqKeyFingerprint: null,
    authMethod: null,
  };
  private listeners = new Set<Listener>();

  constructor() {
    this.purgeLegacyLocalStorageTokens();
    this.restoreFromSessionStorage();
  }

  private purgeLegacyLocalStorageTokens() {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem('oenexa_jwt');
      window.localStorage.removeItem('oenexa_refresh_token');
    }
  }

  private restoreFromSessionStorage() {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        const token = window.sessionStorage.getItem('oenexa_session_token');
        const email = window.sessionStorage.getItem('oenexa_session_email');
        const username = window.sessionStorage.getItem('oenexa_session_username');
        const pqKeyFingerprint = window.sessionStorage.getItem('oenexa_session_pq_fp');
        const authMethod = window.sessionStorage.getItem('oenexa_session_auth_method');
        if (token && token.trim().length > 0) {
          this.accessToken = token.trim();
          this.snapshot = {
            isAuthenticated: true,
            email: email || null,
            username: username || (email ? email.split('@')[0] : 'User'),
            roles: ['ROLE_USER'],
            kycTier: null,
            pqKeyFingerprint: pqKeyFingerprint || null,
            authMethod: authMethod || null,
          };
        }
      } catch {
        // Ignore storage exceptions
      }
    }
  }

  setSession(
    token: string | null,
    email?: string | null,
    username?: string | null,
    roles: string[] = ['ROLE_USER'],
    kycTier: string | null = null,
    pqKeyFingerprint: string | null = null,
    authMethod: string | null = null
  ) {
    this.purgeLegacyLocalStorageTokens();
    this.accessToken = token && token.trim().length > 0 ? token.trim() : null;
    const resolvedEmail = email ?? null;
    const resolvedUsername = username || (resolvedEmail ? resolvedEmail.split('@')[0] : null);
    this.snapshot = {
      isAuthenticated: Boolean(this.accessToken || resolvedEmail),
      email: resolvedEmail,
      username: resolvedUsername,
      roles,
      kycTier,
      pqKeyFingerprint: pqKeyFingerprint ?? this.snapshot.pqKeyFingerprint,
      authMethod: authMethod ?? this.snapshot.authMethod,
    };
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        if (this.accessToken) {
          window.sessionStorage.setItem('oenexa_session_token', this.accessToken);
          if (resolvedEmail) window.sessionStorage.setItem('oenexa_session_email', resolvedEmail);
          if (resolvedUsername) window.sessionStorage.setItem('oenexa_session_username', resolvedUsername);
          if (this.snapshot.pqKeyFingerprint) {
            window.sessionStorage.setItem('oenexa_session_pq_fp', this.snapshot.pqKeyFingerprint);
          }
          if (this.snapshot.authMethod) {
            window.sessionStorage.setItem('oenexa_session_auth_method', this.snapshot.authMethod);
          }
        } else {
          window.sessionStorage.removeItem('oenexa_session_token');
          window.sessionStorage.removeItem('oenexa_session_email');
          window.sessionStorage.removeItem('oenexa_session_username');
          window.sessionStorage.removeItem('oenexa_session_pq_fp');
          window.sessionStorage.removeItem('oenexa_session_auth_method');
        }
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getSnapshot(): SessionSnapshot {
    return { ...this.snapshot };
  }

  clear() {
    this.purgeLegacyLocalStorageTokens();
    this.accessToken = null;
    this.snapshot = {
      isAuthenticated: false,
      email: null,
      username: null,
      roles: [],
      kycTier: null,
      pqKeyFingerprint: null,
      authMethod: null,
    };
    if (typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.removeItem('oenexa_session_token');
        window.sessionStorage.removeItem('oenexa_session_email');
        window.sessionStorage.removeItem('oenexa_session_username');
        window.sessionStorage.removeItem('oenexa_session_pq_fp');
        window.sessionStorage.removeItem('oenexa_session_auth_method');
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }
}

export const oenexaSessionStore = new OenexaSessionStore();
