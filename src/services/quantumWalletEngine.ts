import {
  createFallbackQuantumKeystore,
  unlockFallbackQuantumKeystore,
} from './quantumWalletFallback';
import {
  isValidOnxcAddress,
  normalizeOnxcAddress,
  type CreateQuantumWalletResult,
  type QuantumWalletEngineMode,
  type SignedQuantumTxResult,
  type SignQuantumTxParams,
  type StoredQuantumWallet,
} from './quantumWalletStore';

export * from './quantumWalletStore';

interface OnxWalletWasmApi {
  ready: boolean;
  createKeystore: (password: string, passphrase: string) => Promise<string>;
  recoverKeystore: (backupPhrase: string, passphrase: string, newPassword: string) => Promise<string>;
  peekKeystoreAddress: (keystoreJson: string) => Promise<string>;
  unlockKeystore: (keystoreJson: string, password: string) => Promise<string>;
  signTransaction: (reqJson: string) => Promise<string>;
}

interface GoWasmRunner {
  importObject: WebAssembly.Imports;
  run: (instance: WebAssembly.Instance) => Promise<void> | void;
}

declare global {
  interface Window {
    onxWalletWasm?: OnxWalletWasmApi;
    Go?: new () => GoWasmRunner;
  }
}

let wasmLoadPromise: Promise<QuantumWalletEngineMode> | null = null;

function getWasmBaseUrl(): string {
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OENEXA_WASM_URL) {
    return String(import.meta.env.VITE_OENEXA_WASM_URL).replace(/\/$/, '');
  }
  return '/wasm';
}

function loadScriptOnce(src: string, timeoutMs = 4000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('DOM unavailable'));
      return;
    }
    if (typeof window.Go === 'function') {
      resolve();
      return;
    }
    const timer = setTimeout(() => reject(new Error(`Timed out loading ${src}`)), timeoutMs);
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.onxWasmExec = '1';
    script.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timer);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(script);
  });
}

async function waitForWasmReady(timeoutMs = 3500): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (typeof window !== 'undefined' && window.onxWalletWasm?.ready) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 35));
  }
  return Boolean(typeof window !== 'undefined' && window.onxWalletWasm?.ready);
}

export function getLoadedWasmMode(): QuantumWalletEngineMode {
  if (typeof window !== 'undefined' && window.onxWalletWasm?.ready) {
    return 'WASM_NATIVE';
  }
  return 'NOBLE_FALLBACK';
}

export async function ensureQuantumWalletEngine(): Promise<QuantumWalletEngineMode> {
  if (typeof window === 'undefined') return 'NOBLE_FALLBACK';
  if (window.onxWalletWasm?.ready) return 'WASM_NATIVE';
  if (typeof WebAssembly === 'undefined' || typeof fetch !== 'function') return 'NOBLE_FALLBACK';
  if (wasmLoadPromise) return wasmLoadPromise;

  wasmLoadPromise = (async () => {
    try {
      const base = getWasmBaseUrl();
      if (typeof window.Go !== 'function') {
        const probe = await fetch(`${base}/wasm_exec.js`, { method: 'HEAD' });
        if (!probe.ok) return 'NOBLE_FALLBACK';
        await loadScriptOnce(`${base}/wasm_exec.js`);
      }
      if (typeof window.Go !== 'function') return 'NOBLE_FALLBACK';

      const go = new window.Go();
      const resp = await fetch(`${base}/onx-wallet.wasm`);
      if (!resp.ok) return 'NOBLE_FALLBACK';

      let instance: WebAssembly.Instance;
      if (typeof WebAssembly.instantiateStreaming === 'function') {
        try {
          const streamed = await WebAssembly.instantiateStreaming(resp.clone(), go.importObject);
          instance = streamed.instance;
        } catch {
          const bytes = await resp.arrayBuffer();
          instance = (await WebAssembly.instantiate(bytes, go.importObject)).instance;
        }
      } else {
        const bytes = await resp.arrayBuffer();
        instance = (await WebAssembly.instantiate(bytes, go.importObject)).instance;
      }
      void go.run(instance);
      return (await waitForWasmReady()) ? 'WASM_NATIVE' : 'NOBLE_FALLBACK';
    } catch {
      return 'NOBLE_FALLBACK';
    } finally {
      if (!window.onxWalletWasm?.ready) {
        wasmLoadPromise = null;
      }
    }
  })();

  return wasmLoadPromise;
}

export async function createQuantumWallet(params: {
  password: string;
  passphrase?: string;
  label?: string;
}): Promise<CreateQuantumWalletResult> {
  const { password, passphrase = '', label = 'Quantum Vault' } = params;
  if (password.length < 8) throw new Error('Vault password must be at least 8 characters.');

  const engine = await ensureQuantumWalletEngine();
  if (engine === 'WASM_NATIVE' && window.onxWalletWasm?.ready) {
    const raw = await window.onxWalletWasm.createKeystore(password, passphrase);
    const parsed = JSON.parse(raw) as {
      address: string;
      publicKeyHex: string;
      backupPhrase: string;
      keystoreJson: string;
    };
    return {
      wallet: {
        address: normalizeOnxcAddress(parsed.address),
        publicKeyHex: parsed.publicKeyHex,
        label: label.trim() || 'Quantum Vault',
        mode: 'KEYSTORE',
        engine: 'WASM_NATIVE',
        keystoreJson: parsed.keystoreJson,
        createdAt: new Date().toISOString(),
      },
      backupPhrase: parsed.backupPhrase,
      keystoreJson: parsed.keystoreJson,
    };
  }

  return createFallbackQuantumKeystore(password, label);
}

export async function recoverQuantumWallet(params: {
  backupPhrase: string;
  passphrase?: string;
  newPassword: string;
  label?: string;
}): Promise<StoredQuantumWallet> {
  const { backupPhrase, passphrase = '', newPassword, label = 'Recovered Quantum Vault' } = params;
  if (!backupPhrase.trim()) throw new Error('Backup recovery phrase is required.');
  if (newPassword.length < 8) throw new Error('New vault password must be at least 8 characters.');

  const engine = await ensureQuantumWalletEngine();
  if (engine !== 'WASM_NATIVE' || !window.onxWalletWasm?.ready) {
    throw new Error('Native onx-wallet.wasm engine is required to recover onx2- phrases.');
  }

  const raw = await window.onxWalletWasm.recoverKeystore(backupPhrase.trim(), passphrase, newPassword);
  const parsed = JSON.parse(raw) as { address: string; publicKeyHex: string; keystoreJson: string };
  return {
    address: normalizeOnxcAddress(parsed.address),
    publicKeyHex: parsed.publicKeyHex,
    label: label.trim() || 'Recovered Quantum Vault',
    mode: 'KEYSTORE',
    engine: 'WASM_NATIVE',
    keystoreJson: parsed.keystoreJson,
    createdAt: new Date().toISOString(),
  };
}

export async function importKeystoreWallet(params: {
  keystoreJson: string;
  password?: string;
  label?: string;
}): Promise<StoredQuantumWallet> {
  const trimmed = params.keystoreJson.trim();
  if (!trimmed) throw new Error('Paste or select a valid encrypted keystore JSON.');

  const parsedObj = JSON.parse(trimmed) as Record<string, unknown>;
  if (parsedObj.format === 'oenexa-pq-browser-v1') {
    const addr = normalizeOnxcAddress(String(parsedObj.address ?? ''));
    if (!isValidOnxcAddress(addr)) throw new Error('Invalid address in keystore JSON.');
    if (params.password) await unlockFallbackQuantumKeystore(parsedObj, params.password);
    return {
      address: addr,
      publicKeyHex: typeof parsedObj.publicKeyHex === 'string' ? parsedObj.publicKeyHex : undefined,
      label: params.label?.trim() || 'Imported Quantum Vault',
      mode: 'KEYSTORE',
      engine: 'NOBLE_FALLBACK',
      keystoreJson: trimmed,
      createdAt: new Date().toISOString(),
    };
  }

  const engine = await ensureQuantumWalletEngine();
  if (engine === 'WASM_NATIVE' && window.onxWalletWasm?.ready) {
    const resRaw = params.password
      ? await window.onxWalletWasm.unlockKeystore(trimmed, params.password)
      : await window.onxWalletWasm.peekKeystoreAddress(trimmed);
    const res = JSON.parse(resRaw) as { address: string; publicKeyHex?: string };
    return {
      address: normalizeOnxcAddress(res.address),
      publicKeyHex: res.publicKeyHex,
      label: params.label?.trim() || 'Imported Quantum Vault',
      mode: 'KEYSTORE',
      engine: 'WASM_NATIVE',
      keystoreJson: trimmed,
      createdAt: new Date().toISOString(),
    };
  }

  const addr = normalizeOnxcAddress(String(parsedObj.address ?? ''));
  if (!isValidOnxcAddress(addr)) throw new Error('Could not parse ONXC address from keystore JSON.');
  return {
    address: addr,
    label: params.label?.trim() || 'Imported Quantum Vault',
    mode: 'KEYSTORE',
    engine: 'WASM_NATIVE',
    keystoreJson: trimmed,
    createdAt: new Date().toISOString(),
  };
}

export async function unlockQuantumWallet(
  keystoreJson: string,
  password: string
): Promise<{ address: string; publicKeyHex: string }> {
  const parsedObj = JSON.parse(keystoreJson) as Record<string, unknown>;
  if (parsedObj.format === 'oenexa-pq-browser-v1') {
    return unlockFallbackQuantumKeystore(parsedObj, password);
  }

  const engine = await ensureQuantumWalletEngine();
  if (engine !== 'WASM_NATIVE' || !window.onxWalletWasm?.ready) {
    throw new Error('Native onx-wallet.wasm engine is required to unlock Argon2id keystores.');
  }
  const raw = await window.onxWalletWasm.unlockKeystore(keystoreJson, password);
  const res = JSON.parse(raw) as { address: string; publicKeyHex: string };
  return { address: normalizeOnxcAddress(res.address), publicKeyHex: res.publicKeyHex };
}

export async function signQuantumTransaction(
  params: SignQuantumTxParams
): Promise<SignedQuantumTxResult> {
  const engine = await ensureQuantumWalletEngine();
  if (engine !== 'WASM_NATIVE' || !window.onxWalletWasm?.ready) {
    throw new Error(
      'Native onx-wallet.wasm ML-DSA-65 signer is offline. Ensure /wasm/onx-wallet.wasm is reachable from oenexa-node.'
    );
  }
  const payload = JSON.stringify({
    txType: params.txType,
    keystoreJson: params.keystoreJson,
    password: params.password,
    to: normalizeOnxcAddress(params.to),
    amountNano: params.amountNano,
    nonce: params.nonce,
    gasPrice: params.gasPrice,
    chainId: params.chainId,
    ...(params.memo ? { memo: params.memo } : {}),
  });
  const raw = await window.onxWalletWasm.signTransaction(payload);
  return JSON.parse(raw) as SignedQuantumTxResult;
}
