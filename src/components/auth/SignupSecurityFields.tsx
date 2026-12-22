import React from 'react';
import { Check, CheckCircle2, Download, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-react';
import type { QuantumIdentityKeypair } from '../../services/quantumCryptoClient';
import { shortenHex } from '../../services/paymentFormatters';

function getPasswordStrength(pass: string) {
  if (!pass) return { score: 0, label: 'Empty', color: 'bg-zinc-700', text: 'text-zinc-500' };
  let score = 0;
  if (pass.length >= 8) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[a-z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;

  if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-[#F6465D]', text: 'text-[#F6465D]' };
  if (score <= 4) return { score: 2, label: 'Good', color: 'bg-amber-400', text: 'text-amber-400' };
  return { score: 3, label: 'Institutional Strong', color: 'bg-[#0ECB81]', text: 'text-[#0ECB81]' };
}

interface SignupSecurityFieldsProps {
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  pqIdentity: QuantumIdentityKeypair | null;
  keygenLoading: boolean;
  showQuantumIdentity: boolean;
  downloadKeyBackup: boolean;
  onPasswordChange: (v: string) => void;
  onConfirmPasswordChange: (v: string) => void;
  onToggleShowPassword: () => void;
  onRegenerateIdentity: () => void;
  onToggleDownloadBackup: (v: boolean) => void;
}

export const SignupSecurityFields: React.FC<SignupSecurityFieldsProps> = ({
  password,
  confirmPassword,
  showPassword,
  pqIdentity,
  keygenLoading,
  showQuantumIdentity,
  downloadKeyBackup,
  onPasswordChange,
  onConfirmPasswordChange,
  onToggleShowPassword,
  onRegenerateIdentity,
  onToggleDownloadBackup,
}) => {
  const strength = getPasswordStrength(password);
  const passwordsMatch = Boolean(confirmPassword) && password === confirmPassword;

  return (
    <>
      <div>
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="signup-password" className="text-[#9AA4B2] font-semibold uppercase tracking-wider text-[11px]">
            Account password *
          </label>
          <span role="status" aria-live="polite" className={`text-[10px] font-bold ${strength.text}`}>{strength.label}</span>
        </div>
        <div className="relative">
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            minLength={8}
            aria-describedby="signup-password-guidance"
            placeholder="At least 8 characters"
            className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF] pr-10"
          />
          <button
            type="button"
            onClick={onToggleShowPassword}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#848E9C] hover:text-white cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5 mt-2" aria-hidden="true">
          <div className={`h-1 rounded-full ${strength.score >= 1 ? strength.color : 'bg-zinc-800'}`} />
          <div className={`h-1 rounded-full ${strength.score >= 2 ? strength.color : 'bg-zinc-800'}`} />
          <div className={`h-1 rounded-full ${strength.score >= 3 ? strength.color : 'bg-zinc-800'}`} />
        </div>
        <div id="signup-password-guidance" className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[10px] text-[#848E9C]">
          {[
            { ok: password.length >= 8, label: '8+ chars' },
            { ok: /[A-Z]/.test(password), label: 'Uppercase' },
            { ok: /[0-9]/.test(password), label: 'Number' },
            { ok: /[^A-Za-z0-9]/.test(password), label: 'Symbol' },
          ].map((rule) => (
            <span key={rule.label} className={`inline-flex items-center gap-0.5 ${rule.ok ? 'text-[#0ECB81]' : ''}`}>
              <Check className="w-3 h-3" />
              {rule.label}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="signup-confirm-password" className="block text-[#9AA4B2] font-semibold uppercase tracking-wider text-[11px]">
            Confirm Password *
          </label>
          {passwordsMatch && (
            <span className="inline-flex items-center gap-1 text-[10px] text-[#0ECB81] font-bold">
              <CheckCircle2 className="w-3 h-3" /> Match
            </span>
          )}
        </div>
        <input
          id="signup-confirm-password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={8}
          aria-invalid={Boolean(confirmPassword) && !passwordsMatch}
          aria-describedby={confirmPassword && !passwordsMatch ? 'signup-password-mismatch' : undefined}
          value={confirmPassword}
          onChange={(e) => onConfirmPasswordChange(e.target.value)}
          placeholder="Re-enter your password"
          className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
        />
        {confirmPassword && !passwordsMatch && (
          <p id="signup-password-mismatch" className="mt-1 text-[11px] text-rose-300">Passwords do not match yet.</p>
        )}
      </div>

      {showQuantumIdentity && (
      <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <KeyRound className="w-3.5 h-3.5 text-[#0ECB81]" />
            Personal ML-DSA-65 Identity Key
          </span>
          <button
            type="button"
            onClick={onRegenerateIdentity}
            disabled={keygenLoading}
            className="inline-flex items-center gap-1 text-[11px] text-[#00F0FF] hover:underline cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${keygenLoading ? 'animate-spin' : ''}`} />
            <span>Regenerate</span>
          </button>
        </div>
        <div className="text-[11px] font-mono text-slate-300">
          {pqIdentity ? (
            <>
              Key ID: <span className="text-[#0ECB81]">{shortenHex(pqIdentity.fingerprint, 14, 10)}</span>
            </>
          ) : (
            <span className="text-[#848E9C]">Generated locally in your browser on signup (FIPS 204)</span>
          )}
        </div>
        <label className="flex items-center gap-2 text-[11px] text-[#9AA4B2] cursor-pointer">
          <input
            type="checkbox"
            checked={downloadKeyBackup}
            onChange={(e) => onToggleDownloadBackup(e.target.checked)}
            className="accent-[#00F0FF] cursor-pointer"
          />
          <Download className="w-3 h-3 text-[#00F0FF]" />
          <span>Download an encrypted key backup after signup</span>
        </label>
      </div>
      )}
    </>
  );
};
