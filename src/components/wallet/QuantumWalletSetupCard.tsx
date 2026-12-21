import React, { useState } from 'react';
import { Eye, FileJson, KeyRound, PlusCircle, RotateCcw, Sparkles } from 'lucide-react';
import {
  createQuantumWallet,
  importKeystoreWallet,
  isValidOnxcAddress,
  normalizeOnxcAddress,
  recoverQuantumWallet,
  type CreateQuantumWalletResult,
  type QuantumWalletEngineMode,
  type StoredQuantumWallet,
} from '../../services/quantumWalletEngine';
import { FriendlyErrorBanner } from '../payments/PaymentUiPrimitives';
import { QuantumBackupKitPanel } from './QuantumBackupKitPanel';

type SetupTab = 'create' | 'recover' | 'import' | 'watch';

interface QuantumWalletSetupCardProps {
  engineMode: QuantumWalletEngineMode;
  onWalletReady: (wallet: StoredQuantumWallet) => void;
}

export const QuantumWalletSetupCard: React.FC<QuantumWalletSetupCardProps> = ({
  engineMode,
  onWalletReady,
}) => {
  const [tab, setTab] = useState<SetupTab>('create');
  const [label, setLabel] = useState('Main Quantum Vault');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [backupPhrase, setBackupPhrase] = useState('');
  const [keystoreText, setKeystoreText] = useState('');
  const [watchAddress, setWatchAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<CreateQuantumWalletResult | null>(null);

  const resetMessages = () => setError(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (password.length < 8) {
      setError('Vault password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Vault passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const result = await createQuantumWallet({ password, passphrase, label });
      setCreatedResult(result);
      setPassword('');
      setConfirmPassword('');
      setPassphrase('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate quantum wallet');
    } finally {
      setBusy(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (password.length < 8) {
      setError('New vault password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      const wallet = await recoverQuantumWallet({
        backupPhrase,
        passphrase,
        newPassword: password,
        label: label || 'Recovered Vault',
      });
      setPassword('');
      setPassphrase('');
      setBackupPhrase('');
      onWalletReady(wallet);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to recover wallet from phrase');
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      const wallet = await importKeystoreWallet({
        keystoreJson: keystoreText,
        password: password || undefined,
        label: label || 'Imported Vault',
      });
      setPassword('');
      setKeystoreText('');
      onWalletReady(wallet);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import keystore JSON');
    } finally {
      setBusy(false);
    }
  };

  const handleKeystoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setKeystoreText(await file.text());
      setError(null);
    } catch {
      setError('Could not read keystore file.');
    }
  };

  const handleWatchOnly = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const norm = normalizeOnxcAddress(watchAddress);
    if (!isValidOnxcAddress(norm)) {
      setError('Enter a valid 0x-prefixed 32-byte (64 hex) or 20-byte (40 hex) ONXC address.');
      return;
    }
    onWalletReady({
      address: norm,
      label: label.trim() || 'Watch-Only Vault',
      mode: 'WATCH_ONLY',
      engine: engineMode,
      createdAt: new Date().toISOString(),
    });
    setWatchAddress('');
  };

  if (createdResult) {
    return (
      <QuantumBackupKitPanel
        createdResult={createdResult}
        onConfirmOpen={() => {
          const w = createdResult.wallet;
          setCreatedResult(null);
          onWalletReady(w);
        }}
      />
    );
  }

  return (
    <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 space-y-5 shadow-xl shadow-black/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-white tracking-tight">Provision Quantum Vault</h2>
          <p className="text-xs text-[#848E9C] mt-0.5">
            Self-custody NIST FIPS 204 ML-DSA-65 wallet — immune to Shor&apos;s algorithm.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/35 text-[#00F0FF] text-[10px] font-mono font-bold">
          <Sparkles className="w-3 h-3" />
          {engineMode === 'WASM_NATIVE' ? 'Native Go WASM' : 'Browser ML-DSA-65'}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#090C11] border border-[#1F2633]">
        {(
          [
            ['create', 'Create New', PlusCircle],
            ['recover', 'Recover', RotateCcw],
            ['import', 'Import JSON', FileJson],
            ['watch', 'Watch-Only', Eye],
          ] as const
        ).map(([id, text, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setTab(id); resetMessages(); }}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
              tab === id ? 'bg-[#141A24] text-[#00F0FF] border border-[#00F0FF]/35' : 'text-[#848E9C] hover:text-white border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{text}</span>
          </button>
        ))}
      </div>

      <FriendlyErrorBanner error={error} onDismiss={() => setError(null)} />

      {tab === 'create' && (
        <form onSubmit={(e) => void handleCreate(e)} className="space-y-3.5">
          <div>
            <label htmlFor="qw-label" className="block text-xs font-semibold text-[#9AA4B2] mb-1">
              Wallet Label
            </label>
            <input
              id="qw-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Main Quantum Vault"
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="qw-password" className="block text-xs font-semibold text-[#9AA4B2] mb-1">
                Vault Password (min 8 chars)
              </label>
              <input
                id="qw-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Encrypts Argon2id keystore"
                className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
              />
            </div>
            <div>
              <label htmlFor="qw-confirm" className="block text-xs font-semibold text-[#9AA4B2] mb-1">
                Confirm Vault Password
              </label>
              <input
                id="qw-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat vault password"
                className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="qw-passphrase" className="block text-xs font-semibold text-[#9AA4B2] mb-1">
              Optional Recovery Passphrase (HKDF-SHA3-256 Salt)
            </label>
            <input
              id="qw-passphrase"
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Optional extra secret word (leave blank if unused)"
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#0ECB81] text-black font-extrabold text-xs sm:text-sm hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
          >
            <KeyRound className="w-4 h-4" />
            <span>{busy ? 'Generating ML-DSA-65 Lattice Keys...' : 'Generate Quantum-Proof Wallet'}</span>
          </button>
        </form>
      )}

      {tab === 'recover' && (
        <form onSubmit={(e) => void handleRecover(e)} className="space-y-3.5">
          <div>
            <label htmlFor="qw-phrase" className="block text-xs font-semibold text-[#9AA4B2] mb-1">
              Quantum Backup Phrase (onx2-...)
            </label>
            <textarea
              id="qw-phrase"
              rows={2}
              required
              value={backupPhrase}
              onChange={(e) => setBackupPhrase(e.target.value)}
              placeholder="onx2-..."
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Original passphrase (if set)"
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
            />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New keystore password (8+ chars)"
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:brightness-110 disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Recovering ML-DSA-65 Keys...' : 'Recover & Encrypt Vault'}
          </button>
        </form>
      )}

      {tab === 'import' && (
        <form onSubmit={(e) => void handleImport(e)} className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="qw-json" className="text-xs font-semibold text-[#9AA4B2]">
              Encrypted Keystore JSON
            </label>
            <label className="text-[11px] font-semibold text-[#00F0FF] hover:underline cursor-pointer">
              Load .json file
              <input type="file" accept=".json,application/json" onChange={(e) => void handleKeystoreFile(e)} className="hidden" />
            </label>
          </div>
          <textarea
            id="qw-json"
            rows={4}
            required
            value={keystoreText}
            onChange={(e) => setKeystoreText(e.target.value)}
            placeholder='{"version":1,"address":"..."}'
            className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Optional: enter password to verify decryption immediately"
            className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:brightness-110 disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Importing Keystore...' : 'Import Encrypted Keystore'}
          </button>
        </form>
      )}

      {tab === 'watch' && (
        <form onSubmit={handleWatchOnly} className="space-y-3.5">
          <div>
            <label htmlFor="qw-watch-addr" className="block text-xs font-semibold text-[#9AA4B2] mb-1">
              ONXC Sovereign Address (Read-Only Telemetry)
            </label>
            <input
              id="qw-watch-addr"
              type="text"
              required
              value={watchAddress}
              onChange={(e) => setWatchAddress(e.target.value)}
              placeholder="0x... (32-byte or 20-byte ONXC address)"
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#141A24] border border-[#00F0FF]/45 text-[#00F0FF] font-extrabold text-xs hover:bg-[#00F0FF]/10 cursor-pointer"
          >
            Track Address Live on L1
          </button>
        </form>
      )}
    </div>
  );
};
