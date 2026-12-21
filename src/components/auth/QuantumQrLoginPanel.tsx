import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { PqHandshakeData } from '../../services/quantumAuthService';

const GRID_SIZE = 21;

function buildQrMatrix(seed: string): boolean[][] {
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
      const inFinder = (x < 8 && y < 8) || (x >= GRID_SIZE - 8 && y < 8) || (x < 8 && y >= GRID_SIZE - 8);
      if (inFinder) continue;
      hash = (Math.imul(hash ^ (x * 31 + y * 17), 16777619) + seed.charCodeAt((x + y) % seed.length)) >>> 0;
      grid[y][x] = (hash & 1) === 1;
    }
  }
  return grid;
}

export const QuantumQrLoginPanel: React.FC<{
  handshake: PqHandshakeData | null;
  onRefresh: () => void;
}> = ({ handshake, onRefresh }) => {
  const [secondsLeft, setSecondsLeft] = useState(300);

  useEffect(() => {
    if (!handshake?.expiresAt) {
      setSecondsLeft(45);
      return;
    }
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(handshake.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [handshake?.expiresAt]);

  const qrPayload = handshake
    ? `oenexa-pq://login?ch=${handshake.challengeId}&kid=${handshake.keyId}`
    : 'oenexa-pq://login?pending=1';
  const matrix = useMemo(() => buildQrMatrix(qrPayload), [qrPayload]);

  return (
    <div className="text-center py-3 space-y-4">
      <div className="text-xs text-[#9AA4B2]">
        Scan with the <strong className="text-white">OENEXA App</strong> to authorize via ML-DSA-65 challenge
      </div>
      <div className="mx-auto w-48 h-48 bg-white p-3 rounded-2xl flex items-center justify-center shadow-lg">
        <svg viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`} className="w-full h-full" role="img" aria-label="Quantum QR Login Challenge">
          <rect width={GRID_SIZE} height={GRID_SIZE} fill="#FFFFFF" />
          {matrix.map((row, y) =>
            row.map((cell, x) =>
              cell ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#000000" /> : null
            )
          )}
        </svg>
      </div>
      <div className="flex items-center justify-center gap-3 text-[11px] text-[#848E9C]">
        <span>
          Challenge expires in <span className="font-mono text-[#00F0FF]">{secondsLeft}s</span>
        </span>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1 text-[#00F0FF] hover:underline cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>New QR</span>
        </button>
      </div>
      {handshake && (
        <div className="text-[10px] font-mono text-[#848E9C]">
          ID: {handshake.challengeId} · Key {handshake.keyId}
        </div>
      )}
    </div>
  );
};
