export class PaymentApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly issues?: Array<{ field: string; code: string; message: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    issues?: Array<{ field: string; code: string; message: string }>
  ) {
    super(message);
    this.name = 'PaymentApiError';
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}

export interface FriendlyErrorDetails {
  title: string;
  message: string;
  hint?: string;
  issues?: Array<{ field: string; code: string; message: string }>;
}

const ERROR_HINTS: Record<string, { title: string; hint: string }> = {
  COMPLIANCE_UNAVAILABLE: {
    title: 'Identity verification (KYC) service required',
    hint: 'On-ramp order creation is protected by the fail-closed compliance gate. Connect KYC_SERVICE_URL on the gateway or sign in with a verified profile.',
  },
  COMPLIANCE_BLOCKED: {
    title: 'Compliance limit or restriction',
    hint: 'Check your daily/monthly tier limit or destination address screening status.',
  },
  RAIL_DISABLED: {
    title: 'Payment rail temporarily paused',
    hint: 'Switch to another active rail or retry once the operator re-enables this rail.',
  },
  VALIDATION_ERROR: {
    title: 'Please check the highlighted details',
    hint: 'Correct the input fields below and submit again.',
  },
  UNDERPAID: {
    title: 'Transaction amount below required invoice',
    hint: 'Verify you entered the full amount in ONXC matching the payment instructions.',
  },
  MEMO_MISMATCH: {
    title: 'Payment reference memo did not match',
    hint: 'Include the exact intent ID in the ONXC transfer memo, or disable strict memo matching if settling manually.',
  },
  NOT_FOUND: {
    title: 'Record not found',
    hint: 'Double-check the ID or wait 2–5 seconds for the transaction to finalize in a block.',
  },
  INSUFFICIENT_CONFIRMATIONS: {
    title: 'Waiting for block confirmations',
    hint: 'The transaction is in a block and accumulating confirmations. Retry in a few seconds.',
  },
  ADMIN_AUTH_REQUIRED: {
    title: 'Invalid or missing Admin Token',
    hint: 'Provide the valid ONRAMP_ADMIN_TOKEN configured on the payment service.',
  },
  RATE_LIMIT_EXCEEDED: {
    title: 'Too many requests',
    hint: 'Please wait a moment before creating another payment order.',
  },
};

export function formatPaymentError(err: unknown): FriendlyErrorDetails {
  if (err instanceof PaymentApiError) {
    const mapped = ERROR_HINTS[err.code];
    if (!mapped && /stripe/i.test(err.message)) {
      return {
        title: 'Card checkout not yet enabled on this gateway',
        message: err.message,
        hint: 'Use SEPA Instant or configure STRIPE_SECRET_KEY on oenexa-pay to enable card payments.',
        issues: err.issues,
      };
    }
    return {
      title: mapped?.title || 'Request could not be completed',
      message: err.message,
      hint: mapped?.hint,
      issues: err.issues,
    };
  }
  return {
    title: 'Connection or processing error',
    message: err instanceof Error ? err.message : 'Unexpected payment service error',
  };
}

export function formatMinorCurrency(minorStr: string, currency = 'EUR', decimals = 2): string {
  const raw = BigInt(minorStr || '0');
  const negative = raw < 0n;
  const abs = negative ? -raw : raw;
  const symbol = currency === 'EUR' ? '€' : currency === 'USD' ? '$' : currency === 'GBP' ? '£' : `${currency} `;
  if (decimals <= 0) {
    return `${negative ? '-' : ''}${symbol}${abs.toString()}`;
  }
  const factor = 10n ** BigInt(decimals);
  const whole = abs / factor;
  const frac = (abs % factor).toString().padStart(decimals, '0');
  return `${negative ? '-' : ''}${symbol}${whole.toString()}.${frac}`;
}

export function formatNanoOnxc(nanoStr: string | null | undefined, decimals = 4): string {
  if (!nanoStr) return decimals <= 0 ? '0' : `0.${'0'.repeat(decimals)}`;
  const raw = BigInt(nanoStr);
  const negative = raw < 0n;
  const abs = negative ? -raw : raw;
  const whole = abs / 1_000_000_000n;
  if (decimals <= 0) {
    return `${negative ? '-' : ''}${whole.toString()}`;
  }
  const frac = (abs % 1_000_000_000n).toString().padStart(9, '0').slice(0, decimals);
  return `${negative ? '-' : ''}${whole.toString()}.${frac}`;
}

export function formatBpsPercent(bpsStr: string | number | null | undefined): string {
  const n = Number(bpsStr ?? 0);
  if (!Number.isFinite(n)) return '0.00%';
  return `${(n / 100).toFixed(2)}%`;
}

export function shortenHex(value: string, head = 10, tail = 8): string {
  if (!value || value.length <= head + tail + 3) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

export function paymentStatusStyle(status: string): string {
  switch (status) {
    case 'DELIVERED':
    case 'SETTLED':
    case 'VERIFIED':
      return 'bg-emerald-500/15 text-[#0ECB81] border-emerald-500/40';
    case 'FAILED':
    case 'DISPUTED':
    case 'REFUNDED':
    case 'UNDERPAID':
    case 'MEMO_MISMATCH':
    case 'RECIPIENT_MISMATCH':
    case 'NOT_FOUND':
      return 'bg-red-500/15 text-[#F6465D] border-red-500/40';
    case 'MANUAL_REVIEW':
    case 'PARTIALLY_REFUNDED':
    case 'PENDING':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    default:
      return 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40';
  }
}
