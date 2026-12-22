import { describe, it, expect } from 'vitest';
import {
  buildTwitterUrl,
  formatCoinCurrency,
  formatCoinNumber,
  formatOptionalDate,
  normalizeCoinSymbol,
  sanitizeAssetLogoUrl,
  sanitizeExternalUrl,
} from './coinFormatters';

describe('coinFormatters', () => {
  it('normalizes trading pairs while preserving USDT and defaulting empty input', () => {
    expect(normalizeCoinSymbol('BTCUSDT')).toBe('BTC');
    expect(normalizeCoinSymbol('  ethusdt  ')).toBe('ETH');
    expect(normalizeCoinSymbol('USDT')).toBe('USDT');
    expect(normalizeCoinSymbol('SOL')).toBe('SOL');
    expect(normalizeCoinSymbol('')).toBe('BTC');
    expect(normalizeCoinSymbol(undefined)).toBe('BTC');
  });

  it('formats currency values safely for standard, sub-cent, and invalid numbers', () => {
    expect(formatCoinCurrency(null)).toBe('N/A');
    expect(formatCoinCurrency(undefined)).toBe('N/A');
    expect(formatCoinCurrency(Number.NaN)).toBe('N/A');
    expect(formatCoinCurrency(Number.POSITIVE_INFINITY)).toBe('N/A');
    expect(formatCoinCurrency(0.0001234)).toBe('$0.000123');
    expect(formatCoinCurrency(0)).toBe('$0.00');
    expect(formatCoinCurrency(1234.5, 2)).toContain('1,234.50');
  });

  it('formats supply numbers safely', () => {
    expect(formatCoinNumber(null)).toBe('N/A');
    expect(formatCoinNumber(undefined)).toBe('N/A');
    expect(formatCoinNumber(Number.NaN)).toBe('N/A');
    expect(formatCoinNumber(21000000)).toBe((21000000).toLocaleString(undefined, { maximumFractionDigits: 0 }));
  });

  it('sanitizes external URLs and rejects unsafe protocols, control chars, or credentials', () => {
    expect(sanitizeExternalUrl('https://bitcoin.org')).toBe('https://bitcoin.org/');
    expect(sanitizeExternalUrl('http://example.com/docs')).toBe('http://example.com/docs');
    expect(sanitizeExternalUrl('https://user:pass@example.com')).toBeNull();
    expect(sanitizeExternalUrl('https://example.com/\npath')).toBeNull();
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>')).toBeNull();
    expect(sanitizeExternalUrl('not-a-url')).toBeNull();
    expect(sanitizeExternalUrl('')).toBeNull();
  });

  it('sanitizes asset logo URLs while allowing safe relative asset paths', () => {
    expect(sanitizeAssetLogoUrl('/favicon.ico')).toBe('/favicon.ico');
    expect(sanitizeAssetLogoUrl('https://coin-images.coingecko.com/btc.png')).toBe(
      'https://coin-images.coingecko.com/btc.png'
    );
    expect(sanitizeAssetLogoUrl('//evil.example.com/logo.png')).toBe('');
    expect(sanitizeAssetLogoUrl(`/${String.fromCharCode(92)}evil.example.com/logo.png`)).toBe('');
    expect(sanitizeAssetLogoUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeAssetLogoUrl(undefined)).toBe('');
  });

  it('builds safe Twitter/X URLs from handles or full URLs', () => {
    expect(buildTwitterUrl('bitcoin')).toBe('https://twitter.com/bitcoin');
    expect(buildTwitterUrl('@ethereum')).toBe('https://twitter.com/ethereum');
    expect(buildTwitterUrl('https://x.com/solana')).toBe('https://x.com/solana');
    expect(buildTwitterUrl('javascript:alert(1)')).toBeNull();
    expect(buildTwitterUrl('invalid handle')).toBeNull();
    expect(buildTwitterUrl('')).toBeNull();
  });

  it('formats optional ISO dates and ignores invalid ones', () => {
    expect(formatOptionalDate(undefined)).toBe('');
    expect(formatOptionalDate('not-a-date')).toBe('');
    expect(formatOptionalDate('2024-03-14T00:00:00Z')).not.toBe('');
  });
});
