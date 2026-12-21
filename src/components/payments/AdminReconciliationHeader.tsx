import React, { useState } from 'react';
import { FileCode2 } from 'lucide-react';
import { formatMinorCurrency, formatNanoOnxc, shortenHex } from '../../services/paymentService';
import type { OnRampReconciliationReport } from '../../services/paymentTypes';
import { CopyButton } from './PaymentUiPrimitives';

export const AdminReconciliationSummary: React.FC<{
  reconciliation: OnRampReconciliationReport;
}> = ({ reconciliation }) => (
  <div className="space-y-3">
    <div className="flex flex-wrap gap-2 text-[10px] font-mono">
      <span className="px-2.5 py-1 rounded-full bg-[#090C11] border border-[#1F2633] text-slate-300">
        DB: <strong className="text-[#0ECB81]">{reconciliation.database}</strong>
      </span>
      <span className="px-2.5 py-1 rounded-full bg-[#090C11] border border-[#1F2633] text-slate-300">
        KYC:{' '}
        <strong className={reconciliation.kycProvider === 'http-kyc-service' ? 'text-[#0ECB81]' : 'text-amber-300'}>
          {reconciliation.kycProvider}
        </strong>
      </span>
      <span className="px-2.5 py-1 rounded-full bg-[#090C11] border border-[#1F2633] text-slate-300">
        Stripe:{' '}
        <strong className={reconciliation.stripeConfigured ? 'text-[#0ECB81]' : 'text-amber-300'}>
          {reconciliation.stripeConfigured ? 'LIVE' : 'UNCONFIGURED'}
        </strong>
      </span>
      <span className="px-2.5 py-1 rounded-full bg-[#090C11] border border-[#1F2633] text-slate-300">
        Vault Signer:{' '}
        <strong className={reconciliation.vaultSignerConfigured ? 'text-[#0ECB81]' : 'text-amber-300'}>
          {reconciliation.vaultSignerConfigured ? 'CONNECTED' : 'FAIL-CLOSED'}
        </strong>
      </span>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
      <div className="p-3.5 rounded-xl bg-[#090C11] border border-[#1F2633]">
        <div className="text-[10px] text-[#848E9C] uppercase">SEPA Clearing (EUR)</div>
        <div className="font-bold text-white text-sm mt-1">
          {formatMinorCurrency(reconciliation.ledgerBalances.sepaClearingEurMinor, 'EUR')}
        </div>
      </div>
      <div className="p-3.5 rounded-xl bg-[#090C11] border border-[#1F2633]">
        <div className="text-[10px] text-[#848E9C] uppercase">Stripe Receivable (EUR)</div>
        <div className="font-bold text-white text-sm mt-1">
          {formatMinorCurrency(reconciliation.ledgerBalances.stripeReceivableEurMinor, 'EUR')}
        </div>
      </div>
      <div className="p-3.5 rounded-xl bg-[#090C11] border border-[#1F2633]">
        <div className="text-[10px] text-[#848E9C] uppercase">Fee Revenue (EUR)</div>
        <div className="font-bold text-[#0ECB81] text-sm mt-1">
          {formatMinorCurrency(reconciliation.ledgerBalances.feeRevenueEurMinor, 'EUR')}
        </div>
      </div>
      <div className="p-3.5 rounded-xl bg-[#090C11] border border-[#1F2633]">
        <div className="text-[10px] text-[#848E9C] uppercase">On-Chain Treasury</div>
        <div className="font-bold text-[#00F0FF] text-sm mt-1">
          {reconciliation.onChainTreasury.balanceNanoOnxc !== null
            ? `${formatNanoOnxc(reconciliation.onChainTreasury.balanceNanoOnxc)} ONXC`
            : 'Node Offline'}
        </div>
        <div className="flex items-center gap-1.5 mt-1 text-[10px] text-[#848E9C]">
          <span>{shortenHex(reconciliation.onChainTreasury.address, 8, 6)}</span>
          <CopyButton value={reconciliation.onChainTreasury.address} label="Addr" compact />
        </div>
      </div>
    </div>
  </div>
);

export const Camt053ReconcileForm: React.FC<{
  busy: boolean;
  result: string | null;
  onSubmitXml: (xml: string) => void;
}> = ({ busy, result, onSubmitXml }) => {
  const [camtXml, setCamtXml] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!camtXml.trim()) return;
    onSubmitXml(camtXml.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-[#090C11] border border-[#1F2633] space-y-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-white">
          <FileCode2 className="w-4 h-4 text-[#00F0FF]" />
          ISO 20022 camt.053 Bank Statement Reconciliation
        </span>
        <button
          type="submit"
          disabled={busy || !camtXml.trim()}
          className="px-3 py-1.5 rounded-lg bg-[#141923] border border-[#252C3A] text-[#00F0FF] font-bold hover:border-[#00F0FF]/50 disabled:opacity-45 cursor-pointer"
        >
          Reconcile XML
        </button>
      </div>
      <textarea
        rows={2}
        value={camtXml}
        onChange={(e) => setCamtXml(e.target.value)}
        placeholder="Paste <Document xmlns=...camt.053...> XML bank statement to auto-reconcile SEPA credits"
        className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-3 py-2 font-mono text-[11px] text-white"
      />
      {result && (
        <div className="p-2.5 rounded-lg bg-[#10151F] border border-[#222B3B] font-mono text-[11px] text-slate-300 break-all">
          {result}
        </div>
      )}
    </form>
  );
};
