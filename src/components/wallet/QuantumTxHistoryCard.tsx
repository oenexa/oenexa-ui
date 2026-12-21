import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Lock, RefreshCw, Repeat, Shield } from 'lucide-react';
import type {
  OenexaAddressTx,
  OenexaShieldedBalance,
  OenexaTurnstileStatus,
} from '../../services/oenexaNodeService';
import { formatNanoOnxc, shortenHex } from '../../services/paymentFormatters';
import { ExplorerTxLink } from '../payments/PaymentUiPrimitives';

interface QuantumTxHistoryCardProps {
  transactions: OenexaAddressTx[];
  shielded: OenexaShieldedBalance | null;
  turnstile: OenexaTurnstileStatus | null;
  loading: boolean;
  onRefresh: () => void;
}

export const QuantumTxHistoryCard: React.FC<QuantumTxHistoryCardProps> = ({
  transactions,
  shielded,
  turnstile,
  loading,
  onRefresh,
}) => {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] overflow-hidden shadow-xl shadow-black/30">
        <div className="px-5 py-4 border-b border-[#1F2633] flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white">Confirmed L1 Transaction History</h3>
            <p className="text-[11px] text-[#848E9C]">
              Live indexed feed from oenexa-node (`onxc_getAddressTransactions`).
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141923] border border-[#252C3A] text-xs font-semibold text-[#9AA4B2] hover:text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#848E9C]">
            No confirmed L1 transactions yet for this sovereign address. Receive ONXC or buy via SEPA/Card to get started.
          </div>
        ) : (
          <div className="divide-y divide-[#1F2633]/60 max-h-[380px] overflow-y-auto">
            {transactions.map((tx) => {
              const isInbound = tx.direction === 'INBOUND';
              const isSelf = tx.direction === 'SELF';
              const Icon = isSelf ? Repeat : isInbound ? ArrowDownLeft : ArrowUpRight;
              const badgeStyle = isSelf
                ? 'bg-slate-500/15 text-slate-300 border-slate-500/35'
                : isInbound
                  ? 'bg-emerald-500/15 text-[#0ECB81] border-emerald-500/35'
                  : 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/35';

              return (
                <div
                  key={tx.hash}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#141923]/50 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-white">{tx.direction}</span>
                        <ExplorerTxLink txHash={tx.hash} className="text-[11px]" />
                        {tx.memo_utf8 && (
                          <span className="px-1.5 py-0.5 rounded bg-violet-500/15 border border-violet-500/35 text-violet-300 text-[10px] font-mono">
                            memo: {tx.memo_utf8}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-[#848E9C] truncate">
                        {isInbound ? `From ${shortenHex(tx.from)}` : `To ${shortenHex(tx.to)}`} · Block #
                        {tx.block_height.toLocaleString()} · {tx.confirmations} conf
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div
                      className={`text-xs font-extrabold tabular-nums ${
                        isInbound ? 'text-[#0ECB81]' : 'text-white'
                      }`}
                    >
                      {isInbound ? '+' : '-'}
                      {formatNanoOnxc(tx.amount_nano_onxc, 4)} ONXC
                    </div>
                    <div className="text-[10px] text-[#848E9C]">Nonce #{tx.nonce}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Shielded Pool & Turnstile Supply Telemetry */}
      <div className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0ECB81]" />
            <h3 className="text-sm font-extrabold text-white">Dual-Pool Shielded &amp; Turnstile Telemetry</h3>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[#0ECB81] text-[10px] font-mono font-bold">
            <Lock className="w-3 h-3" />
            INVARIANT SECURE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
            <div className="text-[10px] uppercase tracking-wider text-[#848E9C] font-semibold">
              Transparent Supply
            </div>
            <div className="text-sm font-mono font-bold text-white mt-1 tabular-nums">
              {turnstile ? `${turnstile.transparent_supply_onxc.toLocaleString(undefined, { maximumFractionDigits: 2 })} ONXC` : '—'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
            <div className="text-[10px] uppercase tracking-wider text-[#848E9C] font-semibold">
              Shielded Pool Balance
            </div>
            <div className="text-sm font-mono font-bold text-[#00F0FF] mt-1 tabular-nums">
              {shielded
                ? `${(shielded.shieldedBalanceNanoOnxc / 1e9).toLocaleString(undefined, { maximumFractionDigits: 4 })} ONXC`
                : '—'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#090C11] border border-[#1F2633]">
            <div className="text-[10px] uppercase tracking-wider text-[#848E9C] font-semibold">
              Commitment Tree Leaves
            </div>
            <div className="text-sm font-mono font-bold text-white mt-1 tabular-nums">
              {shielded ? shielded.treeLeafCount.toLocaleString() : '—'}
              {shielded?.treeRoot && (
                <span className="block text-[10px] text-[#848E9C] font-normal mt-0.5">
                  Root {shortenHex(shielded.treeRoot, 8, 6)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
