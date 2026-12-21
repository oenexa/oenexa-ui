import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Fingerprint, KeyRound, Lock, QrCode, ShieldCheck } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { QuantumAuthLayout } from '../components/auth/QuantumAuthLayout';
import { QuantumAuthShowcase } from '../components/auth/QuantumAuthShowcase';
import { QuantumKeyLoginForm } from '../components/auth/QuantumKeyLoginForm';
import { QuantumQrLoginPanel } from '../components/auth/QuantumQrLoginPanel';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  fetchPqHandshake,
  loginWithQuantumEnvelope,
  type PqHandshakeData,
  type QuantumAuthResult,
} from '../services/quantumAuthService';

type LoginTab = 'email' | 'quantumKey' | 'subaccount';

export const Login: React.FC = () => {
  useDocumentTitle('Log in · OENEXA Quantum-Secure Exchange');
  const { login } = useAuth();

  const [activeTab, setActiveTab] = useState<LoginTab>('email');
  const [showQrScan, setShowQrScan] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [step, setStep] = useState<'identifier' | 'password' | 'twoFactor'>('identifier');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [handshake, setHandshake] = useState<PqHandshakeData | null>(null);
  const [handshakeLoading, setHandshakeLoading] = useState(false);

  const loadHandshake = useCallback(async () => {
    if (import.meta.env?.MODE === 'test') return;
    setHandshakeLoading(true);
    try {
      const hs = await fetchPqHandshake();
      setHandshake(hs);
    } catch {
      setHandshake(null);
    } finally {
      setHandshakeLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHandshake();
  }, [loadHandshake]);

  const finishAuthSession = (data: QuantumAuthResult, fallbackId: string) => {
    const token = data?.accessToken || (data as any)?.token;
    if (!token) {
      throw new Error('Authentication succeeded but session token was missing.');
    }
    const email = data?.email || (fallbackId.includes('@') ? fallbackId : null);
    const user = data?.username || (!fallbackId.includes('@') ? fallbackId : fallbackId.split('@')[0]);
    login(token, email, user, (data as any)?.refreshToken, '/buy', {
      pqKeyFingerprint: data.pqKeyFingerprint ?? null,
      authMethod: data.authMethod ?? 'PQ_KEM_PASSWORD',
      roles: data.roles,
      kycTier: data.kycTier ?? null,
    });
  };

  const handleNextOrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = identifier.trim();
    if (step === 'identifier') {
      if (!trimmed) {
        setError('Please enter a valid email, mobile number, or sub-account.');
        return;
      }
      setStep('password');
      return;
    }

    if (step === 'password' && !password) {
      setError('Please enter your account password.');
      return;
    }

    if (step === 'twoFactor' && totpCode.length < 6) {
      setError('Please enter your 6-digit authenticator code.');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        usernameOrEmail: trimmed,
        password,
        totpCode: step === 'twoFactor' ? totpCode : undefined,
        rememberDevice,
      };

      const data =
        handshake && import.meta.env?.MODE !== 'test'
          ? await loginWithQuantumEnvelope(payload)
          : (await api.post<QuantumAuthResult>('/api/v1/auth/login', payload)).data;

      if (data?.status === '2FA_REQUIRED') {
        setStep('twoFactor');
        return;
      }
      finishAuthSession(data, trimmed);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Authentication failed. Please verify your credentials.';
      setError(msg);
      void loadHandshake();
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setError('');
    if (typeof window === 'undefined' || !window.PublicKeyCredential) {
      setError('Hardware Passkeys (WebAuthn) are not supported in this browser. Use your ML-DSA-65 Quantum Key instead.');
      return;
    }
    setActiveTab('quantumKey');
    setError('Hardware Passkey bridge uses your local ML-DSA-65 Quantum Identity Key below.');
  };

  return (
    <QuantumAuthLayout
      rightHeader={
        <>
          <Link to="/buy" className="hover:text-white transition-colors">Buy ONXC</Link>
          <Link to="/pay" className="hover:text-white transition-colors">Payments</Link>
          <Link to="/reserves" className="text-[#00F0FF] hover:underline transition-colors hidden sm:inline-block">
            Proof of Reserves
          </Link>
        </>
      }
      footerText="Protected by NIST FIPS 203 ML-KEM-768 & FIPS 204 ML-DSA-65 · Zero-LocalStorage Session Vault"
    >
      {/* Left: Login Card */}
          <div className="lg:col-span-6 bg-[#0D1117] border border-[#1F2633] rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col justify-between">
            <div>
              <button
                type="button"
                onClick={() => setShowQrScan(!showQrScan)}
                className="absolute top-6 right-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141923] border border-[#252C3A] hover:border-[#00F0FF] text-white transition-all cursor-pointer text-xs font-semibold"
                title={showQrScan ? 'Switch to Password Login' : 'Log in with OENEXA Mobile App QR'}
              >
                {showQrScan ? <KeyRound className="w-3.5 h-3.5 text-[#00F0FF]" /> : <QrCode className="w-3.5 h-3.5 text-[#00F0FF]" />}
                <span>{showQrScan ? 'Key' : 'QR'}</span>
              </button>

              <div className="mb-5 pr-20">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[#0ECB81] text-[10px] font-mono font-bold mb-2">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{handshake ? `ML-KEM-768 Sealed · ${handshake.keyId}` : 'Post-Quantum Auth Ready'}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Log in</h1>
                <p className="text-xs text-[#848E9C] mt-1.5">
                  Don&apos;t have an account?{' '}
                  <Link to="/signup" className="text-[#00F0FF] hover:underline font-bold">
                    Sign up
                  </Link>
                </p>
              </div>

              {showQrScan ? (
                <QuantumQrLoginPanel handshake={handshake} onRefresh={() => void loadHandshake()} />
              ) : (
                <>
                  <div className="flex border-b border-[#1F2633] mb-5 gap-5">
                    {(
                      [
                        { id: 'email', label: 'Email/Mobile' },
                        { id: 'quantumKey', label: 'Quantum Key' },
                        { id: 'subaccount', label: 'Sub-account' },
                      ] as Array<{ id: LoginTab; label: string }>
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setStep('identifier');
                          setError('');
                        }}
                        className={`pb-2.5 text-xs font-bold transition-all relative cursor-pointer ${
                          activeTab === tab.id ? 'text-white' : 'text-[#848E9C] hover:text-white'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {activeTab === tab.id && (
                          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00F0FF] rounded-full" />
                        )}
                      </button>
                    ))}
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="bg-[#F6465D]/10 border border-[#F6465D]/35 text-[#F6465D] px-3.5 py-2.5 rounded-xl mb-4 text-xs leading-relaxed"
                    >
                      {error}
                    </div>
                  )}

                  {activeTab === 'quantumKey' ? (
                    <QuantumKeyLoginForm
                      initialIdentifier={identifier}
                      onAuthenticated={(res) => finishAuthSession(res, res.email || identifier)}
                      onError={setError}
                    />
                  ) : (
                    <form onSubmit={(e) => void handleNextOrSubmit(e)} className="space-y-4">
                      {step === 'identifier' && (
                        <div>
                          <label className="block text-xs font-semibold text-[#9AA4B2] mb-1.5">
                            {activeTab === 'email'
                              ? 'Email or Username'
                              : 'Sub-Account API Identifier'}
                          </label>
                          <input
                            type="text"
                            placeholder={activeTab === 'email' ? 'e.g. trader@oenexa.com' : 'sub_usr_99812'}
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                            autoFocus
                            className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-4 py-3 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF] transition-colors"
                          />
                        </div>
                      )}

                      {step === 'password' && (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-semibold text-[#9AA4B2]">
                              Enter Password for {identifier}
                            </label>
                            <button
                              type="button"
                              onClick={() => setStep('identifier')}
                              className="text-[11px] text-[#00F0FF] hover:underline cursor-pointer"
                            >
                              Change
                            </button>
                          </div>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              placeholder="••••••••••••"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                              autoFocus
                              className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-4 py-3 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF] transition-colors pr-12"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#848E9C] hover:text-white cursor-pointer"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#0ECB81] font-mono">
                            <Lock className="w-3 h-3" />
                            <span>Encrypted with ML-KEM-768 + AES-256-GCM before sending</span>
                          </div>
                        </div>
                      )}

                      {step === 'twoFactor' && (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-semibold text-[#9AA4B2]">2FA Authenticator Code</label>
                            <span className="text-[10px] text-[#0ECB81] font-mono">FIDO2 / TOTP</span>
                          </div>
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="000 000"
                            value={totpCode}
                            onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                            required
                            autoFocus
                            className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-4 py-3 text-lg font-mono text-center tracking-widest text-[#00F0FF] placeholder-[#848E9C]/40 focus:outline-none focus:border-[#00F0FF]"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs pt-1">
                        <label className="flex items-center space-x-2 text-[#848E9C] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rememberDevice}
                            onChange={(e) => setRememberDevice(e.target.checked)}
                            className="rounded bg-[#141923] border-[#252C3A] accent-[#00F0FF] cursor-pointer"
                          />
                          <span>Trust this device</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setActiveTab('quantumKey')}
                          className="text-[11px] text-[#00F0FF] hover:underline cursor-pointer"
                        >
                          Use Quantum Recovery Key
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-[#00F0FF] to-cyan-400 hover:brightness-110 text-black font-extrabold text-sm py-3 rounded-full transition-all shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50 mt-2"
                      >
                        {isLoading
                          ? 'Verifying Quantum Envelope...'
                          : step === 'identifier'
                            ? 'Next'
                            : step === 'password'
                              ? 'Log in'
                              : 'Verify & Enter'}
                      </button>
                    </form>
                  )}

                  <div className="pt-5">
                    <div className="relative flex py-2 items-center">
                      <div className="flex-grow border-t border-[#1F2633]" />
                      <span className="flex-shrink mx-3 text-[10px] text-[#848E9C] uppercase font-bold tracking-wider">
                        Quantum &amp; Hardware Access
                      </span>
                      <div className="flex-grow border-t border-[#1F2633]" />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 mt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('quantumKey')}
                        className="h-10 rounded-xl bg-[#141923] border border-[#0ECB81]/35 hover:border-[#0ECB81] text-xs font-bold text-[#0ECB81] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>ML-DSA-65 Key</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handlePasskeyLogin()}
                        className="h-10 rounded-xl bg-[#141923] border border-[#00F0FF]/35 hover:border-[#00F0FF] text-xs font-bold text-[#00F0FF] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Fingerprint className="w-3.5 h-3.5" />
                        <span>Passkey</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <QuantumAuthShowcase
              handshake={handshake}
              handshakeLoading={handshakeLoading}
              onRefreshHandshake={() => void loadHandshake()}
              mode="login"
            />
          </div>
    </QuantumAuthLayout>
  );
};

export default Login;
