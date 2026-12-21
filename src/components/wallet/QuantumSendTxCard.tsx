import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Flame, Lock, Send, ShieldAlert, Zap } from 'lucide-react';
import {
  oenexaNodeService,
  type OenexaChainInfo,
  type OenexaFeeEstimate,
} from '../../services/oenexaNodeService';
import {
  isValidOnxcAddress,
  normalizeOnxcAddress,
  parseOnxcToNano,
  signQuantumTransaction,
  type QuantumTxType,
  type SignedQuantumTxResult,
  type StoredQuantumWallet,
} from '../../services/quantumWalletEngine';
import { CopyButton, ExplorerTxLink, FriendlyErrorBanner } from '../payments/PaymentUiPrimitives';

type FeeTier = 'ultra_low' | 'standard' | 'fast';

interface QuantumSendTxCardProps {
  wallet: StoredQuantumWallet;
  balanceOnxc: number;
  chainInfo: OenexaChainInfo | null;
  feeEstimate: OenexaFeeEstimate | null;
  onBroadcastSuccess: () => void;
  onRequestNewVault: () => void;
}

const MAX_MEMO_BYTES = 256;

export const QuantumSendTxCard: React.FC<QuantumSendTxCardProps> = ({
  wallet,
  balanceOnxc,
  chainInfo,
  feeEstimate,
  onBroadcastSuccess,
  onRequestNewVault,
}) => {
  const [txType, setTxType] = useState<QuantumTxType>('transfer');
  const [recipient, setRecipient] = useState('');
  const [amountOnxc, setAmountOnxc] = useState('');
  const [memo, setMemo] = useState('');
  const [feeTier, setFeeTier] = useState<FeeTier>('standard');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SignedQuantumTxResult | null>(null);

  const memoByteLen = useMemo(() => new TextEncoder().encode(memo).length, [memo]);
  const isRecipientValid = recipient.trim().length > 0 && isValidOnxcAddress(recipient);

  const selectedGasPrice = useMemo(() => {
    const base = feeEstimate?.base_fee ?? chainInfo?.base_fee ?? 1000;
    const tip =
      feeTier === 'ultra_low'
        ? (feeEstimate?.ultra_low_tip ?? 10)
        : feeTier === 'fast'
          ? (feeEstimate?.fast_tip ?? 250)
          : (feeEstimate?.standard_tip ?? 50);
    return Math.max(1000, Math.round(base + tip));
  }, [feeEstimate, chainInfo, feeTier]);

  const feeTierCards = [
    {
      id: 'ultra_low' as const,
      label: 'Ultra-Low',
      costNano: feeEstimate?.transfer_ultra_low_oenexa,
      icon: Flame,
    },
    {
      id: 'standard' as const,
      label: 'Standard',
      costNano: feeEstimate?.transfer_standard_oenexa,
      icon: Zap,
    },
    {
      id: 'fast' as const,
      label: 'Priority',
      costNano: feeEstimate?.transfer_fast_oenexa,
      icon: ArrowUpRight,
    },
  ];

  const applyBalanceFraction = (fraction: number) => {
    if (balanceOnxc <= 0) return;
    const reserve = fraction === 1 ? 0.001 : 0;
    const val = Math.max(0, balanceOnxc * fraction - reserve);
    setAmountOnxc(val.toFixed(6).replace(/\.?0+$/, ''));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    if (wallet.mode !== 'KEYSTORE' || !wallet.keystoreJson) {
      setError('Watch-only wallets cannot sign transactions. Import or create an encrypted keystore.');
      return;
    }
    if (!isRecipientValid) {
      setError('Enter a valid 0x-prefixed 32-byte or 20-byte recipient ONXC address.');
      return;
    }
    if (memoByteLen > MAX_MEMO_BYTES) {
      setError(`Payment memo exceeds ${MAX_MEMO_BYTES} UTF-8 bytes.`);
      return;
    }
    if (!password) {
      setError('Enter your vault password to sign locally with ML-DSA-65.');
      return;
    }

    let amountNano: string;
    try {
      amountNano = parseOnxcToNano(amountOnxc);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid amount');
      return;
    }

    setSubmitting(true);
    try {
      const nonce = await oenexaNodeService.getTransactionCount(wallet.address);
      const chainId = chainInfo?.chain_id || 1101;
      const signed = await signQuantumTransaction({
        txType,
        keystoreJson: wallet.keystoreJson,
        password,
        to: normalizeOnxcAddress(recipient),
        amountNano,
        nonce,
        gasPrice: selectedGasPrice,
        chainId,
        memo: txType === 'transfer' && memo.trim() ? memo.trim() : undefined,
      });
      setPassword('');
      const broadcast = await oenexaNodeService.sendRawTransaction(signed.rawTxHex);
      setReceipt({ ...signed, txHash: broadcast.txHash });
      setAmountOnxc('');
      setMemo('');
      onBroadcastSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign or broadcast transaction');
    } finally {
      setSubmitting(false);
    }
  };

  if (wallet.mode === 'WATCH_ONLY') {
    return (
      <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-extrabold text-white">Watch-Only Telemetry Mode</h3>
            <p className="text-xs text-[#9AA4B2] mt-1 leading-relaxed">
              This vault tracks live balance and L1 history without holding private keys. To sign and broadcast
              quantum-proof ML-DSA-65 transactions, create or import an encrypted keystore.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRequestNewVault}
          className="px-4 py-2.5 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:brightness-110 cursor-pointer"
        >
          Create or Import Signing Keystore
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 space-y-5 shadow-xl shadow-black/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-white">Sign &amp; Broadcast L1 Transaction</h3>
          <p className="text-xs text-[#848E9C] mt-0.5">
            Signed locally inside WebAssembly with FIPS 204 ML-DSA-65 (3,309-byte lattice signature).
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#090C11] border border-[#1F2633]">
          {(['transfer', 'stake', 'unstake'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTxType(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                txType === t
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40'
                  : 'text-[#848E9C] hover:text-white border border-transparent'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3.5">
        <div>
          <label htmlFor="send-to" className="block text-xs font-semibold text-[#9AA4B2] mb-1.5">
            {txType === 'transfer' ? 'Recipient ONXC Address' : 'Validator Sovereign Address'}
          </label>
          <input
            id="send-to"
            type="text"
            required
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x... (32-byte or 20-byte ONXC address)"
            className={`w-full bg-[#141923] border rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none ${
              recipient && !isRecipientValid
                ? 'border-amber-500/50 focus:border-amber-400'
                : 'border-[#1F2633] focus:border-[#00F0FF]'
            }`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="send-amount" className="text-xs font-semibold text-[#9AA4B2]">
              Amount (ONXC)
            </label>
            <div className="flex items-center gap-1.5 text-[10px] font-mono">
              <span className="text-[#848E9C]">Avail: {balanceOnxc.toFixed(4)}</span>
              {[
                ['25%', 0.25],
                ['50%', 0.5],
                ['MAX', 1],
              ].map(([lbl, frac]) => (
                <button
                  key={lbl as string}
                  type="button"
                  onClick={() => applyBalanceFraction(frac as number)}
                  className="px-1.5 py-0.5 rounded bg-[#141923] border border-[#252C3A] text-[#00F0FF] hover:border-[#00F0FF]/50 cursor-pointer"
                >
                  {lbl as string}
                </button>
              ))}
            </div>
          </div>
          <input
            id="send-amount"
            type="text"
            inputMode="decimal"
            required
            value={amountOnxc}
            onChange={(e) => setAmountOnxc(e.target.value)}
            placeholder="0.0000"
            className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-[#00F0FF]"
          />
        </div>

        {txType === 'transfer' && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="send-memo" className="text-xs font-semibold text-[#9AA4B2]">
                Payment Memo / Invoice ID (Optional)
              </label>
              <span
                className={`text-[10px] font-mono ${
                  memoByteLen > MAX_MEMO_BYTES ? 'text-[#F6465D]' : 'text-[#848E9C]'
                }`}
              >
                {memoByteLen} / {MAX_MEMO_BYTES} bytes
              </span>
            </div>
            <input
              id="send-memo"
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="e.g. pi_123456 (matches OENEXA merchant settlement verifier)"
              className="w-full bg-[#141923] border border-[#1F2633] rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
        )}

        <div>
          <div className="text-xs font-semibold text-[#9AA4B2] mb-1.5">
            Live EIP-1559 Network Fee Tier
          </div>
          <div className="grid grid-cols-3 gap-2">
            {feeTierCards.map(({ id, label, costNano, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setFeeTier(id)}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  feeTier === id
                    ? 'bg-[#00F0FF]/10 border-[#00F0FF]/50 text-white'
                    : 'bg-[#090C11] border-[#1F2633] text-[#848E9C] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1 text-[11px] font-bold">
                  <Icon className="w-3 h-3 text-[#00F0FF]" />
                  <span>{label}</span>
                </div>
                <div className="text-[10px] font-mono text-[#848E9C] mt-1">
                  {costNano !== undefined ? `${(costNano / 1e9).toFixed(6)} ONXC` : `${selectedGasPrice} nONXC/g`}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[#090C11] border border-[#1F2633] p-3.5 space-y-2">
          <label
            htmlFor="send-password"
            className="flex items-center gap-1.5 text-xs font-semibold text-white"
          >
            <Lock className="w-3.5 h-3.5 text-[#0ECB81]" />
            <span>Vault Password (Local ML-DSA-65 Signing Only)</span>
          </label>
          <input
            id="send-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password is never transmitted — wiped immediately after signing"
            className="w-full bg-[#141923] border border-[#252C3A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#0ECB81]"
          />
        </div>
      </div>

      <FriendlyErrorBanner error={error} onDismiss={() => setError(null)} />

      {receipt && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0ECB81]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Signed &amp; Broadcast to OENEXA L1</span>
            </span>
            <CopyButton value={receipt.txHash} label="Copy Tx" compact />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <ExplorerTxLink txHash={receipt.txHash} />
            <span className="text-[#9AA4B2]">
              Nonce #{receipt.nonce} · Chain {receipt.chainId}
            </span>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#0ECB81] text-black font-extrabold text-xs sm:text-sm hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
      >
        <Send className="w-4 h-4" />
        <span>
          {submitting
            ? 'Signing ML-DSA-65 & Broadcasting...'
            : `Sign & Broadcast ${txType.charAt(0).toUpperCase() + txType.slice(1)}`}
        </span>
      </button>
    </form>
  );
};
