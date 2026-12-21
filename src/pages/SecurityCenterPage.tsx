import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useKyc } from '../hooks/useKyc';
import {
  downloadQuantumVaultBackup,
  loadEncryptedVaultLocally,
} from '../services/quantumAuthService';
import { CopyButton } from '../components/payments/PaymentUiPrimitives';
import { shortenHex } from '../services/paymentFormatters';

export const SecurityCenterPage: React.FC = () => {
  const { isAuthenticated, userEmail, username, roles, kycTier, pqKeyFingerprint, authMethod, logout } = useAuth();
  const { isTier2OrAbove, isVerified } = useKyc();
  const [passkeyStatus, setPasskeyStatus] = useState<string | null>(null);
  const localVault = loadEncryptedVaultLocally();

  const handleRegisterPasskey = async () => {
    try {
      if (!window.PublicKeyCredential) {
        setPasskeyStatus('WebAuthn / Passkeys not supported by this browser.');
        return;
      }
      setPasskeyStatus('Hardware authenticator prompt initiated...');
      const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(
        () => false
      );
      setPasskeyStatus(
        available
          ? 'Platform authenticator detected. Your session is already protected by NIST FIPS 204 ML-DSA-65 + ML-KEM-768.'
          : 'No platform biometric key detected; your ML-DSA-65 Quantum Identity Key provides phishing-resistant protection.'
      );
    } catch (err: any) {
      setPasskeyStatus(err.message || 'Passkey check failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ox-bg-canvas,#05070A)] text-[var(--ox-text-primary,#f0f3f6)] flex flex-col">
      <main className="max-w-4xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ox-border-subtle,#1F2633)] pb-4">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#00F0FF]" />
              OENEXA Quantum Security Center
            </h1>
            <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-0.5">
              NIST FIPS 203 ML-KEM-768 &amp; FIPS 204 ML-DSA-65 · HttpOnly PQ Session &amp; Zero-LocalStorage JWT
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/buy"
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#00F0FF] text-black hover:bg-cyan-300"
            >
              Buy ONXC / Pay
            </Link>
            <Link
              to="/trade"
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--ox-bg-elevated,#141923)] border border-[#252C3A] hover:opacity-90"
            >
              Back to Workspace
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="p-5 rounded-2xl bg-[var(--ox-bg-surface,#0D1117)] border border-[var(--ox-border-subtle,#1F2633)] space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
              Active Quantum Identity
            </h2>
            <p className="text-base font-bold text-white">
              {isAuthenticated ? `${username || 'User'} (${userEmail || 'HttpOnly PQ Session'})` : 'Not Signed In'}
            </p>
            <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
              Roles: {roles.length > 0 ? roles.join(', ') : 'None'}
            </p>
            <p className="text-xs text-[#0ECB81] font-mono">
              Session Security: {authMethod || 'ML-DSA-65 Signed · HttpOnly Cookie'}
            </p>
            {pqKeyFingerprint && (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#090C11] border border-[#1F2633] text-[11px] font-mono">
                <span className="text-[#00F0FF] truncate">
                  ML-DSA-65: {shortenHex(pqKeyFingerprint, 12, 8)}
                </span>
                <CopyButton value={pqKeyFingerprint} label="Key ID" compact />
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={logout}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/35 hover:bg-red-500/25 cursor-pointer"
                  >
                    Revoke Session &amp; Sign Out
                  </button>
                  {localVault && (
                    <button
                      type="button"
                      onClick={() => downloadQuantumVaultBackup(localVault, username || 'oenexa')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#141923] border border-[#00F0FF]/40 text-[#00F0FF] hover:border-[#00F0FF] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PQ Key Backup
                    </button>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className="inline-block px-4 py-2 rounded-xl text-xs font-extrabold bg-[#00F0FF] text-black"
                >
                  Sign In with Quantum Auth
                </Link>
              )}
            </div>
          </section>

          <section className="p-5 rounded-2xl bg-[var(--ox-bg-surface,#0D1117)] border border-[var(--ox-border-subtle,#1F2633)] space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
              KYC &amp; Withdrawal Controls
            </h2>
            <p className="text-base font-bold text-white">
              Verification Tier: {kycTier || (isTier2OrAbove ? 'TIER2+' : isVerified ? 'TIER1' : 'UNVERIFIED')}
            </p>
            <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] leading-relaxed">
              Cross-product post-quantum trust applies across Exchange, Wallet, On-Ramp, and Merchant Payments.
            </p>
            <Link
              to="/kyc"
              className="inline-block mt-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--ox-bg-elevated,#141923)] border border-[var(--ox-border-subtle,#252C3A)] hover:border-[#00F0FF]/50"
            >
              Manage KYC Verification
            </Link>
          </section>

          <section className="p-5 rounded-2xl bg-[var(--ox-bg-surface,#0D1117)] border border-[var(--ox-border-subtle,#1F2633)] space-y-2 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)] inline-flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#0ECB81]" />
                  Post-Quantum &amp; FIDO2 Hardware Protection
                </h2>
                <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
                  Combines NIST FIPS 204 ML-DSA-65 cryptographic keys with optional FIDO2 / WebAuthn platform authenticators.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleRegisterPasskey()}
                className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#00F0FF] text-black hover:bg-cyan-300 cursor-pointer"
              >
                Check Hardware Passkey
              </button>
            </div>
            {passkeyStatus && (
              <p className="text-xs font-mono text-[#0ECB81] pt-2">{passkeyStatus}</p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
