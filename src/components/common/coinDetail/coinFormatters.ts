/**
 * Pure formatting and sanitization utilities for the CoinDetailModal module.
 */

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:']);
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;

/**
 * Normalizes a trading pair or symbol (e.g. "BTCUSDT" -> "BTC") while
 * preserving quote symbols such as "USDT".
 */
export function normalizeCoinSymbol(symbol?: string): string {
  const rawSymbol = (symbol || 'BTC').toUpperCase().trim() || 'BTC';
  return rawSymbol.length > 4 && rawSymbol.endsWith('USDT')
    ? rawSymbol.slice(0, -4)
    : rawSymbol;
}

/**
 * Formats a USD currency value with sub-cent precision when needed.
 */
export function formatCoinCurrency(val?: number | null, precision = 2): string {
  if (val === undefined || val === null || !Number.isFinite(val)) {
    return 'N/A';
  }
  if (val < 0.01 && val > 0) {
    return `$${val.toFixed(6)}`;
  }
  return `$${val.toLocaleString(undefined, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  })}`;
}

/**
 * Formats an integer/supply figure for display.
 */
export function formatCoinNumber(val?: number | null): string {
  if (val === undefined || val === null || !Number.isFinite(val)) {
    return 'N/A';
  }
  return val.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

/**
 * Validates that an external resource URL uses http(s), contains no control
 * characters, and embeds no userinfo credentials (OWASP URL hardening).
 */
export function sanitizeExternalUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates a coin logo URL, permitting safe same-origin relative paths
 * (excluding protocol-relative "//") or sanitized http(s) URLs.
 */
export function sanitizeAssetLogoUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return '';

  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('\\')) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed) ?? '';
}

/**
 * Converts a Twitter/X handle or full URL into a validated external URL.
 */
export function buildTwitterUrl(handleOrUrl?: string): string | null {
  if (!handleOrUrl) return null;
  const trimmed = handleOrUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return sanitizeExternalUrl(trimmed);
  }

  const cleanHandle = trimmed.replace(/^@+/, '');
  if (!cleanHandle || /[\s:/?#]/.test(cleanHandle)) {
    return null;
  }
  return `https://twitter.com/${encodeURIComponent(cleanHandle)}`;
}

/**
 * Formats an ISO date string into a locale date, returning an empty string if invalid.
 */
export function formatOptionalDate(isoDate?: string): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleDateString();
}
