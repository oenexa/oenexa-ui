import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldCheck, Wallet } from 'lucide-react';
import { oenexaNodeService } from '../../services/oenexaNodeService';
import { shortenHex } from '../../services/paymentFormatters';
import {
  getActiveQuantumWallet,
  subscribeQuantumWallet,
  type StoredQuantumWallet,
} from '../../services/quantumWalletEngine';
import { CopyButton } from '../payments/PaymentUiPrimitives';

export const QuantumVaultBanner: React.FC = () => {
  const [wallet, setWallet] = useState<StoredQuantumWallet | null>(() => getActiveQuantumWallet());
  const [l1Balance, setL1Balance] = useState<number | null>(null);

  useEffect(() => {
    return subscribeQuantumWallet(() => setWallet(getActiveQuantumWallet()));
  }, []);

  useEffect(() => {
    if (!wallet?.address) {
      setL1Balance(null);
      return;
    }
    let active = true;
    void oenexaNodeService
      .getBalance(wallet.address)
      .then((res) => {
        if (active) setL1Balance(res.balanceOnxc);
      })
      .catch(() => {
        if (active) setL1Balance(null);
      });
    return () => {
      active = false;
    };
  }, [wallet?.address]);

  if (!wallet) {
    return (
      <section className="rounded-2xl bg-gradient-to-r from-[#0D1623] via-[#0B111B] to-[#0D1117] border border-[#00F0FF]/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-cyan-950/20">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/35 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#00F0FF]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                Quantum-Computer-Proof Self-Custody Wallet
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] text-[10px] font-mono font-bold">
                FIPS 204 ML-DSA-65
              </span>
            </div>
            <p className="text-xs text-[#9AA4B2] mt-0.5">
              Create or import a sovereign SHA-3-256 ONXC vault powered by native client-side Go WebAssembly.
            </p>
          </div>
        </div>
        <Link
          to="/wallet"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#0ECB81] text-black font-extrabold text-xs hover:brightness-110 shrink-0 shadow-md shadow-cyan-500/20"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Launch Quantum Wallet</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-gradient-to-r from-[#0D1623] via-[#0B111B] to-[#0D1117] border border-emerald-500/35 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5 text-[#0ECB81]" />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-extrabold text-white">{wallet.label}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] text-[10px] font-mono font-bold">
              ML-DSA-65 Sovereign L1
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap text-xs font-mono text-[#9AA4B2]">
            <span>{shortenHex(wallet.address, 14, 10)}</span>
            <CopyButton value={wallet.address} label="Copy" compact />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="text-left lg:text-right">
          <div className="text-[10px] uppercase tracking-wider text-[#848E9C] font-semibold">
            Live On-Chain L1 Balance
          </div>
          <div className="text-lg font-mono font-extrabold text-[#00F0FF] tabular-nums">
            {l1Balance !== null ? `${l1Balance.toLocaleString(undefined, { maximumFractionDigits: 4 })} ONXC` : 'Syncing…'}
          </div>
        </div>
        <Link
          to="/wallet"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:brightness-110 shrink-0"
        >
          <span>Manage / Send ONXC</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
};
