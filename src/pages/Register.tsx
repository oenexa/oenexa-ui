import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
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

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreedToTerms) {
      setError('You must agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setIsLoading(true);

    try {
      const derivedUsername = username.trim() || email.split('@')[0].trim();
      const payload = {
        username: derivedUsername,
        email: email.trim(),
        password,
        fullName: fullName.trim() || derivedUsername,
      };

      const response = await api.post('/api/v1/auth/register', payload);
      const token = response.data.accessToken || response.data.token;
      const refreshToken = response.data.refreshToken;

      if (token) {
        login(token, email, derivedUsername, refreshToken);
      } else {
        setError('Registration succeeded, but no session token was received. Please log in.');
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
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-4">
      {/* Brand Header */}
      <div className="mb-8 flex items-center space-x-2">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-brand-yellow rounded-sm flex items-center justify-center font-bold text-bg-panel text-xl pb-0.5">
            ⬡
          </div>
          <span className="text-3xl font-bold tracking-wider text-brand-yellow">OENEXA</span>
        </Link>
      </div>

      {/* Registration Card */}
      <div className="bg-bg-panel border border-border rounded-xl w-full max-w-md p-8 shadow-2xl">
        <h2 className="text-2xl font-bold text-text-primary mb-2">Create OENEXA Account</h2>
        <p className="text-sm text-text-secondary mb-6">
          Trade cryptocurrency with banking-grade security and sub-millisecond execution.
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-md mb-6 text-sm flex items-start space-x-2">
            <span className="font-bold">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleRegister}>
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Username <span className="text-text-secondary text-xs">(3-32 alphanumeric characters)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. satoshi"
              className="w-full bg-bg-base border border-border rounded-md px-4 py-2.5 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={32}
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              className="w-full bg-bg-base border border-border rounded-md px-4 py-2.5 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Full Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Satoshi Nakamoto"
              className="w-full bg-bg-base border border-border rounded-md px-4 py-2.5 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Password</label>
            <input
              type="password"
              placeholder="At least 8 characters"
              className="w-full bg-bg-base border border-border rounded-md px-4 py-2.5 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
            {password && (
              <div className="mt-1.5 flex items-center space-x-2">
                <div className="flex-1 h-1.5 bg-bg-base rounded-full overflow-hidden flex space-x-1">
                  <div
                    className={`h-full flex-1 rounded-full ${
                      strength.score >= 1 ? strength.color : 'bg-transparent'
                    }`}
                  />
                  <div
                    className={`h-full flex-1 rounded-full ${
                      strength.score >= 2 ? strength.color : 'bg-transparent'
                    }`}
                  />
                  <div
                    className={`h-full flex-1 rounded-full ${
                      strength.score >= 3 ? strength.color : 'bg-transparent'
                    }`}
                  />
                </div>
                <span className="text-xs text-text-secondary">{strength.label}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Confirm Password</label>
            <input
              type="password"
              placeholder="Repeat your password"
              className="w-full bg-bg-base border border-border rounded-md px-4 py-2.5 text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-brand-yellow transition-colors"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <div className="flex items-start space-x-2 pt-2">
            <input
              type="checkbox"
              id="terms"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1 accent-brand-yellow"
              required
            />
            <label htmlFor="terms" className="text-xs text-text-secondary leading-tight cursor-pointer">
              I agree to the <span className="text-brand-yellow hover:underline">Terms of Service</span> and acknowledge the <span className="text-brand-yellow hover:underline">Privacy Policy</span>.
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !agreedToTerms}
            className="w-full bg-brand-yellow text-bg-panel font-bold py-3 rounded-md hover:bg-yellow-400 transition-colors mt-6 disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer disabled:cursor-not-allowed"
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
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-yellow hover:underline ml-1 font-medium">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
