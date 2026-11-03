import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { StudioBackdrop } from '../components/cinematic/StudioBackdrop';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const Login: React.FC = () => {
  useDocumentTitle('Sign In');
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
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Studio Background & Floating Golden Embers */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.75} />

      {/* Brand Header */}
      <div className="mb-8 flex items-center space-x-2 relative z-10">
        <Link to="/" className="flex items-center space-x-2 group">
          <OenexaLogo variant="full" size="lg" glow={true} />
        </Link>
      </div>

      {/* Login Card */}
      <div className="bg-bg-panel/90 border border-border/80 backdrop-blur-xl rounded-2xl w-full max-w-md p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative z-10">
        <h2 className="text-2xl font-bold text-text-primary mb-2 font-['Montserrat',sans-serif]">Account Log In</h2>
        <p className="text-sm text-text-secondary mb-6">
          Access your digital asset trading portfolio and terminal.
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-md mb-6 text-sm flex items-start space-x-2">
            <span className="font-bold">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Email or Username</label>
            <input
              type="text"
              placeholder="e.g. user@oenexa.com or username"
              className="w-full bg-bg-base/80 border border-border rounded-lg px-4 py-3 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className="w-full bg-bg-base/80 border border-border rounded-lg px-4 py-3 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-between mt-2">
            <span className="text-brand-yellow hover:underline cursor-pointer text-sm">
              Forgot Password?
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-yellow text-bg-panel font-bold py-3 rounded-lg hover:bg-yellow-400 transition-colors mt-6 disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer disabled:cursor-not-allowed shadow-md"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-bg-panel"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                <span>Logging In...</span>
              </>
            ) : (
              <span>Log In</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-text-secondary">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-yellow hover:underline ml-1 font-semibold">
            Register Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
