import React, { useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../hooks/useAuth';
import { OenexaLogo } from '../common/OenexaLogo';
import { SocialAuthButtons } from './SocialAuthButtons';
import { useLanguage } from '../../hooks/useLanguage';

export interface DashboardAuthCardProps {
  defaultTab?: 'login' | 'register';
  variant?: 'modal' | 'inline' | 'page';
  onSuccess?: () => void;
  onSwitchTab?: (tab: 'login' | 'register') => void;
}

export const DashboardAuthCard: React.FC<DashboardAuthCardProps> = ({
  defaultTab = 'login',
  variant = 'modal',
  onSuccess,
  onSwitchTab,
}) => {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [accountType, setAccountType] = useState<'individual' | 'entity'>('individual');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Entity specific fields
  const [entityName, setEntityName] = useState('');
  const [entityRegNo, setEntityRegNo] = useState('');
  const [entityCountry, setEntityCountry] = useState('United States');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  const switchTab = (newTab: 'login' | 'register') => {
    setTab(newTab);
    setError('');
    onSwitchTab?.(newTab);
  };

  // Password strength
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score <= 3) return { score: 2, label: 'Medium', color: 'bg-yellow-400' };
    return { score: 3, label: 'Strong', color: 'bg-green-500' };
  };

  const strength = getPasswordStrength(regPassword);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const trimmed = loginIdentifier.trim();
      const payload = {
        usernameOrEmail: trimmed,
        email: trimmed,
        username: trimmed,
        password: loginPassword,
      };

      const response = await api.post('/api/v1/auth/login', payload);
      const token = response.data.accessToken || response.data.token;
      const refreshToken = response.data.refreshToken;
      const returnedEmail = response.data.email || (trimmed.includes('@') ? trimmed : null);
      const returnedUser = response.data.username || (!trimmed.includes('@') ? trimmed : null);

      if (token) {
        login(token, returnedEmail, returnedUser, refreshToken);
        onSuccess?.();
      } else {
        setError('Login succeeded, but no token was returned.');
      }
    } catch (err: any) {
      const serverMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Invalid credentials. Please verify your email/username and password.';
      setError(serverMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (accountType === 'entity' && !entityName.trim()) {
      setError('Please provide your entity legal name.');
      return;
    }

    if (regPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreedToTerms) {
      setError('Please agree to the Terms of Service to continue.');
      return;
    }

    setIsLoading(true);

    try {
      const derivedUsername = regUsername.trim() || regEmail.split('@')[0].trim();
      const effectiveFullName = accountType === 'entity' 
        ? `${entityName.trim()} [Corporate]`
        : regFullName.trim() || undefined;

      const payload = {
        username: derivedUsername,
        email: regEmail.trim(),
        password: regPassword,
        fullName: effectiveFullName,
      };

      const response = await api.post('/api/v1/auth/register', payload);
      const token = response.data.accessToken || response.data.token;
      const refreshToken = response.data.refreshToken;
      const returnedEmail = response.data.email || payload.email;
      const returnedUser = response.data.username || payload.username;

      if (token) {
        login(token, returnedEmail, returnedUser, refreshToken);
        onSuccess?.();
      } else {
        setError('Registration succeeded, but no token was returned. Please log in.');
        setTab('login');
      }
    } catch (err: any) {
      const serverMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Registration failed. Please try again.';
      setError(serverMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const isInline = variant === 'inline';

  return (
    <div
      className={`w-full ${
        isInline
          ? 'bg-transparent p-1'
          : 'bg-bg-panel/95 border border-border/80 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-2xl'
      }`}
    >
      {/* Brand Header for Modal/Page view */}
      {!isInline && (
        <div className="flex flex-col items-center mb-5">
          <OenexaLogo variant="full" size="md" glow={true} />
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex items-center rounded-xl bg-bg-base/80 p-1 border border-border/60 mb-5">
        <button
          type="button"
          onClick={() => switchTab('login')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            tab === 'login'
              ? 'bg-brand-yellow text-slate-950 font-bold shadow-md'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          {t('auth.loginBtn')}
        </button>
        <button
          type="button"
          onClick={() => switchTab('register')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            tab === 'register'
              ? 'bg-brand-yellow text-slate-950 font-bold shadow-md'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          {t('auth.registerBtn')}
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-3 py-2 rounded-lg mb-4 text-xs flex items-start space-x-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Social Auth Buttons (Google, Apple, Telegram) */}
      <SocialAuthButtons onSuccess={onSuccess} />

      {/* Divider */}
      <div className="relative flex items-center justify-center my-4">
        <div className="border-t border-border w-full"></div>
        <span className="bg-bg-panel px-3 text-[11px] text-text-muted uppercase tracking-wider font-semibold">
          {tab === 'login' ? 'or sign in with email' : 'or register with credentials'}
        </span>
        <div className="border-t border-border w-full"></div>
      </div>

      {/* LOGIN FORM */}
      {tab === 'login' && (
        <form onSubmit={handleLogin} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-text-secondary mb-1">
              {t('auth.emailOrUser')}
            </label>
            <input
              type="text"
              placeholder="e.g. user@oenexa.com"
              value={loginIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-text-secondary">
                {t('auth.password')}
              </label>
              <span className="text-[11px] text-amber-600 dark:text-brand-yellow hover:underline cursor-pointer">
                {t('auth.forgotPassword')}
              </span>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold py-2.5 rounded-lg text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 mt-2 flex items-center justify-center space-x-2"
          >
            {isLoading ? <span>{t('auth.loggingIn')}</span> : <span>{t('auth.loginBtn')}</span>}
          </button>
        </form>
      )}

      {/* REGISTER FORM */}
      {tab === 'register' && (
        <form onSubmit={handleRegister} className="space-y-3">
          {/* Individual vs Entity Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-bg-base/70 rounded-lg border border-border/60">
            <button
              type="button"
              onClick={() => setAccountType('individual')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                accountType === 'individual'
                  ? 'bg-bg-panel text-amber-600 dark:text-brand-yellow font-bold shadow-sm border border-border/40'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              👤 {t('auth.individual')}
            </button>
            <button
              type="button"
              onClick={() => setAccountType('entity')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                accountType === 'entity'
                  ? 'bg-bg-panel text-amber-600 dark:text-brand-yellow font-bold shadow-sm border border-border/40'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              🏛️ {t('auth.entity')}
            </button>
          </div>

          {/* Entity Specific Notice & Fields */}
          {accountType === 'entity' && (
            <div className="space-y-2.5 bg-brand-yellow/5 border border-brand-yellow/20 rounded-xl p-3">
              <div className="text-[11px] text-amber-700 dark:text-brand-yellow font-semibold flex items-center space-x-1.5">
                <span>🛡️</span>
                <span>{t('auth.entityBenefit')}</span>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-text-secondary mb-1">
                  {t('auth.entityName')}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apex Sovereign Capital Ltd."
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  className="w-full bg-bg-base/80 border border-border rounded-lg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-text-secondary mb-1">
                    {t('auth.entityRegNo')}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 549300..."
                    value={entityRegNo}
                    onChange={(e) => setEntityRegNo(e.target.value)}
                    className="w-full bg-bg-base/80 border border-border rounded-lg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-text-secondary mb-1">
                    {t('auth.entityCountry')}
                  </label>
                  <select
                    value={entityCountry}
                    onChange={(e) => setEntityCountry(e.target.value)}
                    className="w-full bg-bg-base/80 border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-brand-yellow"
                  >
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Singapore">Singapore</option>
                    <option value="Switzerland">Switzerland</option>
                    <option value="United Arab Emirates">United Arab Emirates</option>
                    <option value="Germany">Germany</option>
                    <option value="Hong Kong">Hong Kong</option>
                    <option value="Other">Other Global Jurisdiction</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary mb-1">
              {t('auth.username')}
            </label>
            <input
              type="text"
              placeholder="e.g. crypto_trader"
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary mb-1">
              {accountType === 'entity' ? t('auth.entityContact') : t('auth.fullName')}
            </label>
            <input
              type="text"
              placeholder={accountType === 'entity' ? "Authorized Managing Partner" : "e.g. Alex Vance"}
              value={regFullName}
              onChange={(e) => setRegFullName(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary mb-1">
              {t('auth.email')}
            </label>
            <input
              type="email"
              placeholder="user@example.com"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary mb-1">
              {t('auth.password')} (min. 8)
            </label>
            <input
              type="password"
              placeholder="Create strong password"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              required
            />
            {regPassword && (
              <div className="mt-1.5 flex items-center space-x-2">
                <div className="flex-1 h-1 bg-bg-base rounded-full overflow-hidden flex">
                  <div
                    className={`h-full ${strength.color} transition-all duration-300`}
                    style={{ width: `${(strength.score / 3) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-text-secondary">{strength.label}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary mb-1">
              {t('auth.confirmPassword')}
            </label>
            <input
              type="password"
              placeholder="Re-type password"
              value={regConfirmPassword}
              onChange={(e) => setRegConfirmPassword(e.target.value)}
              className="w-full bg-bg-base/70 border border-border rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              required
            />
          </div>

          <div className="pt-1">
            <label className="flex items-start space-x-2 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 accent-brand-yellow"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
              />
              <span className="text-[11px] text-text-secondary leading-tight">
                {t('auth.termsAgreement')}
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !agreedToTerms}
            className="w-full bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold py-2.5 rounded-lg text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 mt-2 flex items-center justify-center space-x-2"
          >
            {isLoading ? <span>{t('auth.creatingAccount')}</span> : <span>{t('auth.registerBtn')}</span>}
          </button>
        </form>
      )}

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-border/40 text-center text-[11px] text-text-secondary">
        {tab === 'login' ? (
          <span>
            {t('auth.dontHaveAccount')}{' '}
            <button
              type="button"
              onClick={() => switchTab('register')}
              className="text-amber-600 dark:text-brand-yellow font-semibold hover:underline cursor-pointer ml-1"
            >
              {t('auth.registerNow')}
            </button>
          </span>
        ) : (
          <span>
            {t('auth.alreadyHaveAccount')}{' '}
            <button
              type="button"
              onClick={() => switchTab('login')}
              className="text-amber-600 dark:text-brand-yellow font-semibold hover:underline cursor-pointer ml-1"
            >
              {t('auth.loginBtn')}
            </button>
          </span>
        )}
      </div>
    </div>
  );
};

export default DashboardAuthCard;
