import React from 'react';
import { KeyRound, LockKeyhole, RefreshCw, ShieldCheck } from 'lucide-react';
import type { PqHandshakeData } from '../../services/quantumAuthService';

interface QuantumAuthShowcaseProps {
  handshake: PqHandshakeData | null;
  handshakeLoading: boolean;
  onRefreshHandshake: () => void;
  mode: 'login' | 'signup';
}

export const QuantumAuthShowcase: React.FC<QuantumAuthShowcaseProps> = ({
  handshake,
  handshakeLoading,
  onRefreshHandshake,
  mode,
}) => {
  const isLogin = mode === 'login';

  return (
    <aside className="flex h-full flex-col justify-between gap-8 rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-[#101925] via-[#0B1018] to-[#080B10] p-6 shadow-2xl sm:p-8">
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[11px] font-semibold text-cyan-200">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Account security</span>
        </div>

        <h2 className="max-w-lg text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
          {isLogin ? 'A clear way back into your account.' : 'Start with an account you can secure.'}
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
          {isLogin
            ? 'Use your password or encrypted quantum identity key. If your account requires another factor, we’ll ask for it during sign-in.'
            : handshake
              ? 'Choose an individual or institutional account, set a strong password, and choose whether to download an encrypted key backup.'
              : 'Choose an individual or institutional account and set a strong password. Quantum key options appear when the server handshake is available.'}
        </p>

        <section aria-labelledby="handshake-heading" className="mt-7 rounded-2xl border border-white/10 bg-[#080C12]/80 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${handshake ? 'bg-emerald-300/10 text-emerald-300' : 'bg-white/5 text-slate-400'}`}>
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 id="handshake-heading" className="text-sm font-semibold text-white">Sign-in connection</h3>
                <p className="mt-0.5 text-xs text-slate-400" aria-live="polite">
                  {handshake
                    ? 'Post-quantum handshake available'
                    : handshakeLoading
                      ? 'Checking available protection…'
                      : 'Standard sign-in available'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRefreshHandshake}
              disabled={handshakeLoading}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-300 transition hover:border-cyan-200/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${handshakeLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
          {handshake && (
            <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-white/[0.03] p-3">
                <dt className="text-slate-500">Key exchange</dt>
                <dd className="mt-1 break-all font-mono font-semibold text-cyan-200">{handshake.kemAlgorithm}</dd>
              </div>
              <div className="rounded-xl bg-white/[0.03] p-3">
                <dt className="text-slate-500">Signature algorithm</dt>
                <dd className="mt-1 break-all font-mono font-semibold text-emerald-200">{handshake.sigAlgorithm}</dd>
              </div>
              <div className="rounded-xl bg-white/[0.03] p-3 sm:col-span-2">
                <dt className="text-slate-500">Handshake key ID</dt>
                <dd className="mt-1 break-all font-mono text-slate-200">{handshake.keyId}</dd>
              </div>
            </dl>
          )}
        </section>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-cyan-200" aria-hidden="true" />
            {isLogin ? 'Sign-in options' : 'Account setup'}
          </div>
          <p className="text-xs leading-5 text-slate-400">
            {isLogin ? 'Password, an encrypted key file, and an account-specific authenticator step.' : 'Email, account type, password, and optional key backup.'}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
            <KeyRound className="h-4 w-4 text-emerald-200" aria-hidden="true" />
            {isLogin ? 'Keep your key private' : handshake ? 'Recovery is your choice' : 'Account details'}
          </div>
          <p className="text-xs leading-5 text-slate-400">
            {isLogin
              ? 'Only select a key file you created and stored securely.'
              : handshake
                ? 'Store any downloaded recovery file somewhere private and protected.'
                : 'Use an email address you can access to manage your account.'}
          </p>
        </div>
      </div>
    </aside>
  );
};
