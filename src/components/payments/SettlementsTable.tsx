import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { SettlementRecord } from '../../services/paymentTypes';
import { CopyButton, ExplorerTxLink } from './PaymentUiPrimitives';

interface SettlementsTableProps {
  settlements: SettlementRecord[];
}

export const SettlementsTable: React.FC<SettlementsTableProps> = ({ settlements }) => {
  return (
    <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#1F2633] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0ECB81]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Double-Entry Merchant Settlements ({settlements.length})
          </h3>
        </div>
        <span className="text-[11px] text-[#848E9C] hidden sm:inline">
          Atomic balanced ledger postings &amp; Layer-1 proofs
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="bg-[#090C11] text-[#848E9C] border-b border-[#1F2633] text-[11px]">
              <th className="py-2.5 px-4">Settlement ID</th>
              <th className="py-2.5 px-4">Rail</th>
              <th className="py-2.5 px-4 text-right">Gross</th>
              <th className="py-2.5 px-4 text-right">Fee</th>
              <th className="py-2.5 px-4 text-right">Net Payout</th>
              <th className="py-2.5 px-4">Proof / Tx Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2633]/60">
            {settlements.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-7 px-4 text-center text-[#848E9C] font-sans">
                  No settled payments yet. Completed checkouts appear here with their ledger and L1 proof.
                </td>
              </tr>
            ) : (
              settlements.map((s) => (
                <tr key={s.id} className="hover:bg-[#141923]/60 transition-colors">
                  <td className="py-3 px-4 text-white">{s.id}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-[#141923] border border-[#252C3A] text-[#00F0FF] text-[10px] font-bold">
                      {s.rail}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-white">
                    {s.grossAmount} {s.currency}
                  </td>
                  <td className="py-3 px-4 text-right text-[#848E9C]">{s.feeAmount}</td>
                  <td className="py-3 px-4 text-right text-[#0ECB81] font-bold">
                    {s.netAmount} {s.currency}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {s.verifiedOnChain && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-[#0ECB81] text-[10px] font-bold">
                          L1 #{s.blockHeight ?? 0}
                        </span>
                      )}
                      <ExplorerTxLink txHash={s.txReference} />
                      <CopyButton value={s.txReference} label="Ref" compact />
                    </div>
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
