import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { OenexaLogo } from '../components/common/OenexaLogo';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const Signup: React.FC = () => {
  useDocumentTitle('Create OENEXA Account · Institutional Exchange');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const [contact, setContact] = useState(searchParams.get('contact') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) {
      setError('Please enter your email or phone number.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('You must agree to the Terms of Service.');
      return;
    }

    login('auth_session_' + Date.now(), contact, contact.split('@')[0]);
    navigate('/portfolio');
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col justify-between font-sans selection:bg-[#00F0FF] selection:text-black">
      {/* Top Header */}
      <header className="p-6">
        <Link to="/" className="inline-flex items-center space-x-2.5">
          <OenexaLogo variant="icon" size={28} glow={true} />
          <span className="font-extrabold text-lg tracking-wider text-white">OENEXA</span>
        </Link>
      </header>

      {/* Main Signup Form Container */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#0D1015] border border-[#1F242D] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Sign up</h1>
            <p className="text-xs text-[#848E9C] mt-1">
              Create an institutional trading account with post-quantum security.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-[#F6465D]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#848E9C] font-semibold mb-1 uppercase tracking-wider">
                Email / Mobile
              </label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="name@domain.com / +1234567890"
                className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
              />
            </div>

            <div>
              <label className="block text-[#848E9C] font-semibold mb-1 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
              />
            </div>

            <div>
              <label className="block text-[#848E9C] font-semibold mb-1 uppercase tracking-wider">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C] focus:outline-none focus:border-[#00F0FF] transition-colors"
              />
            </div>

            <div className="flex items-center space-x-2 pt-1">
              <input
                type="checkbox"
                id="agree"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="rounded border-[#1F242D] bg-[#141820] text-[#00F0FF] focus:ring-0"
              />
              <label htmlFor="agree" className="text-[#848E9C] text-[11px] select-none cursor-pointer">
                I agree to the OENEXA User Agreement &amp; Privacy Policy
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-white text-black font-extrabold text-sm hover:bg-slate-200 transition-colors shadow-lg shadow-white/10 mt-2"
            >
              Create Account
            </button>
          </form>

          <div className="pt-4 border-t border-[#1F242D] text-center text-xs text-[#848E9C]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#00F0FF] font-semibold hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-xs text-[#848E9C]">
        © 2026 OENEXA Exchange. All rights reserved.
      </footer>
    </div>
  );
};

export default Signup;
