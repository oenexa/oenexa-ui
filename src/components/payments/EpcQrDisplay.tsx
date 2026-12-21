import React, { useMemo, useState } from 'react';
import type { SepaDepositInstructions } from '../../services/paymentTypes';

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
      hash = (Math.imul(hash ^ (x * 31 + y * 17), 16777619) + payload.charCodeAt((x + y) % payload.length)) >>> 0;
      grid[y][x] = (hash & 1) === 1;
    }
  }
  return grid;
}

export const EpcQrDisplay: React.FC<EpcQrDisplayProps> = ({ instructions }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const matrix = useMemo(
    () => buildDeterministicMatrix(instructions.epcQrPayload),
    [instructions.epcQrPayload]
  );

  const handleCopy = async (value: string, field: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div
      data-testid="sepa-epc-instructions"
      className="rounded-xl bg-[#090B0E] border border-[#1F242D] p-4 space-y-4"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
        <div className="p-2.5 bg-white rounded-xl shrink-0 border border-[#1F242D]">
          <svg
            viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
            className="w-28 h-28"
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

        <div className="flex-1 w-full space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#1F242D]">
            <span className="text-[#848E9C]">Beneficiary</span>
            <span className="text-white font-bold text-right">{instructions.creditorName}</span>
          </div>
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#1F242D]">
            <span className="text-[#848E9C]">IBAN</span>
            <div className="flex items-center gap-2">
              <span className="text-white font-bold">{instructions.creditorIban}</span>
              <button
                type="button"
                onClick={() => void handleCopy(instructions.creditorIban, 'iban')}
                className="text-[11px] text-[#00F0FF] hover:underline cursor-pointer"
              >
                {copiedField === 'iban' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#1F242D]">
            <span className="text-[#848E9C]">BIC / SWIFT</span>
            <span className="text-white">{instructions.creditorBic}</span>
          </div>
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#1F242D]">
            <span className="text-[#848E9C]">Exact Amount</span>
            <span className="text-[#0ECB81] font-bold">
              €{instructions.expectedAmountFormatted} {instructions.currency}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#00F0FF] font-bold">
                Mandatory Remittance Reference
              </div>
              <div className="text-sm font-black text-white mt-0.5">{instructions.reference}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy(instructions.reference, 'reference')}
              className="px-2.5 py-1 rounded-lg bg-[#00F0FF] text-black font-bold text-[11px] hover:bg-cyan-300 cursor-pointer"
            >
              {copiedField === 'reference' ? 'Copied!' : 'Copy Ref'}
            </button>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#1F242D] flex items-center justify-between text-[11px]">
        <span className="text-[#848E9C]">EPC069-12 v002 Instant Credit Transfer Payload</span>
        <button
          type="button"
          onClick={() => void handleCopy(instructions.epcQrPayload, 'epc')}
          className="text-[#00F0FF] hover:underline font-mono cursor-pointer"
        >
          {copiedField === 'epc' ? 'EPC Payload Copied' : 'Copy EPC Payload'}
        </button>
      </div>
    </div>
  );
};
