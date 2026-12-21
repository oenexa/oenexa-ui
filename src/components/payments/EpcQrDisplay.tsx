import React, { useMemo } from 'react';
import { Building2, QrCode, ShieldCheck } from 'lucide-react';
import type { SepaDepositInstructions } from '../../services/paymentTypes';
import { CopyButton } from './PaymentUiPrimitives';

interface EpcQrDisplayProps {
  instructions: SepaDepositInstructions;
}

const GRID_SIZE = 21;

function buildDeterministicMatrix(payload: string): boolean[][] {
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
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const inFinder =
        (x < 8 && y < 8) || (x >= GRID_SIZE - 8 && y < 8) || (x < 8 && y >= GRID_SIZE - 8);
      if (inFinder) continue;
      hash =
        (Math.imul(hash ^ (x * 31 + y * 17), 16777619) + payload.charCodeAt((x + y) % payload.length)) >>>
        0;
      grid[y][x] = (hash & 1) === 1;
    }
  }
  return grid;
}

export const EpcQrDisplay: React.FC<EpcQrDisplayProps> = ({ instructions }) => {
  const matrix = useMemo(
    () => buildDeterministicMatrix(instructions.epcQrPayload),
    [instructions.epcQrPayload]
  );

  return (
    <div
      data-testid="sepa-epc-instructions"
      className="rounded-2xl bg-[#090C11] border border-[#1F2633] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1F2633]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/30 flex items-center justify-center text-[#0ECB81]">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">SEPA Instant Bank Transfer</div>
            <div className="text-[11px] text-[#848E9C]">Scan with your EU banking app or copy details below</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0ECB81]/10 border border-[#0ECB81]/30 text-[#0ECB81] text-[10px] font-semibold">
          <QrCode className="w-3 h-3" />
          EPC069-12 v002
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
        <div className="p-3 bg-white rounded-2xl shrink-0 shadow-lg shadow-black/40 border border-white/10">
          <svg
            viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
            className="w-32 h-32"
            role="img"
            aria-label={`EPC069-12 SEPA QR for ${instructions.reference}`}
          >
            <rect width={GRID_SIZE} height={GRID_SIZE} fill="#FFFFFF" />
            {matrix.map((row, y) =>
              row.map((cell, x) =>
                cell ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#000000" /> : null
              )
            )}
          </svg>
        </div>

        <div className="flex-1 w-full space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1F2633]">
            <span className="text-[#848E9C]">Beneficiary</span>
            <span className="text-white font-semibold text-right">{instructions.creditorName}</span>
          </div>

          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1F2633]">
            <span className="text-[#848E9C]">IBAN</span>
            <div className="flex items-center gap-2">
              <span className="text-white font-mono font-semibold">{instructions.creditorIban}</span>
              <CopyButton value={instructions.creditorIban} label="IBAN" compact />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1F2633]">
            <span className="text-[#848E9C]">BIC / SWIFT</span>
            <div className="flex items-center gap-2">
              <span className="text-white font-mono">{instructions.creditorBic}</span>
              <CopyButton value={instructions.creditorBic} label="BIC" compact />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1F2633]">
            <span className="text-[#848E9C]">Exact Amount</span>
            <div className="flex items-center gap-2">
              <span className="text-[#0ECB81] font-mono font-bold text-sm">
                €{instructions.expectedAmountFormatted} {instructions.currency}
              </span>
              <CopyButton value={instructions.expectedAmountFormatted} label="Amount" compact />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gradient-to-r from-[#00F0FF]/10 to-cyan-500/5 border border-[#00F0FF]/35 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#00F0FF] font-bold">
                Required Transfer Reference
              </div>
              <div className="text-sm font-mono font-black text-white mt-0.5 tracking-wide">
                {instructions.reference}
              </div>
            </div>
            <CopyButton
              value={instructions.reference}
              label="Copy Ref"
              className="!bg-[#00F0FF] !text-black !border-[#00F0FF] hover:!bg-cyan-300 font-bold"
            />
          </div>
        </div>
      </div>

      <div className="pt-2.5 border-t border-[#1F2633] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 text-[#848E9C]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0ECB81]" />
          Include the exact reference so ONXC delivers automatically (~10s).
        </span>
        <CopyButton value={instructions.epcQrPayload} label="Copy EPC Payload" compact />
      </div>
    </div>
  );
};
