export type QuantumWalletEngineMode = 'WASM_NATIVE' | 'NOBLE_FALLBACK';
export type QuantumWalletMode = 'KEYSTORE' | 'WATCH_ONLY';
export type QuantumTxType = 'transfer' | 'stake' | 'unstake';

export interface StoredQuantumWallet {
  address: string;
  publicKeyHex?: string;
  label: string;
  mode: QuantumWalletMode;
  engine: QuantumWalletEngineMode;
  keystoreJson?: string;
  createdAt: string;
}

export interface CreateQuantumWalletResult {
  wallet: StoredQuantumWallet;
  backupPhrase: string;
  keystoreJson: string;
}

export interface SignQuantumTxParams {
  txType: QuantumTxType;
  keystoreJson: string;
  password: string;
  to: string;
  amountNano: string;
  nonce: number;
  gasPrice: number;
  chainId: number;
  memo?: string;
}

export interface SignedQuantumTxResult {
  txHash: string;
  rawTxHex: string;
  from: string;
  to: string;
  amountNano: string;
  nonce: number;
  gasLimit: number;
  gasPrice: number;
  chainId: number;
}

const WALLETS_STORAGE_KEY = 'oenexa_pq_wallets_v1';
const ACTIVE_WALLET_STORAGE_KEY = 'oenexa_pq_active_wallet_v1';
const WALLET_CHANGED_EVENT = 'oenexa:pq-wallet:changed';
const HEX_ADDR_RE = /^0x(?:[0-9a-fA-F]{40}|[0-9a-fA-F]{64})$/;
const MAX_UINT64 = 18446744073709551615n;

export function normalizeOnxcAddress(input: string): string {
  const trimmed = input.trim();
  if (/^onxc[0-9a-fA-F]{64}$/i.test(trimmed)) {
    return `0x${trimmed.slice(4).toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{64}$/.test(trimmed) || /^[0-9a-fA-F]{40}$/.test(trimmed)) {
    return `0x${trimmed.toLowerCase()}`;
  }
  return trimmed.startsWith('0x') || trimmed.startsWith('0X')
    ? `0x${trimmed.slice(2).toLowerCase()}`
    : trimmed;
}

export function isValidOnxcAddress(input: string): boolean {
  return HEX_ADDR_RE.test(normalizeOnxcAddress(input));
}

export function parseOnxcToNano(amountStr: string): string {
  const clean = amountStr.trim();
  if (!/^\d+(?:\.\d{1,9})?$/.test(clean)) {
    throw new Error('Enter a valid positive ONXC amount (up to 9 decimal places).');
  }
  const [wholePart, fracPart = ''] = clean.split('.');
  const nano = BigInt(wholePart) * 1_000_000_000n + BigInt(fracPart.padEnd(9, '0'));
  if (nano <= 0n || nano > MAX_UINT64) {
    throw new Error('Amount must be greater than 0 and within uint64 nano-ONXC limits.');
  }
  return nano.toString();
}

function emitWalletChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WALLET_CHANGED_EVENT));
  }
}

export function listStoredQuantumWallets(): StoredQuantumWallet[] {
  try {
    const raw = localStorage.getItem(WALLETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredQuantumWallet[]) : [];
  } catch {
    return [];
  }
}

export function getActiveQuantumWallet(): StoredQuantumWallet | null {
  const all = listStoredQuantumWallets();
  if (all.length === 0) return null;
  const activeAddr = localStorage.getItem(ACTIVE_WALLET_STORAGE_KEY);
  return all.find((w) => w.address.toLowerCase() === activeAddr?.toLowerCase()) ?? all[0];
}

export function saveQuantumWallet(
  wallet: StoredQuantumWallet,
  setActive = true
): StoredQuantumWallet[] {
  const all = listStoredQuantumWallets().filter(
    (w) => w.address.toLowerCase() !== wallet.address.toLowerCase()
  );
  const next = [wallet, ...all];
  localStorage.setItem(WALLETS_STORAGE_KEY, JSON.stringify(next));
  if (setActive) {
    localStorage.setItem(ACTIVE_WALLET_STORAGE_KEY, wallet.address);
  }
  emitWalletChanged();
  return next;
}

export function setActiveQuantumWallet(address: string): void {
  localStorage.setItem(ACTIVE_WALLET_STORAGE_KEY, normalizeOnxcAddress(address));
  emitWalletChanged();
}

export function removeQuantumWallet(address: string): StoredQuantumWallet[] {
  const target = normalizeOnxcAddress(address).toLowerCase();
  const next = listStoredQuantumWallets().filter((w) => w.address.toLowerCase() !== target);
  localStorage.setItem(WALLETS_STORAGE_KEY, JSON.stringify(next));
  if (localStorage.getItem(ACTIVE_WALLET_STORAGE_KEY)?.toLowerCase() === target) {
    if (next[0]) {
      localStorage.setItem(ACTIVE_WALLET_STORAGE_KEY, next[0].address);
    } else {
      localStorage.removeItem(ACTIVE_WALLET_STORAGE_KEY);
    }
  }
  emitWalletChanged();
  return next;
}

export function subscribeQuantumWallet(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const onEvent = () => listener();
  window.addEventListener(WALLET_CHANGED_EVENT, onEvent);
  window.addEventListener('storage', onEvent);
  return () => {
    window.removeEventListener(WALLET_CHANGED_EVENT, onEvent);
    window.removeEventListener('storage', onEvent);
  };
}

export function triggerKeystoreDownload(address: string, keystoreJson: string): void {
  const blob = new Blob([keystoreJson], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `oenexa-ml-dsa-65-${address.slice(2, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
