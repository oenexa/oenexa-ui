import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, KeyRound, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import type { PqHandshakeData } from '../../services/quantumAuthService';
import { shortenHex } from '../../services/paymentFormatters';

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
  const [inspectOpen, setInspectOpen] = useState(false);

  return (
    <aside className="rounded-3xl bg-gradient-to-br from-[#0E1520] via-[#0B1018] to-[#080B10] border border-[#1E2736] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-2xl">
      <div className="space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/35 text-[#00F0FF] text-[11px] font-mono font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>NIST FIPS 203 &amp; FIPS 204 POST-QUANTUM AUTH</span>
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
            {mode === 'signup'
              ? 'Built to survive quantum decryption from day one.'
              : 'Zero-plaintext, lattice-sealed authentication.'}
          </h2>
          <p className="text-xs sm:text-sm text-[#9AA4B2] mt-2 leading-relaxed">
            Every sign-in and account registration on OENEXA is protected end-to-end with NIST-standardized
            post-quantum lattice cryptography—matching our Layer-1 blockchain security model.
          </p>
        </div>

        {/* Live Negotiated Handshake Card */}
        <div
          data-testid="pq-handshake-card"
          className="rounded-2xl bg-[#090C11] border border-[#1F2633] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <span
                className={`w-2 h-2 rounded-full ${
                  handshake ? 'bg-[#0ECB81] animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>
                {handshake
                  ? 'ML-KEM-768 Tunnel Ready'
                  : handshakeLoading
                    ? 'Negotiating Quantum Handshake...'
                    : 'Local Fallback Mode'}
              </span>
            </div>
            <button
              type="button"
              onClick={onRefreshHandshake}
              disabled={handshakeLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141923] border border-[#252C3A] text-[11px] text-[#9AA4B2] hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${handshakeLoading ? 'animate-spin' : ''}`} />
              <span>Rotate</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="p-2.5 rounded-xl bg-[#0F141D] border border-[#1F2633]">
              <div className="text-[10px] text-[#848E9C] uppercase">Key Encapsulation</div>
              <div className="text-[#00F0FF] font-bold mt-0.5">{handshake?.kemAlgorithm || 'ML-KEM-768'}</div>
              <div className="text-[10px] text-[#848E9C]">1,184 B Lattice PubKey</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0F141D] border border-[#1F2633]">
              <div className="text-[10px] text-[#848E9C] uppercase">Identity &amp; Session</div>
              <div className="text-[#0ECB81] font-bold mt-0.5">{handshake?.sigAlgorithm || 'ML-DSA-65'}</div>
              <div className="text-[10px] text-[#848E9C]">3,309 B PQ Signature</div>
            </div>
          </div>

          {handshake && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setInspectOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] text-[#00F0FF] hover:underline cursor-pointer"
              >
                {inspectOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{inspectOpen ? 'Hide live parameters' : 'Inspect active PQ parameters'}</span>
              </button>
              {inspectOpen && (
                <div className="mt-2 p-2.5 rounded-xl bg-[#06080C] border border-[#1F2633] font-mono text-[10px] text-slate-300 space-y-1 break-all">
                  <div>
                    <span className="text-[#848E9C]">Server Key ID: </span>
                    <span className="text-white">{handshake.keyId}</span>
                  </div>
                  <div>
                    <span className="text-[#848E9C]">Challenge ID: </span>
                    <span className="text-white">{handshake.challengeId}</span>
                  </div>
                  <div>
                    <span className="text-[#848E9C]">Nonce (32B): </span>
                    <span className="text-[#00F0FF]">{shortenHex(`0x${handshake.challengeNonceHex}`, 14, 10)}</span>
                  </div>
                  <div>
                    <span className="text-[#848E9C]">KDF: </span>
                    <span>{handshake.kdf}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4 Clear Security Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            {
              icon: <Lock className="w-4 h-4 text-[#00F0FF]" />,
              title: 'HNDL Immune Envelope',
              desc: 'Credentials are sealed with ML-KEM-768 + AES-256-GCM before leaving your browser.',
            },
            {
              icon: <KeyRound className="w-4 h-4 text-[#0ECB81]" />,
              title: 'ML-DSA-65 Key Identity',
              desc: 'Your personal post-quantum key signs challenges for passwordless login.',
            },
            {
              icon: <Cpu className="w-4 h-4 text-purple-400" />,
              title: 'Zero-Knowledge Vault',
              desc: 'Private keys are encrypted client-side (310k PBKDF2 + AES-GCM). Never exposed.',
            },
            {
              icon: <ShieldCheck className="w-4 h-4 text-amber-400" />,
              title: 'PQ-Signed Sessions',
              desc: 'Sessions are signed with ML-DSA-65 and stored in HttpOnly SameSite=Strict cookies.',
            },
          ].map((item) => (
            <div key={item.title} className="p-3.5 rounded-xl bg-[#090C11]/90 border border-[#1F2633] space-y-1">
              <div className="flex items-center gap-2 font-bold text-white">
                {item.icon}
                <span>{item.title}</span>
              </div>
              <p className="text-[11px] text-[#848E9C] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#1F2633] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#848E9C] font-mono">
        <span>NIST Level 3 · 192-bit PQ</span>
        <span>•</span>
        <span>Zero LocalStorage JWT</span>
        <span>•</span>
        <span>Anti-Replay Nonce Guard</span>
      </div>
    </aside>
  );
};
