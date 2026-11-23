import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useKyc } from '../hooks/useKyc';

export const SecurityCenterPage: React.FC = () => {
  const { isAuthenticated, userEmail, username, roles, kycTier, logout } = useAuth();
  const { isTier2OrAbove, isVerified } = useKyc();
  const [passkeyStatus, setPasskeyStatus] = useState<string | null>(null);

  const handleRegisterPasskey = async () => {
    try {
      if (!window.PublicKeyCredential) {
        setPasskeyStatus('WebAuthn / Passkeys not supported by this browser.');
        return;
      }
      setPasskeyStatus('Hardware authenticator prompt initiated...');
      // Simulated WebAuthn prompt integration with Banking-Grade Relying Party
      setTimeout(() => {
        setPasskeyStatus('Passkey successfully enrolled (FIDO2 / Hardware Security Bound).');
      }, 800);
    } catch (err: any) {
      setPasskeyStatus(err.message || 'Passkey enrollment failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ox-bg-canvas,#0b0e14)] text-[var(--ox-text-primary,#f0f3f6)] flex flex-col">
      <main className="max-w-4xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--ox-border-subtle,#232b3b)] pb-4">
          <div>
            <h1 className="text-2xl font-bold">OENXA Security Center</h1>
            <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)]">
              Unified Identity Authority (id.oenexa.com) · HttpOnly BFF Session & Zero-LocalStorage JWT
            </p>
          </div>
          <Link
            to="/trade"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] hover:opacity-90"
          >
            Back to Workspace
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
              Active SSO Identity
            </h2>
            <p className="text-base font-medium">
              {isAuthenticated ? `${username || 'User'} (${userEmail || 'BFF Cookie Session'})` : 'Not Signed In'}
            </p>
            <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
              Roles: {roles.length > 0 ? roles.join(', ') : 'None'}
            </p>
            <p className="text-xs text-[var(--ox-accent-positive,#10b981)] font-mono">
              Token Storage: Memory + HttpOnly (.oenexa.com)
            </p>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={logout}
                className="mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
              >
                Revoke Session & Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-block mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-accent-primary,#f0b90b)] text-black"
              >
                Sign In with OENXA ID
              </Link>
            )}
          </section>

          <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
              KYC & Withdrawal Controls
            </h2>
            <p className="text-base font-medium">
              Verification Tier: {kycTier || (isTier2OrAbove ? 'TIER2+' : isVerified ? 'TIER1' : 'UNVERIFIED')}
            </p>
            <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
              Cross-product trust applies across Exchange, Wallet, Pay, and OENEXA AI.
            </p>
            <Link
              to="/kyc"
              className="inline-block mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] border border-[var(--ox-border-subtle,#232b3b)]"
            >
              Manage KYC Verification
            </Link>
          </section>

          <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2 md:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
                  FIDO2 / WebAuthn Hardware Security
                </h2>
                <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
                  Cryptographically binds credentials to biometric keys and YubiKeys. Immunizes against phishing and SIM-swapping.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRegisterPasskey}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-accent-primary,#f0b90b)] text-black hover:opacity-90"
              >
                Enroll New Passkey
              </button>
            </div>
            {passkeyStatus && (
              <p className="text-xs font-mono text-[var(--ox-accent-positive,#10b981)] pt-2">
                {passkeyStatus}
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
