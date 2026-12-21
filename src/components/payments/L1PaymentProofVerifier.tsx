import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { oenexaNodeService, type OenexaPaymentVerification } from '../../services/oenexaNodeService';
import { formatPaymentError, paymentStatusStyle, type FriendlyErrorDetails } from '../../services/paymentService';
import { FriendlyErrorBanner } from './PaymentUiPrimitives';

function onxcToNanoString(amountStr: string): string {
  const cleaned = amountStr.trim();
  if (!/^\d+(?:\.\d{1,9})?$/.test(cleaned)) return '0';
  const [whole, frac = ''] = cleaned.split('.');
  return (BigInt(whole) * 1_000_000_000n + BigInt(frac.padEnd(9, '0'))).toString();
}

export const L1PaymentProofVerifier: React.FC<{ defaultRecipient: string }> = ({ defaultRecipient }) => {
  const [verifyTxHash, setVerifyTxHash] = useState('');
  const [verifyRecipient, setVerifyRecipient] = useState(defaultRecipient);
  const [verifyMinOnxc, setVerifyMinOnxc] = useState('1.0');
  const [verifyMemo, setVerifyMemo] = useState('');
  const [verifyResult, setVerifyResult] = useState<OenexaPaymentVerification | null>(null);
  const [verifyError, setVerifyError] = useState<FriendlyErrorDetails | null>(null);
  const [busy, setBusy] = useState(false);

  const handleVerifyProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    setVerifyResult(null);
    if (!verifyTxHash.trim() || !verifyRecipient.trim()) {
      setVerifyError({
        title: 'Transaction hash and recipient required',
        message: 'Provide both the 0x transaction hash and expected recipient address.',
      });
      return;
    }
    setBusy(true);
    try {
      const res = await oenexaNodeService.verifyPayment({
        tx_hash: verifyTxHash.trim(),
        expected_to: verifyRecipient.trim(),
        min_amount_nano: onxcToNanoString(verifyMinOnxc),
        ...(verifyMemo.trim() ? { expected_memo_utf8: verifyMemo.trim() } : {}),
        min_confirmations: 1,
      });
      setVerifyResult(res);
    } catch (err) {
      setVerifyError(formatPaymentError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleVerifyProof(e)}
      className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-4"
    >
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-[#00F0FF]" />
        <div>
          <h2 className="text-sm font-bold text-white">Direct Layer-1 Payment Proof Verifier</h2>
          <p className="text-[11px] text-[#848E9C]">
            Cryptographically verify finality, exact amount, recipient, and memo directly on oenexa-node.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
        <div className="md:col-span-4">
          <label htmlFor="verify-tx-hash" className="block text-[#9AA4B2] font-semibold mb-1">
            Transaction Hash
          </label>
          <input
            id="verify-tx-hash"
            type="text"
            value={verifyTxHash}
            onChange={(e) => setVerifyTxHash(e.target.value)}
            placeholder="0x... (64-hex tx hash)"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3 py-2 font-mono text-white"
          />
        </div>
        <div className="md:col-span-4">
          <label htmlFor="verify-recipient" className="block text-[#9AA4B2] font-semibold mb-1">
            Expected Recipient
          </label>
          <input
            id="verify-recipient"
            type="text"
            value={verifyRecipient}
            onChange={(e) => setVerifyRecipient(e.target.value)}
            placeholder="0x... recipient address"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3 py-2 font-mono text-white"
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="verify-min-onxc" className="block text-[#9AA4B2] font-semibold mb-1">
            Min ONXC
          </label>
          <input
            id="verify-min-onxc"
            type="text"
            value={verifyMinOnxc}
            onChange={(e) => setVerifyMinOnxc(e.target.value)}
            className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3 py-2 font-mono text-white"
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="verify-memo" className="block text-[#9AA4B2] font-semibold mb-1">
            Memo (Optional)
          </label>
          <input
            id="verify-memo"
            type="text"
            value={verifyMemo}
            onChange={(e) => setVerifyMemo(e.target.value)}
            placeholder="pi_..."
            className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3 py-2 font-mono text-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Verify Payment Proof
        </button>
        {verifyResult && (
          <span
            data-testid="l1-verify-result"
            className={`px-3 py-1 rounded-full border font-mono text-xs font-bold ${paymentStatusStyle(verifyResult.status)}`}
          >
            {verifyResult.verified ? 'VERIFIED' : verifyResult.status}
            {verifyResult.block_height
              ? ` · Block #${verifyResult.block_height} (${verifyResult.confirmations} confs)`
              : ''}
          </span>
        )}
      </div>

      <FriendlyErrorBanner error={verifyError} onDismiss={() => setVerifyError(null)} />

      {verifyResult && !verifyResult.verified && verifyResult.reason && (
        <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633] text-xs font-mono text-[#9AA4B2]">
          Node verification detail: <span className="text-white">{verifyResult.reason}</span>
        </div>
      )}
    </form>
  );
};
