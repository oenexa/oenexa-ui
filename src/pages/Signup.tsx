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
  const [downloadKeyBackup, setDownloadKeyBackup] = useState(true);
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
    void regenerateIdentity();
  }, [loadHandshake, regenerateIdentity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError('Please provide a valid work or personal email address.');
      return;
    }
    if (trimmed.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid RFC-compliant email address.');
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
      setError('You must accept the Terms of Service and Institutional Risk Disclosures.');
      return;
    }

    setIsLoading(true);
    try {
      const email = trimmed.includes('@') ? trimmed.toLowerCase() : `${trimmed.toLowerCase()}@oenexa.com`;
      const baseUser = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
      const sanitized = baseUser.replace(/[^a-zA-Z0-9._-]/g, '') || `trader_${Date.now().toString().slice(-4)}`;
      const username = sanitized.length >= 3 ? sanitized : `${sanitized}_trader`;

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
      footerText="Protected by NIST FIPS 203 ML-KEM-768 & FIPS 204 ML-DSA-65 · MiCA & ISO 27001 Aligned"
    >
      <div className="lg:col-span-6 bg-[#0D1117] border border-[#1F2633] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-2xl font-black text-white tracking-tight">Create Account</h1>
            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/35 text-[#00F0FF]">
              <ShieldCheck className="w-3 h-3" />
              PQ Vault Ready
            </span>
          </div>
          <p className="text-xs text-[#848E9C] mt-1.5 leading-relaxed">
            Open a quantum-secure account protected by ML-KEM-768 key exchange and a personal ML-DSA-65 identity key.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#090C11] border border-[#1F2633] rounded-xl">
          <button
            type="button"
            onClick={() => setAccountType('individual')}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              accountType === 'individual' ? 'bg-white text-black shadow-sm' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Individual Trader
          </button>
          <button
            type="button"
            onClick={() => setAccountType('institutional')}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              accountType === 'institutional' ? 'bg-white text-black shadow-sm' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Corporate / Entity
          </button>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-[#F6465D]/10 border border-[#F6465D]/35 text-xs text-[#F6465D]">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 text-xs">
          {accountType === 'institutional' && (
            <>
              <div>
                <label className="block text-[#9AA4B2] font-semibold mb-1 uppercase tracking-wider text-[11px]">
                  Legal Entity Name *
                </label>
                <input
                  type="text"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="e.g. Apex Alpha Capital LLC"
                  className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
                />
              </div>
              <div>
                <label className="block text-[#9AA4B2] font-semibold mb-1 uppercase tracking-wider text-[11px]">
                  Commercial Registration / LEI
                </label>
                <input
                  type="text"
                  value={entityRegNumber}
                  onChange={(e) => setEntityRegNumber(e.target.value)}
                  placeholder="e.g. 5493001KJTIIGC8Y1R12"
                  className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[#9AA4B2] font-semibold mb-1 uppercase tracking-wider text-[11px]">
              Work or Personal Email *
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@domain.com"
              className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
            />
          </div>

          <SignupSecurityFields
            password={password}
            confirmPassword={confirmPassword}
            showPassword={showPassword}
            pqIdentity={pqIdentity}
            keygenLoading={keygenLoading}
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
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="e.g. INSTITUTIONAL_VIP"
                className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2 text-xs text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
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
                I acknowledge the institutional risk disclosures, FATF Travel Rule, and self-custody recovery terms.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-[#00F0FF] to-cyan-400 hover:brightness-110 text-black font-extrabold text-sm py-3 rounded-full transition-all shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50 mt-2"
          >
            {isLoading ? 'Sealing Quantum Vault...' : 'Open Account'}
          </button>
        </form>
      </div>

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
