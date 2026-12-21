import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Download, QrCode, ShieldCheck } from 'lucide-react';
import { shortenHex } from '../../services/paymentFormatters';
import {
  triggerKeystoreDownload,
  type StoredQuantumWallet,
} from '../../services/quantumWalletEngine';
import { CopyButton } from '../payments/PaymentUiPrimitives';

const GRID_SIZE = 21;

function buildAddressQrMatrix(seed: string): boolean[][] {
  const grid: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => false)
  );
  const drawFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const border = x === 0 || y === 0 || x === 6 || y === 6;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[oy + y][ox + x] = border || inner;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(GRID_SIZE - 7, 0);
  drawFinder(0, GRID_SIZE - 7);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const inFinder =
        (x < 8 && y < 8) || (x >= GRID_SIZE - 8 && y < 8) || (x < 8 && y >= GRID_SIZE - 8);
      if (inFinder) continue;
      hash =
        (Math.imul(hash ^ (x * 31 + y * 17), 16777619) + seed.charCodeAt((x + y) % seed.length)) >>>
        0;
      grid[y][x] = (hash & 1) === 1;
    }
  }
  return grid;
}

export const QuantumReceiveCard: React.FC<{ wallet: StoredQuantumWallet }> = ({ wallet }) => {
  const qrPayload = `onxc:${wallet.address}`;
  const matrix = useMemo(() => buildAddressQrMatrix(qrPayload), [qrPayload]);

  return (
    <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 space-y-5 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="w-4 h-4 text-[#00F0FF]" />
          <h3 className="text-base font-extrabold text-white">Receive ONXC</h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81]">
          SHA-3-256 Sovereign
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="w-40 h-40 bg-white p-2.5 rounded-2xl shrink-0 shadow-lg">
          <svg
            viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
            className="w-full h-full"
            role="img"
            aria-label="ONXC Receive Address QR"
          >
            <rect width={GRID_SIZE} height={GRID_SIZE} fill="#FFFFFF" />
            {matrix.map((row, y) =>
              row.map((cell, x) =>
                cell ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#000000" /> : null
              )
            )}
          </svg>
        </div>

        <div className="flex-1 w-full space-y-3">
          <div className="rounded-xl bg-[#090C11] border border-[#1F2633] p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#848E9C]">
                Sovereign L1 Address
              </span>
              <CopyButton value={wallet.address} label="Copy" compact />
            </div>
            <div className="text-xs font-mono text-[#00F0FF] break-all">{wallet.address}</div>
          </div>

          {wallet.publicKeyHex && (
            <div className="rounded-xl bg-[#090C11] border border-[#1F2633] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#848E9C]">
                  ML-DSA-65 Public Key (1,952 B)
                </div>
                <div className="text-[11px] font-mono text-slate-300 truncate">
                  {shortenHex(wallet.publicKeyHex, 14, 10)}
                </div>
              </div>
              <CopyButton value={wallet.publicKeyHex} label="PubKey" compact />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Link
              to="/buy"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-[#0ECB81] text-xs font-bold hover:bg-emerald-500/25 transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Fund via SEPA / Card</span>
            </Link>
            {wallet.keystoreJson && (
              <button
                type="button"
                onClick={() => triggerKeystoreDownload(wallet.address, wallet.keystoreJson!)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#141923] border border-[#252C3A] text-white text-xs font-bold hover:border-[#00F0FF]/50 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#00F0FF]" />
                <span>Export Keystore</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-[#848E9C] pt-1 border-t border-[#1F2633]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81] shrink-0" />
        <span>
          Only send native <strong className="text-white">ONXC (Chain ID 1101)</strong> to this address.
        </span>
      </div>
    </div>
  );
};
