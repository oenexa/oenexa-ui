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

const Login: React.FC = () => {
  useDocumentTitle('Sign In');
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const trimmedIdentifier = identifier.trim();
      const payload = {
        usernameOrEmail: trimmedIdentifier,
        email: trimmedIdentifier,
        username: trimmedIdentifier,
        password,
      };

      const response = await api.post('/api/v1/auth/login', payload);
      const token = response.data.accessToken || response.data.token;
      const refreshToken = response.data.refreshToken;
      const returnedEmail = response.data.email || (trimmedIdentifier.includes('@') ? trimmedIdentifier : null);
      const returnedUser = response.data.username || (!trimmedIdentifier.includes('@') ? trimmedIdentifier : null);

      if (token) {
        login(token, returnedEmail, returnedUser, refreshToken);
        navigate('/trade');
      } else {
        setError('Login succeeded, but no token was received. Please try again.');
      }
    } catch (err: any) {
      const serverMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to log in. Please check your credentials.';
      setError(serverMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col relative overflow-x-hidden">
      {/* Studio Background & Floating Light Beams */}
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

          {/* Right Column: Authentication Card */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="bg-bg-panel/95 border border-border/80 backdrop-blur-2xl rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-text-primary font-['Montserrat',sans-serif]">
                  {t('auth.loginTitle')}
                </h2>
                <p className="text-xs text-text-secondary mt-1">
                  {t('auth.loginSubtitle')}
                </p>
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

              {/* Email/Password Form */}
              <form className="space-y-4 mt-4" onSubmit={handleLogin}>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">
                    {t('auth.emailOrUser')}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. user@oenexa.com"
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-text-secondary">
                      {t('auth.password')}
                    </label>
                    <span className="text-xs text-amber-600 dark:text-brand-yellow hover:underline cursor-pointer">
                      {t('auth.forgotPassword')}
                    </span>
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-bg-base/70 border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-brand-yellow text-slate-950 font-bold py-3 rounded-xl hover:bg-yellow-400 transition-all text-xs mt-3 disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer disabled:cursor-not-allowed shadow-md"
                >
                  {isLoading ? (
                    <span>{t('auth.loggingIn')}</span>
                  ) : (
                    <span>{t('auth.loginBtn')}</span>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center text-xs text-text-secondary">
                {t('auth.dontHaveAccount')}{' '}
                <Link to="/register" className="text-brand-yellow hover:underline ml-1 font-bold">
                  {t('auth.registerNow')}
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

export default Login;
