import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Upload } from 'lucide-react';
import {
  loadEncryptedVaultLocally,
  loginWithQuantumKeyFile,
  type QuantumAuthResult,
} from '../../services/quantumAuthService';
import type { EncryptedQuantumVault } from '../../services/quantumCryptoClient';
import { shortenHex } from '../../services/paymentFormatters';

interface QuantumKeyLoginFormProps {
  initialIdentifier?: string;
  onAuthenticated: (res: QuantumAuthResult) => void;
  onError: (msg: string) => void;
}

export const QuantumKeyLoginForm: React.FC<QuantumKeyLoginFormProps> = ({
  initialIdentifier = '',
  onAuthenticated,
  onError,
}) => {
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [vault, setVault] = useState<EncryptedQuantumVault | null>(() => loadEncryptedVaultLocally());
  const [vaultFileName, setVaultFileName] = useState<string | null>(
    vault ? 'Saved Device Quantum Vault' : null
  );
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    onError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as EncryptedQuantumVault;
      if (parsed?.v !== 1 || !parsed.encryptedSecretKeyB64 || !parsed.publicKeyB64) {
        throw new Error('Selected file is not a valid OENEXA encrypted Quantum Key (.json).');
      }
      setVault(parsed);
      setVaultFileName(file.name);
      if (!identifier.trim() && parsed.fingerprint) {
        setIdentifier(parsed.fingerprint);
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to parse Quantum Key file.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    if (!vault) {
      onError('Upload your .oenexa-pq-key.json file or sign up to create a Quantum Identity Key first.');
      return;
    }
    if (!passphrase) {
      onError('Enter the passphrase to unlock your encrypted ML-DSA-65 private key locally.');
      return;
    }
    setBusy(true);
    try {
      const session = await loginWithQuantumKeyFile({
        identifier: identifier.trim() || vault.fingerprint,
        vault,
        passphrase,
      });
      onAuthenticated(session);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        (err?.name === 'OperationError'
          ? 'Incorrect vault passphrase — could not decrypt your ML-DSA-65 private key.'
          : err?.message) ||
        'Quantum key login failed.';
      onError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#090C11] border border-[#1F2633] space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <KeyRound className="w-3.5 h-3.5 text-[#0ECB81]" />
            ML-DSA-65 Identity Key
          </span>
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#252C3A] bg-[#141923] px-2.5 py-1 text-[11px] font-semibold text-[#00F0FF] hover:border-[#00F0FF]/50 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cyan-300">
            <Upload className="w-3 h-3" />
            <span>Import .json Key</span>
            <input
              aria-label="Import encrypted key JSON file"
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleFileSelected(e)}
              className="sr-only"
            />
          </label>
        </div>

        {vault ? (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono space-y-0.5">
            <div className="text-[#0ECB81] font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{vaultFileName}</span>
            </div>
            <div className="text-slate-300">
              Fingerprint: {shortenHex(vault.fingerprint, 14, 10)}
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-[#848E9C] leading-relaxed">
            No encrypted Quantum Key cached in this tab. Import your <code className="text-slate-300">.oenexa-pq-key.json</code> backup file to sign in passwordlessly.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="pq-key-identifier" className="block text-xs font-medium text-[#9AA4B2] mb-1.5">
          Email, Username, or Key Fingerprint
        </label>
        <input
          id="pq-key-identifier"
          type="text"
          placeholder="trader@oenexa.com or 0x..."
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-4 py-3 text-sm font-mono text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
        />
      </div>

      <div>
        <label htmlFor="pq-vault-passphrase" className="block text-xs font-medium text-[#9AA4B2] mb-1.5">
          Local Vault Unlock Passphrase
        </label>
        <input
          id="pq-vault-passphrase"
          type="password"
          placeholder="Decrypts your private key strictly in-browser"
          value={passphrase}
          onChange={(e) => setPassphrase(e.target.value)}
          required
          className="w-full bg-[#090C11] border border-[#1F2633] rounded-xl px-4 py-3 text-sm text-white placeholder-[#848E9C]/60 focus:outline-none focus:border-[#00F0FF]"
        />
      </div>

      <button
        type="submit"
        disabled={busy || !vault}
        className="w-full py-3 rounded-full bg-gradient-to-r from-[#0ECB81] to-emerald-400 text-black font-extrabold text-sm hover:brightness-110 disabled:opacity-45 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
      >
        {busy ? 'Signing ML-DSA-65 Challenge...' : 'Sign In with Quantum Key'}
      </button>
    </form>
  );
};
