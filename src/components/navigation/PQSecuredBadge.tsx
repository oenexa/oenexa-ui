import React from 'react';

export const PQSecuredBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[10px] font-semibold text-[#00F0FF] tracking-wider select-none backdrop-blur-sm ${className}`}
      title="Post-Quantum Custody Active · NIST ML-KEM-768 Verified"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
      <span className="font-mono">PQ-Secured</span>
    </div>
  );
};

export default PQSecuredBadge;
