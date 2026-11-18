import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { StudioBackdrop } from '../components/cinematic/StudioBackdrop';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { AuthMarketSidebar } from '../components/auth/AuthMarketSidebar';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useLanguage } from '../hooks/useLanguage';
import { SecurityGuaranteeBadge } from '../components/auth/SecurityGuaranteeBadge';

const Register: React.FC = () => {
  useDocumentTitle('Create Account');
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<'individual' | 'entity'>('individual');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Entity specific state
  const [entityName, setEntityName] = useState('');
  const [entityRegNo, setEntityRegNo] = useState('');
  const [entityCountry, setEntityCountry] = useState('United States');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  // Password strength calculation
  const getPasswordStrength = (pass: string): { score: number; label: string; color: string } => {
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

  const strength = getPasswordStrength(password);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (accountType === 'entity' && !entityName.trim()) {
      setError('Please provide your entity legal name.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreedToTerms) {
      setError('Please agree to the Terms of Service to continue.');
      return;
    }

    setIsLoading(true);

    try {
      const derivedUsername = username.trim() || email.split('@')[0].trim();
      const effectiveFullName = accountType === 'entity'
        ? `${entityName.trim()} [Corporate]`
        : fullName.trim() || undefined;

      const payload = {
        username: derivedUsername,
        email: email.trim(),
        password,
        fullName: effectiveFullName,
      };

      const response = await api.post('/api/v1/auth/register', payload);
      const token = response.data.accessToken || response.data.token;
      const refreshToken = response.data.refreshToken;
      const returnedEmail = response.data.email || payload.email;
      const returnedUser = response.data.username || payload.username;

      if (token) {
        login(token, returnedEmail, returnedUser, refreshToken);
        navigate('/trade');
      } else {
        setError('Registration succeeded, but no session token was received. Please log in.');
        navigate('/login');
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

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col relative overflow-x-hidden">
      {/* Studio Background & Volumetric Glow */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.65} />

      {/* Top Header */}
      <header className="h-16 px-6 flex items-center justify-between border-b border-border/50 backdrop-blur-md bg-bg-base/60 relative z-20 shrink-0">
        <Link to="/" className="flex items-center space-x-2 group">
          <OenexaLogo variant="full" size="sm" />
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            to="/markets"
            className="hidden sm:inline-block text-xs font-semibold text-text-secondary hover:text-brand-yellow transition-colors"
          >
            {t('nav.markets')}
          </Link>
          <Link
            to="/trade"
            className="hidden sm:inline-block text-xs font-semibold text-text-secondary hover:text-brand-yellow transition-colors"
          >
            {t('nav.trade')}
          </Link>

          <LanguageSelector compact={false} />
          <ThemeToggle />
        </div>
      </header>

      {/* Main Dual-Column Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10 relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Live Market List & Security Guarantee (Visible on Large Screens & Tablets) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col space-y-4">
            <AuthMarketSidebar />
            <SecurityGuaranteeBadge />
          </div>

          {/* Right Column: Register Card */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="bg-bg-panel/95 border border-border/80 backdrop-blur-2xl rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative">
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-text-primary font-['Montserrat',sans-serif]">
                  {t('auth.registerTitle')}
                </h2>
                <p className="text-xs text-text-secondary mt-1">
                  {t('auth.registerSubtitle')}
                </p>
              </div>

              {/* Individual vs Corporate Entity Account Type Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-bg-base/70 rounded-xl border border-border/60 mb-4">
                <button
                  type="button"
                  onClick={() => setAccountType('individual')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    accountType === 'individual'
                      ? 'bg-bg-panel text-brand-yellow shadow-md border border-border/40'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  👤 {t('auth.individual')}
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('entity')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    accountType === 'entity'
                      ? 'bg-bg-panel text-brand-yellow shadow-md border border-border/40'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  🏛️ {t('auth.entity')}
                </button>
              </div>

              {/* Social Logins */}
              <SocialAuthButtons onSuccess={() => navigate('/trade')} />

              {/* Error Banner */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl my-4 text-xs flex items-start space-x-2">
                  <span className="font-bold">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Registration Form */}
              <form className="space-y-3.5 mt-4" onSubmit={handleRegister}>
                {/* Entity Exclusive Fields */}
                {accountType === 'entity' && (
                  <div className="space-y-2.5 bg-brand-yellow/5 border border-brand-yellow/20 rounded-2xl p-3.5">
                    <div className="text-[11px] text-brand-yellow font-semibold flex items-center space-x-1.5">
                      <span>🛡️</span>
                      <span>{t('auth.entityBenefit')}</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-text-secondary mb-1">
                        {t('auth.entityName')}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Apex Global Capital Partners Inc."
                        value={entityName}
                        onChange={(e) => setEntityName(e.target.value)}
                        className="w-full bg-bg-base/80 border border-border rounded-xl px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow"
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
                          className="w-full bg-bg-base/80 border border-border rounded-xl px-3 py-1.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-text-secondary mb-1">
                          {t('auth.entityCountry')}
                        </label>
                        <select
                          value={entityCountry}
                          onChange={(e) => setEntityCountry(e.target.value)}
                          className="w-full bg-bg-base/80 border border-border rounded-xl px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-brand-yellow"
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
                  <label className="block text-xs font-semibold text-text-secondary mb-1">
                    {t('auth.username')}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. alpha_trader"
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">
                    {accountType === 'entity' ? t('auth.entityContact') : t('auth.fullName')}
                  </label>
                  <input
                    type="text"
                    placeholder={accountType === 'entity' ? "Managing Partner / Signatory" : "e.g. Alex Vance"}
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">
                    {t('auth.email')}
                  </label>
                  <input
                    type="email"
                    placeholder="user@example.com"
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">
                    {t('auth.password')}
                  </label>
                  <input
                    type="password"
                    placeholder="min. 8 characters"
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  {password && (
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
                  <label className="block text-xs font-semibold text-text-secondary mb-1">
                    {t('auth.confirmPassword')}
                  </label>
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="pt-1">
                  <label className="flex items-start space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 accent-brand-yellow cursor-pointer"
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
                  className="w-full bg-brand-yellow text-slate-950 font-bold py-3 rounded-xl hover:bg-yellow-400 transition-all text-xs mt-3 disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer disabled:cursor-not-allowed shadow-md"
                >
                  {isLoading ? (
                    <span>{t('auth.creatingAccount')}</span>
                  ) : (
                    <span>{t('auth.registerBtn')}</span>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center text-xs text-text-secondary">
                {t('auth.alreadyHaveAccount')}{' '}
                <Link to="/login" className="text-amber-600 dark:text-brand-yellow hover:underline ml-1 font-bold">
                  {t('auth.loginBtn')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Live Market Strip & Security Badge */}
      <div className="lg:hidden p-4 relative z-10 max-w-md mx-auto w-full space-y-4">
        <AuthMarketSidebar />
        <SecurityGuaranteeBadge />
      </div>
    </div>
  );
};

export default Register;
