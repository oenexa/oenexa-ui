/**
 * Zero-localStorage-JWT in-memory session store for OENEXA Portal & Exchange.
 * Tokens live strictly in JS heap memory; cross-subdomain SSO relies on HttpOnly
 * SameSite=Lax cookies scoped to .oenexa.com managed by the Edge/BFF layer.
 */
export interface SessionSnapshot {
  isAuthenticated: boolean;
  email: string | null;
  username: string | null;
  roles: string[];
  kycTier: string | null;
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
  };
  private listeners = new Set<Listener>();

  constructor() {
    this.purgeLegacyLocalStorageTokens();
  }

  private purgeLegacyLocalStorageTokens() {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem('oenexa_jwt');
      window.localStorage.removeItem('oenexa_refresh_token');
    }
  }

  setSession(
    token: string | null,
    email?: string | null,
    username?: string | null,
    roles: string[] = ['ROLE_USER'],
    kycTier: string | null = null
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
    };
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
    };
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
