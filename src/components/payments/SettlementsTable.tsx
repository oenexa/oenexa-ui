import React from 'react';
import type { SettlementRecord } from '../../services/paymentTypes';

interface SettlementsTableProps {
  settlements: SettlementRecord[];
}

export const SettlementsTable: React.FC<SettlementsTableProps> = ({ settlements }) => {
  return (
    <div className="rounded-2xl bg-[#0D1015] border border-[#1F242D] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#1F242D] flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
          Double-Entry Merchant Settlements ({settlements.length})
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="bg-[#090B0E] text-[#848E9C] border-b border-[#1F242D] text-[11px]">
              <th className="py-2.5 px-4">Settlement</th>
              <th className="py-2.5 px-4">Rail</th>
              <th className="py-2.5 px-4 text-right">Gross</th>
              <th className="py-2.5 px-4 text-right">Fee</th>
              <th className="py-2.5 px-4 text-right">Net</th>
              <th className="py-2.5 px-4">Proof / Tx Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F242D]/50">
            {settlements.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-5 px-4 text-center text-[#848E9C] font-sans">
                  No settled payments yet.
                </td>
              </tr>
            ) : (
              settlements.map((s) => (
                <tr key={s.id} className="hover:bg-[#141820]/60">
                  <td className="py-2.5 px-4 text-white">{s.id}</td>
                  <td className="py-2.5 px-4 text-[#00F0FF]">{s.rail}</td>
                  <td className="py-2.5 px-4 text-right text-white">
                    {s.grossAmount} {s.currency}
                  </td>
                  <td className="py-2.5 px-4 text-right text-[#848E9C]">{s.feeAmount}</td>
                  <td className="py-2.5 px-4 text-right text-[#0ECB81] font-bold">{s.netAmount}</td>
                  <td className="py-2.5 px-4 text-slate-300 truncate max-w-[220px]">
                    {s.verifiedOnChain ? '✓ L1 ' : ''}
                    {s.txReference}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
