import React, { useCallback, useEffect, useState } from 'react';
import { formatMinorCurrency, formatNanoOnxc, paymentService } from '../../services/paymentService';
import type {
  EffectiveFeeSchedule,
  FeeAuditEntry,
  OnRampReconciliationReport,
} from '../../services/paymentTypes';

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

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
      setErrorMsg('Enter the ONRAMP_ADMIN_TOKEN to query admin fee audit controls.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const data = await paymentService.getAdminFees(adminToken.trim());
      setSchedule(data.schedule);
      setAuditLog(data.auditLog);
      setFeedback('Loaded admin fee schedule and audit history.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Admin authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleApplyFeeOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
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
      setErrorMsg(err instanceof Error ? err.message : 'Failed to apply fee override');
    } finally {
      setBusy(false);
    }
  };

  const handleResetFees = async () => {
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const reset = await paymentService.clearAdminFeeOverride(adminToken.trim());
      setSchedule(reset);
      setCardFeeBps(reset.cardFeeBps);
      setSepaFeeBps(reset.sepaFeeBps);
      setPromoThreshold(reset.promoZeroFeeThresholdMinor ?? '');
      setFeedback('Fee schedule reset to environment defaults.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset fees');
    } finally {
      setBusy(false);
    }
  };

  const handleSettleSepa = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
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
      setErrorMsg(err instanceof Error ? err.message : 'SEPA settlement failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      data-testid="payment-admin-panel"
      className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
            Payment Gateway &amp; Treasury Reconciliation
          </h2>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-0.5">
            Double-entry ledger balances vs live ONX Layer-1 hot treasury and fail-closed fee controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadPublicTelemetry()}
          className="px-3 py-1 rounded text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] hover:opacity-90 cursor-pointer"
        >
          Refresh Ledger
        </button>
      </div>

      {reconciliation && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
            <div className="text-[var(--ox-text-secondary,#8c9ba8)]">SEPA Clearing (EUR)</div>
            <div className="font-semibold text-white mt-1">
              {formatMinorCurrency(reconciliation.ledgerBalances.sepaClearingEurMinor, 'EUR')}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
            <div className="text-[var(--ox-text-secondary,#8c9ba8)]">Stripe Receivable (EUR)</div>
            <div className="font-semibold text-white mt-1">
              {formatMinorCurrency(reconciliation.ledgerBalances.stripeReceivableEurMinor, 'EUR')}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
            <div className="text-[var(--ox-text-secondary,#8c9ba8)]">Fee Revenue (EUR)</div>
            <div className="font-semibold text-emerald-400 mt-1">
              {formatMinorCurrency(reconciliation.ledgerBalances.feeRevenueEurMinor, 'EUR')}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
            <div className="text-[var(--ox-text-secondary,#8c9ba8)]">On-Chain Treasury</div>
            <div className="font-semibold text-cyan-400 mt-1">
              {reconciliation.onChainTreasury.balanceNanoOnxc !== null
                ? `${formatNanoOnxc(reconciliation.onChainTreasury.balanceNanoOnxc)} ONXC`
                : 'Node Offline'}
            </div>
          </div>
        </div>
      )}

      {/* Ephemeral Admin Token Input */}
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        <input
          type="password"
          aria-label="Payment Admin Token"
          value={adminToken}
          onChange={(e) => setAdminToken(e.target.value)}
          placeholder="X-Admin-Token (memory-only, fail-closed)"
          className="flex-1 bg-[var(--ox-bg-canvas,#0b0e14)] border border-[var(--ox-border-subtle,#232b3b)] rounded-lg px-3 py-1.5 text-xs font-mono text-white"
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleLoadAdminAudit()}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] text-white cursor-pointer"
        >
          Load Fee Audit
        </button>
      </div>

      {feedback && (
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <form
          onSubmit={(e) => void handleApplyFeeOverride(e)}
          className="p-4 rounded-xl bg-[var(--ox-bg-canvas,#0b0e14)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">Fee Schedule Override</h3>
            {schedule?.overrideActive && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-mono">
                OVERRIDE ACTIVE
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="admin-sepa-bps" className="block text-[11px] text-[#848E9C] mb-1">SEPA (bps)</label>
              <input
                id="admin-sepa-bps"
                type="number"
                value={sepaFeeBps}
                onChange={(e) => setSepaFeeBps(e.target.value)}
                className="w-full bg-[#151922] border border-[#232b3b] rounded px-2 py-1 font-mono text-white"
              />
            </div>
            <div>
              <label htmlFor="admin-card-bps" className="block text-[11px] text-[#848E9C] mb-1">Card (bps)</label>
              <input
                id="admin-card-bps"
                type="number"
                value={cardFeeBps}
                onChange={(e) => setCardFeeBps(e.target.value)}
                className="w-full bg-[#151922] border border-[#232b3b] rounded px-2 py-1 font-mono text-white"
              />
            </div>
          </div>
          <input
            type="text"
            value={promoThreshold}
            onChange={(e) => setPromoThreshold(e.target.value)}
            placeholder="0% SEPA Promo Threshold (minor cents, optional)"
            className="w-full bg-[#151922] border border-[#232b3b] rounded px-2 py-1 font-mono text-white"
          />
          <input
            type="text"
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
            placeholder="Audit reason (required, min 3 chars)"
            className="w-full bg-[#151922] border border-[#232b3b] rounded px-2 py-1 text-white"
          />
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-1.5 rounded bg-cyan-400 text-black font-bold cursor-pointer"
            >
              Apply Override
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResetFees()}
              className="px-3 py-1.5 rounded bg-[#1f2533] text-white font-semibold cursor-pointer"
            >
              Reset
            </button>
          </div>
        </form>

        <form
          onSubmit={(e) => void handleSettleSepa(e)}
          className="p-4 rounded-xl bg-[var(--ox-bg-canvas,#0b0e14)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2.5"
        >
          <h3 className="font-bold text-white">Manual SEPA Instant Settlement</h3>
          <input
            type="text"
            value={sepaRef}
            onChange={(e) => setSepaRef(e.target.value)}
            placeholder="Remittance Reference (ONX-XXXXXXXX-XXXX)"
            className="w-full bg-[#151922] border border-[#232b3b] rounded px-2 py-1 font-mono text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={sepaAmountMinor}
              onChange={(e) => setSepaAmountMinor(e.target.value)}
              placeholder="Amount minor (cents)"
              className="bg-[#151922] border border-[#232b3b] rounded px-2 py-1 font-mono text-white"
            />
            <input
              type="text"
              value={debtorName}
              onChange={(e) => setDebtorName(e.target.value)}
              placeholder="Debtor Legal Name"
              className="bg-[#151922] border border-[#232b3b] rounded px-2 py-1 text-white"
            />
          </div>
          <input
            type="text"
            value={debtorIban}
            onChange={(e) => setDebtorIban(e.target.value)}
            placeholder="Debtor IBAN (Mod-97 verified)"
            className="w-full bg-[#151922] border border-[#232b3b] rounded px-2 py-1 font-mono text-white"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-1.5 rounded bg-emerald-500 text-black font-bold cursor-pointer"
          >
            Reconcile &amp; Trigger ONXC Delivery
          </button>
        </form>
      </div>

      {auditLog.length > 0 && (
        <div className="text-[11px] font-mono space-y-1 pt-2 border-t border-[#232b3b]">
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
