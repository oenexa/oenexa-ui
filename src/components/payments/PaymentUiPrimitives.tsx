import React, { useState } from 'react';
import { AlertTriangle, Check, Copy, ExternalLink } from 'lucide-react';
import { shortenHex, type FriendlyErrorDetails } from '../../services/paymentFormatters';

const EXPLORER_BASE_URL = 'https://oenexa.com';

export const CopyButton: React.FC<{
  value: string;
  label?: string;
  compact?: boolean;
  className?: string;
}> = ({ value, label = 'Copy', compact = false, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
      className={`inline-flex items-center gap-1 rounded-lg border transition-colors cursor-pointer ${
        copied
          ? 'bg-emerald-500/15 border-emerald-500/40 text-[#0ECB81]'
          : 'bg-[#141820] border-[#252B36] text-[#9AA4B2] hover:text-white hover:border-[#00F0FF]/50'
      } ${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'} font-medium ${className}`}
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
};

export const FriendlyErrorBanner: React.FC<{
  error: FriendlyErrorDetails | string | null;
  onDismiss?: () => void;
}> = ({ error, onDismiss }) => {
  if (!error) return null;
  const details: FriendlyErrorDetails =
    typeof error === 'string' ? { title: 'Action needed', message: error } : error;

  return (
    <div
      role="alert"
      className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs space-y-1.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-[#F6465D]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{details.title}</span>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-[11px] text-[#848E9C] hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        )}
      </div>
      <p className="text-red-200/90 leading-relaxed pl-6">{details.message}</p>
      {details.hint && (
        <p className="text-[11px] text-amber-200/80 pl-6 leading-relaxed">{details.hint}</p>
      )}
      {details.issues && details.issues.length > 0 && (
        <ul className="pl-10 list-disc space-y-0.5 text-[11px] text-red-200/85 font-mono">
          {details.issues.map((issue, idx) => (
            <li key={`${issue.field}-${idx}`}>
              <span className="text-white font-semibold">{issue.field}:</span> {issue.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const ExplorerTxLink: React.FC<{ txHash: string; className?: string }> = ({
  txHash,
  className = '',
}) => {
  if (!txHash.startsWith('0x')) {
    return <span className={`font-mono text-slate-300 ${className}`}>{txHash}</span>;
  }
  return (
    <a
      href={`${EXPLORER_BASE_URL}/tx/${encodeURIComponent(txHash)}`}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1 font-mono text-[#00F0FF] hover:underline ${className}`}
      title={txHash}
    >
      <span>{shortenHex(txHash)}</span>
      <ExternalLink className="w-3 h-3 shrink-0" />
    </a>
  );
};
