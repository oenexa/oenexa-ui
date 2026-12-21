import React from 'react';
import { Cpu, Fingerprint, KeyRound, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { shortenHex } from '../../services/paymentFormatters';
import type { StoredQuantumWallet } from '../../services/quantumWalletEngine';

const SPECS = [
  {
    icon: ShieldCheck,
    title: 'NIST FIPS 204 ML-DSA-65',
    detail: '192-bit quantum security (NIST Level 3) immune to Shor’s algorithm — 1,952 B pubkey, 3,309 B lattice signature.',
  },
  {
    icon: Fingerprint,
    title: 'FIPS 202 SHA-3-256 Addresses',
    detail: '32-byte sovereign ONXC addresses derived via Keccak sponge, resisting Grover preimage & birthday collisions.',
  },
  {
    icon: Lock,
    title: 'Argon2id + AES-256-GCM Vault',
    detail: 'Memory-hard keystore encryption with HKDF-SHA3-256 recovery phrases (`onx2-...`) and immediate key zeroization.',
  },
  {
    icon: Cpu,
    title: '100% Client-Side Go WASM',
    detail: 'Private keys are generated, unlocked, and signed locally inside `onx-wallet.wasm` — never transmitted to any server.',
  },
];

export const QuantumSecuritySpecsCard: React.FC = () => (
  <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 space-y-4">
    <div>
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] text-[10px] font-mono font-bold uppercase tracking-wider">
        Post-Quantum Cryptography
      </div>
      <h3 className="text-base font-extrabold text-white mt-2.5">
        Why OENEXA Is Quantum-Computer Proof
      </h3>
      <p className="text-xs text-[#848E9C] mt-1 leading-relaxed">
        Unlike legacy ECDSA/secp256k1 wallets vulnerable to Harvest-Now-Decrypt-Later and Shor&apos;s algorithm, every
        OENEXA L1 account uses lattice-based NIST standards natively at consensus.
      </p>
    </div>

    <div className="space-y-2.5">
      {SPECS.map(({ icon: Icon, title, detail }) => (
        <div
          key={title}
          className="p-3.5 rounded-xl bg-[#090C11] border border-[#1F2633] flex items-start gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-[#00F0FF]/10 border border-[#00F0FF]/25 flex items-center justify-center shrink-0 mt-0.5">
            <Icon className="w-4 h-4 text-[#00F0FF]" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">{title}</div>
            <p className="text-[11px] text-[#848E9C] mt-0.5 leading-relaxed">{detail}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

interface QuantumWalletListCardProps {
  wallets: StoredQuantumWallet[];
  activeAddress: string | null;
  onSelect: (address: string) => void;
  onRemove: (address: string) => void;
}

export const QuantumWalletListCard: React.FC<QuantumWalletListCardProps> = ({
  wallets,
  activeAddress,
  onSelect,
  onRemove,
}) => {
  if (wallets.length === 0) return null;

  return (
    <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#9AA4B2]">
          Saved Browser Vaults ({wallets.length})
        </h3>
        <span className="text-[10px] font-mono text-[#848E9C]">Encrypted Locally</span>
      </div>
      <div className="space-y-2">
        {wallets.map((w) => {
          const isActive = w.address.toLowerCase() === activeAddress?.toLowerCase();
          return (
            <div
              key={w.address}
              className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                isActive
                  ? 'bg-[#00F0FF]/10 border-[#00F0FF]/45'
                  : 'bg-[#090C11] border-[#1F2633] hover:border-[#2A3446]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(w.address)}
                className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
              >
                <KeyRound className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#00F0FF]' : 'text-[#848E9C]'}`} />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                    <span>{w.label}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#141923] text-[#9AA4B2]">
                      {w.mode === 'WATCH_ONLY' ? 'WATCH' : 'ML-DSA-65'}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#848E9C] truncate">
                    {shortenHex(w.address, 12, 8)}
                  </div>
                </div>
              </button>
              <button
                type="button"
                aria-label={`Remove ${w.label}`}
                onClick={() => onRemove(w.address)}
                className="p-1.5 rounded-lg text-[#848E9C] hover:text-[#F6465D] hover:bg-red-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
