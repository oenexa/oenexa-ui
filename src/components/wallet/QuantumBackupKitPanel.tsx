import React, { useState } from 'react';
import { CheckCircle2, Download, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import {
  triggerKeystoreDownload,
  type CreateQuantumWalletResult,
} from '../../services/quantumWalletEngine';
import { CopyButton } from '../payments/PaymentUiPrimitives';

interface QuantumBackupKitPanelProps {
  createdResult: CreateQuantumWalletResult;
  onConfirmOpen: () => void;
}

export const QuantumBackupKitPanel: React.FC<QuantumBackupKitPanelProps> = ({
  createdResult,
  onConfirmOpen,
}) => {
  const [revealBackup, setRevealBackup] = useState(false);

  return (
    <div className="rounded-2xl bg-[#0D1117] border border-emerald-500/40 p-5 sm:p-6 space-y-5 shadow-2xl">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5 text-[#0ECB81]" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Quantum-Proof ML-DSA-65 Vault Created
          </h2>
          <p className="text-xs text-[#9AA4B2] mt-0.5">
            Save your checksummed recovery phrase and encrypted keystore now. Keys never leave your browser.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-[#090C11] border border-[#1F2633] p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#848E9C]">
            32-Byte Sovereign Address (SHA-3-256)
          </span>
          <CopyButton value={createdResult.wallet.address} label="Copy Address" compact />
        </div>
        <div data-testid="created-wallet-address" className="text-xs font-mono text-[#00F0FF] break-all">
          {createdResult.wallet.address}
        </div>
      </div>

      <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Quantum Recovery Phrase (256-Bit Entropy)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRevealBackup((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#141923] border border-[#252C3A] text-[10px] text-slate-200 hover:text-white cursor-pointer"
            >
              {revealBackup ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{revealBackup ? 'Hide' : 'Reveal'}</span>
            </button>
            <CopyButton value={createdResult.backupPhrase} label="Copy Phrase" compact />
          </div>
        </div>
        <div
          data-testid="created-backup-phrase"
          className="text-xs font-mono text-white bg-black/50 rounded-lg p-3 break-all select-all"
        >
          {revealBackup ? createdResult.backupPhrase : 'onx2-••••-••••-••••-••••-••••-••••-••••'}
        </div>
        <p className="text-[11px] text-amber-200/80">
          Store this offline. Anyone with this phrase (and optional passphrase) can regenerate your ML-DSA-65 private key.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={() =>
            triggerKeystoreDownload(createdResult.wallet.address, createdResult.keystoreJson)
          }
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#141923] border border-[#252C3A] hover:border-[#00F0FF]/50 text-xs font-bold text-white cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4 text-[#00F0FF]" />
          <span>Download Encrypted Keystore (.json)</span>
        </button>
        <button
          type="button"
          onClick={onConfirmOpen}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#0ECB81] text-black font-extrabold text-xs hover:brightness-110 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Open Quantum Wallet</span>
        </button>
      </div>
    </div>
  );
};
