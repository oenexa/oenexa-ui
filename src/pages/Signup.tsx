import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { QuantumAuthLayout } from '../components/auth/QuantumAuthLayout';
import { QuantumAuthShowcase } from '../components/auth/QuantumAuthShowcase';
import { SignupSecurityFields } from '../components/auth/SignupSecurityFields';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  downloadQuantumVaultBackup,
  fetchPqHandshake,
  registerQuantumAccount,
  type PqHandshakeData,
} from '../services/quantumAuthService';
import {
  generateQuantumIdentity,
  type QuantumIdentityKeypair,
} from '../services/quantumCryptoClient';
import api from '../utils/api';

export const Signup: React.FC = () => {
  useDocumentTitle('Create Quantum-Secure Account · OENEXA');
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const [accountType, setAccountType] = useState<'individual' | 'institutional'>('individual');
  const [identifier, setIdentifier] = useState(searchParams.get('contact') || '');
  const [legalName, setLegalName] = useState('');
  const [entityRegNumber, setEntityRegNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [showReferral, setShowReferral] = useState(false);
  const [downloadKeyBackup, setDownloadKeyBackup] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToRisk, setAgreedToRisk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [handshake, setHandshake] = useState<PqHandshakeData | null>(null);
  const [handshakeLoading, setHandshakeLoading] = useState(false);
  const [pqIdentity, setPqIdentity] = useState<QuantumIdentityKeypair | null>(null);
  const [keygenLoading, setKeygenLoading] = useState(false);

  const loadHandshake = useCallback(async () => {
    if (import.meta.env?.MODE === 'test') return;
    setHandshakeLoading(true);
    try {
      setHandshake(await fetchPqHandshake());
    } catch {
      setHandshake(null);
    } finally {
      setHandshakeLoading(false);
    }
  }, []);

  const regenerateIdentity = useCallback(async () => {
    if (import.meta.env?.MODE === 'test') return;
    setKeygenLoading(true);
    try {
      setPqIdentity(await generateQuantumIdentity());
    } catch {
      setPqIdentity(null);
    } finally {
      setKeygenLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHandshake();
  }, [loadHandshake, regenerateIdentity]);

  useEffect(() => {
    if (!handshake) {
      setPqIdentity(null);
      return;
    }
    void regenerateIdentity();
  }, [handshake, regenerateIdentity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = identifier.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please provide a valid work or personal email address.');
      return;
    }
    if (accountType === 'institutional' && !legalName.trim()) {
      setError('Please enter your Registered Legal Entity Name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-type your confirmation password.');
      return;
    }
    if (!agreedToTerms || !agreedToRisk) {
      setError('Please accept the Terms of Service and acknowledge the risks of digital asset transactions.');
      return;
    }

    setIsLoading(true);
    try {
      const email = trimmed.toLowerCase();
      const localPart = email.split('@')[0];
      const sanitized = localPart.replace(/[^a-zA-Z0-9._-]/g, '');
      const username = sanitized.length >= 3 ? sanitized : `${sanitized}trader`;

      const payload = {
        username,
        email,
        password,
        fullName: legalName.trim() || username,
        accountType,
        entityRegNumber: entityRegNumber.trim() || undefined,
        referralCode: referralCode.trim() || undefined,
      };

      if (handshake && import.meta.env?.MODE !== 'test') {
        const { session, vault } = await registerQuantumAccount({
          ...payload,
          identity: pqIdentity ?? undefined,
        });
        if (downloadKeyBackup) {
          downloadQuantumVaultBackup(vault, session.username || username);
        }
        login(session.accessToken, session.email, session.username, undefined, '/security', {
          pqKeyFingerprint: session.pqKeyFingerprint ?? vault.fingerprint,
          authMethod: session.authMethod ?? 'PQ_HYBRID_KEY_PASSWORD',
          roles: session.roles,
          kycTier: session.kycTier ?? null,
        });
      } else {
        const res = await api.post('/api/v1/auth/register', payload);
        const token = res.data?.accessToken || res.data?.token;
        if (!token) throw new Error('Registration succeeded but token was not returned.');
        login(token, res.data?.email || email, res.data?.username || username, res.data?.refreshToken, '/portfolio');
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Registration failed. Please verify your details.';
      setError(msg);
      void loadHandshake();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <QuantumAuthLayout
      rightHeader={
        <>
          <span>Already registered?</span>
          <Link to="/login" className="text-white hover:text-[#00F0FF] transition-colors font-bold">
            Log in
          </Link>
        </>
      }
      footerText="OENEXA account registration"
    >
      <section className="space-y-5 rounded-[1.75rem] border border-white/10 bg-[#0D1117]/95 p-5 shadow-2xl shadow-black/30 sm:p-8 lg:col-span-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Create your account</h1>
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase ${handshake ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200' : 'border-white/10 bg-white/5 text-slate-300'}`}>
              <ShieldCheck className="w-3 h-3" />
              {handshake ? 'Quantum key available' : handshakeLoading ? 'Checking account setup' : 'Standard account setup'}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Create an individual or institutional account with an email address and a password you control.
          </p>
        </div>

        <div role="group" aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#090C11] p-1">
          <button
            type="button"
            aria-pressed={accountType === 'individual'}
            onClick={() => setAccountType('individual')}
            className={`min-h-10 rounded-lg px-2 py-2 text-xs font-semibold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
              accountType === 'individual' ? 'bg-white text-black shadow-sm' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Individual Trader
          </button>
          <button
            type="button"
            aria-pressed={accountType === 'institutional'}
            onClick={() => setAccountType('institutional')}
            className={`min-h-10 rounded-lg px-2 py-2 text-xs font-semibold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
              accountType === 'institutional' ? 'bg-white text-black shadow-sm' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Corporate / Entity
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" aria-busy={isLoading}>
          {accountType === 'institutional' && (
            <>
              <div>
                <label htmlFor="signup-legal-name" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B2]">
                  Legal Entity Name *
                </label>
                <input
                  id="signup-legal-name"
                  type="text"
                  autoComplete="organization"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="e.g. Apex Alpha Capital LLC"
                  className="w-full rounded-xl border border-white/10 bg-[#090C11] px-3.5 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
                />
              </div>
              <div>
                <label htmlFor="signup-registration-number" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B2]">
                  Commercial Registration / LEI
                </label>
                <input
                  id="signup-registration-number"
                  type="text"
                  autoComplete="off"
                  value={entityRegNumber}
                  onChange={(e) => setEntityRegNumber(e.target.value)}
                  placeholder="e.g. 5493001KJTIIGC8Y1R12"
                  className="w-full rounded-xl border border-white/10 bg-[#090C11] px-3.5 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="signup-email" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B2]">
              Email address *
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@domain.com"
              className="w-full rounded-xl border border-white/10 bg-[#090C11] px-3.5 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
            />
          </div>

          <SignupSecurityFields
            password={password}
            confirmPassword={confirmPassword}
            showPassword={showPassword}
            pqIdentity={pqIdentity}
            keygenLoading={keygenLoading}
            showQuantumIdentity={Boolean(handshake)}
            downloadKeyBackup={downloadKeyBackup}
            onPasswordChange={setPassword}
            onConfirmPasswordChange={setConfirmPassword}
            onToggleShowPassword={() => setShowPassword((v) => !v)}
            onRegenerateIdentity={() => void regenerateIdentity()}
            onToggleDownloadBackup={setDownloadKeyBackup}
          />

          <div>
            {!showReferral ? (
              <button
                type="button"
                onClick={() => setShowReferral(true)}
                className="text-[11px] text-[#00F0FF] hover:underline cursor-pointer"
              >
                + Add Referral or Institutional Partner Code
              </button>
            ) : (
              <input
                id="signup-referral-code"
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="e.g. INSTITUTIONAL_VIP"
                aria-label="Referral or institutional partner code"
                autoComplete="off"
                className="w-full rounded-xl border border-white/10 bg-[#090C11] px-3.5 py-3 text-sm text-white placeholder:text-slate-600 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
              />
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#1F2633]/60 text-[11px] text-[#848E9C]">
            <label className="flex items-start space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 accent-[#00F0FF] cursor-pointer"
              />
              <span>
                I certify that I am at least 18 years old and agree to OENEXA&apos;s{' '}
                <Link to="/docs" className="text-white hover:text-[#00F0FF] underline">
                  Terms of Service
                </Link>{' '}
                and Privacy Policy.
              </span>
            </label>
            <label className="flex items-start space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={agreedToRisk}
                onChange={(e) => setAgreedToRisk(e.target.checked)}
                className="mt-0.5 accent-[#00F0FF] cursor-pointer"
              />
              <span>
                I understand that digital asset transactions carry risk and that I am responsible for protecting any self-custody recovery files.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 min-h-12 w-full rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-60"
          >
            {isLoading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </section>

      <div className="lg:col-span-6">
        <QuantumAuthShowcase
          handshake={handshake}
          handshakeLoading={handshakeLoading}
          onRefreshHandshake={() => void loadHandshake()}
          mode="signup"
        />
      </div>
    </QuantumAuthLayout>
  );
};

export default Signup;
