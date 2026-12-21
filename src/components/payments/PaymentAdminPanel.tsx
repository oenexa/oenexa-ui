import React, { useCallback, useEffect, useState } from 'react';
import { Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  formatBpsPercent,
  formatPaymentError,
  paymentService,
  type FriendlyErrorDetails,
} from '../../services/paymentService';
import type {
  EffectiveFeeSchedule,
  FeeAuditEntry,
  OnRampReconciliationReport,
} from '../../services/paymentTypes';
import { AdminReconciliationSummary, Camt053ReconcileForm } from './AdminReconciliationHeader';
import { FriendlyErrorBanner } from './PaymentUiPrimitives';

export const PaymentAdminPanel: React.FC = () => {
  // Kept strictly in component memory (never written to localStorage)
  const [adminToken, setAdminToken] = useState('');
  const [reconciliation, setReconciliation] = useState<OnRampReconciliationReport | null>(null);
  const [schedule, setSchedule] = useState<EffectiveFeeSchedule | null>(null);
  const [auditLog, setAuditLog] = useState<FeeAuditEntry[]>([]);

  const [cardFeeBps, setCardFeeBps] = useState('250');
  const [sepaFeeBps, setSepaFeeBps] = useState('15');
  const [promoThreshold, setPromoThreshold] = useState('');
  const [overrideReason, setOverrideReason] = useState('');

  const [sepaRef, setSepaRef] = useState('');
  const [sepaAmountMinor, setSepaAmountMinor] = useState('10000');
  const [debtorName, setDebtorName] = useState('Verified SEPA Sender');
  const [debtorIban, setDebtorIban] = useState('DE89370400440532013000');
  const [camtResult, setCamtResult] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<FriendlyErrorDetails | null>(null);
  const [busy, setBusy] = useState(false);

  const loadPublicTelemetry = useCallback(async () => {
    try {
      const [recon, fees] = await Promise.all([
        paymentService.getReconciliation(),
        paymentService.getFeeSchedule(),
      ]);
      setReconciliation(recon);
      setSchedule(fees);
      setCardFeeBps(fees.cardFeeBps);
      setSepaFeeBps(fees.sepaFeeBps);
      setPromoThreshold(fees.promoZeroFeeThresholdMinor ?? '');
    } catch {
      // Payment service offline
    }
  }, []);

  useEffect(() => {
    void loadPublicTelemetry();
  }, [loadPublicTelemetry]);

  const handleLoadAdminAudit = async () => {
    if (!adminToken.trim()) {
      setErrorDetails({
        title: 'Admin token required',
        message: 'Enter ONRAMP_ADMIN_TOKEN to query admin fee audit controls.',
      });
      return;
    }
    setBusy(true);
    setErrorDetails(null);
    try {
      const data = await paymentService.getAdminFees(adminToken.trim());
      setSchedule(data.schedule);
      setAuditLog(data.auditLog);
      setFeedback('Loaded admin fee schedule and audit history.');
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleApplyFeeOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorDetails(null);
    setFeedback(null);
    try {
      const updated = await paymentService.setAdminFeeOverride(adminToken.trim(), {
        cardFeeBps: Number(cardFeeBps),
        sepaFeeBps: Number(sepaFeeBps),
        promoZeroFeeThresholdMinor: promoThreshold.trim() ? Number(promoThreshold) : null,
        reason: overrideReason.trim(),
        updatedBy: 'admin-portal',
      });
      setSchedule(updated);
      setFeedback(`Applied manual fee override (SEPA ${updated.sepaFeeBps} bps, Card ${updated.cardFeeBps} bps).`);
      const refreshed = await paymentService.getAdminFees(adminToken.trim()).catch(() => null);
      if (refreshed) setAuditLog(refreshed.auditLog);
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResetFees = async () => {
    setBusy(true);
    setErrorDetails(null);
    setFeedback(null);
    try {
      const reset = await paymentService.clearAdminFeeOverride(adminToken.trim());
      setSchedule(reset);
      setCardFeeBps(reset.cardFeeBps);
      setSepaFeeBps(reset.sepaFeeBps);
      setPromoThreshold(reset.promoZeroFeeThresholdMinor ?? '');
      setFeedback('Fee schedule reset to environment defaults.');
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSettleSepa = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorDetails(null);
    setFeedback(null);
    try {
      const res = await paymentService.settleSepaManually(adminToken.trim(), {
        reference: sepaRef.trim(),
        amountMinor: sepaAmountMinor.trim(),
        debtorName: debtorName.trim(),
        debtorIban: debtorIban.trim(),
      });
      setFeedback(
        res.order
          ? `SEPA transfer reconciled for order ${res.order.id} (status: ${res.order.status}).`
          : 'SEPA transfer processed (no matching open order found).'
      );
      await loadPublicTelemetry();
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReconcileCamt = async (xml: string) => {
    setBusy(true);
    setErrorDetails(null);
    setCamtResult(null);
    try {
      const report = await paymentService.reconcileCamt053(xml);
      setCamtResult(JSON.stringify(report));
      setFeedback('ISO 20022 camt.053 bank statement processed.');
      await loadPublicTelemetry();
    } catch (err) {
      setErrorDetails(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      data-testid="payment-admin-panel"
      className="p-5 sm:p-6 rounded-2xl bg-[var(--ox-bg-surface,#0D1117)] border border-[var(--ox-border-subtle,#1F2633)] space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#00F0FF]/12 border border-[#00F0FF]/35 flex items-center justify-center text-[#00F0FF]">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Payment Gateway &amp; Treasury Reconciliation
            </h2>
            <p className="text-xs text-[#848E9C] mt-0.5">
              Live double-entry ledger vs ONX Layer-1 hot treasury, fee schedule overrides, and ISO 20022 settlement.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadPublicTelemetry()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#141923] border border-[#252C3A] text-white hover:border-[#00F0FF]/50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Ledger
        </button>
      </div>

      {reconciliation && <AdminReconciliationSummary reconciliation={reconciliation} />}

      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Lock className="w-3.5 h-3.5 text-[#848E9C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            aria-label="Payment Admin Token"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            placeholder="X-Admin-Token (memory-only, fail-closed)"
            className="w-full bg-[#090C11] border border-[#252C3A] rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
          />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleLoadAdminAudit()}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-[#141923] border border-[#252C3A] text-white hover:border-[#00F0FF]/50 cursor-pointer"
        >
          Load Fee Audit
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-[#0ECB81] text-xs font-mono">
          {feedback}
        </div>
      )}
      <FriendlyErrorBanner error={errorDetails} onDismiss={() => setErrorDetails(null)} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <form
          onSubmit={(e) => void handleApplyFeeOverride(e)}
          className="p-4 rounded-xl bg-[#090C11] border border-[#1F2633] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">Fee Schedule Override</h3>
            {schedule?.overrideActive && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-mono font-bold">
                OVERRIDE ACTIVE
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="admin-sepa-bps" className="block text-[11px] text-[#848E9C] mb-1">
                SEPA ({formatBpsPercent(sepaFeeBps)})
              </label>
              <input
                id="admin-sepa-bps"
                type="number"
                value={sepaFeeBps}
                onChange={(e) => setSepaFeeBps(e.target.value)}
                className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-white"
              />
            </div>
            <div>
              <label htmlFor="admin-card-bps" className="block text-[11px] text-[#848E9C] mb-1">
                Card ({formatBpsPercent(cardFeeBps)})
              </label>
              <input
                id="admin-card-bps"
                type="number"
                value={cardFeeBps}
                onChange={(e) => setCardFeeBps(e.target.value)}
                className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-white"
              />
            </div>
          </div>
          <input
            type="text"
            value={promoThreshold}
            onChange={(e) => setPromoThreshold(e.target.value)}
            placeholder="0% SEPA Promo Threshold (minor cents, optional)"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-white"
          />
          <input
            type="text"
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
            placeholder="Audit reason (required, min 3 chars)"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 text-white"
          />
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2 rounded-lg bg-[#00F0FF] text-black font-extrabold cursor-pointer"
            >
              Apply Override
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResetFees()}
              className="px-3.5 py-2 rounded-lg bg-[#141923] border border-[#252C3A] text-white font-semibold cursor-pointer"
            >
              Reset
            </button>
          </div>
        </form>

        <form
          onSubmit={(e) => void handleSettleSepa(e)}
          className="p-4 rounded-xl bg-[#090C11] border border-[#1F2633] space-y-2.5"
        >
          <h3 className="font-bold text-white">Manual SEPA Instant Settlement</h3>
          <input
            type="text"
            value={sepaRef}
            onChange={(e) => setSepaRef(e.target.value)}
            placeholder="Remittance Reference (ONX-XXXXXXXX-XXXX)"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={sepaAmountMinor}
              onChange={(e) => setSepaAmountMinor(e.target.value)}
              placeholder="Amount minor (cents)"
              className="bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-white"
            />
            <input
              type="text"
              value={debtorName}
              onChange={(e) => setDebtorName(e.target.value)}
              placeholder="Debtor Legal Name"
              className="bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 text-white"
            />
          </div>
          <input
            type="text"
            value={debtorIban}
            onChange={(e) => setDebtorIban(e.target.value)}
            placeholder="Debtor IBAN (Mod-97 verified)"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-lg px-2.5 py-1.5 font-mono text-white"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2 rounded-lg bg-[#0ECB81] text-black font-extrabold cursor-pointer"
          >
            Reconcile &amp; Trigger ONXC Delivery
          </button>
        </form>
      </div>

      <Camt053ReconcileForm busy={busy} result={camtResult} onSubmitXml={(xml) => void handleReconcileCamt(xml)} />

      {auditLog.length > 0 && (
        <div className="text-[11px] font-mono space-y-1.5 pt-2 border-t border-[#1F2633]">
          <div className="text-[#848E9C] font-bold">Recent Fee Audit Events</div>
          {auditLog.slice(0, 5).map((entry, idx) => (
            <div key={`${entry.timestamp}-${idx}`} className="text-slate-300">
              [{entry.action}] {entry.updatedBy} — {entry.reason} (SEPA {entry.schedule.sepaFeeBps} bps)
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
