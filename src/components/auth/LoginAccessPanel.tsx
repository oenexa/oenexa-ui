import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import {
  loginWithQuantumEnvelope,
  type PqHandshakeData,
  type QuantumAuthResult,
} from '../../services/quantumAuthService';
import { QuantumKeyLoginForm } from './QuantumKeyLoginForm';

type LoginMethod = 'password' | 'quantumKey' | 'subaccount';
type LoginStep = 'identifier' | 'password' | 'twoFactor';

interface LoginAccessPanelProps {
  handshake: PqHandshakeData | null;
  handshakeLoading: boolean;
  onAuthenticated: (data: QuantumAuthResult, fallbackId: string) => void;
}

const methods: Array<{ id: LoginMethod; label: string }> = [
  { id: 'password', label: 'Email / mobile' },
  { id: 'quantumKey', label: 'Quantum key' },
  { id: 'subaccount', label: 'Sub-account' },
];

export const LoginAccessPanel: React.FC<LoginAccessPanelProps> = ({
  handshake,
  handshakeLoading,
  onAuthenticated,
}) => {
  const [method, setMethod] = useState<LoginMethod>('password');
  const [step, setStep] = useState<LoginStep>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const selectMethod = (nextMethod: LoginMethod) => {
    setMethod(nextMethod);
    setStep('identifier');
    setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const trimmedIdentifier = identifier.trim();
    if (step === 'identifier') {
      if (!trimmedIdentifier) {
        setError('Enter your email, mobile number, or username to continue.');
        return;
      }
      setStep('password');
      return;
    }
    if (step === 'password' && !password) {
      setError('Enter your password to continue.');
      return;
    }
    if (step === 'twoFactor' && !/^\d{6}$/.test(totpCode)) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        usernameOrEmail: trimmedIdentifier,
        password,
        totpCode: step === 'twoFactor' ? totpCode : undefined,
        rememberDevice,
      };
      const response = handshake && import.meta.env?.MODE !== 'test'
        ? await loginWithQuantumEnvelope(payload)
        : (await api.post<QuantumAuthResult>('/api/v1/auth/login', payload)).data;

      if (response.status === '2FA_REQUIRED') {
        setStep('twoFactor');
        setTotpCode('');
        return;
      }
      onAuthenticated(response, trimmedIdentifier);
    } catch (requestError: unknown) {
      const errorResponse = requestError as {
        response?: { data?: { error?: string; message?: string } };
        message?: string;
      };
      setError(
        errorResponse.response?.data?.error ||
        errorResponse.response?.data?.message ||
        errorResponse.message ||
        'We could not sign you in. Check your details and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="lg:col-span-6 rounded-[1.75rem] border border-white/10 bg-[#0D1117]/95 p-5 shadow-2xl shadow-black/30 sm:p-8">
      <div className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span aria-live="polite">
            {handshake ? 'Post-quantum sign-in ready' : handshakeLoading ? 'Checking sign-in protection' : 'Secure sign-in'}
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Sign in to manage your OENEXA account and assets.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-black/25 p-1" role="group" aria-label="Choose a sign-in method">
        {methods.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={method === item.id}
            onClick={() => selectMethod(item.id)}
            className={`min-h-10 rounded-lg px-2 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:text-sm ${
              method === item.id
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {method === 'quantumKey' ? (
        <QuantumKeyLoginForm
          initialIdentifier={identifier}
          onAuthenticated={(result) => onAuthenticated(result, result.email || identifier)}
          onError={setError}
        />
      ) : (
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5" aria-busy={isLoading}>
          {step === 'identifier' && (
            <div>
              <label htmlFor="login-identifier" className="mb-2 block text-sm font-medium text-slate-200">
                {method === 'subaccount' ? 'Sub-account identifier' : 'Email, mobile, or username'}
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                placeholder={method === 'subaccount' ? 'sub_usr_99812' : 'you@example.com'}
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#090C11] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
              />
            </div>
          )}

          {step === 'password' && (
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="login-password" className="text-sm font-medium text-slate-200">Password</label>
                <button
                  type="button"
                  onClick={() => { setStep('identifier'); setError(''); }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Change account
                </button>
              </div>
              <p className="mb-2 truncate text-xs text-slate-500">Signing in as {identifier.trim()}</p>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  autoFocus
                  aria-describedby="login-password-help"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#090C11] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-slate-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              <p id="login-password-help" className="mt-2 text-xs text-slate-500">
                {handshake
                  ? 'A post-quantum handshake is available for this sign-in.'
                  : 'Use your account password. A quantum key is available as another sign-in method.'}
              </p>
            </div>
          )}

          {step === 'twoFactor' && (
            <div>
              <label htmlFor="login-totp" className="mb-2 block text-sm font-medium text-slate-200">
                Authenticator code
              </label>
              <p className="mb-2 text-xs text-slate-500">Enter the 6-digit code from your authenticator app.</p>
              <input
                id="login-totp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                placeholder="000000"
                value={totpCode}
                onChange={(event) => setTotpCode(event.target.value.replace(/\D/g, ''))}
                required
                className="w-full rounded-xl border border-white/10 bg-[#090C11] px-4 py-3.5 text-center font-mono text-lg tracking-[0.4em] text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"
              />
            </div>
          )}

          {step !== 'twoFactor' && (
            <label className="flex items-center gap-3 text-sm text-slate-400">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(event) => setRememberDevice(event.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-[#090C11] accent-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              />
              Remember this device
            </label>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-60"
          >
            {isLoading ? 'Signing in…' : step === 'identifier' ? 'Continue' : step === 'password' ? 'Sign in' : 'Verify and sign in'}
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-slate-400">
        New to OENEXA?{' '}
        <Link to="/signup" className="font-semibold text-cyan-300 underline-offset-4 hover:text-cyan-200 hover:underline">
          Create an account
        </Link>
      </div>
      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Never share your password or authenticator code.</span>
      </div>
    </section>
  );
};

export default LoginAccessPanel;
