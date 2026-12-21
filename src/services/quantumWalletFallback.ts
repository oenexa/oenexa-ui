import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { sha3_256 } from '@noble/hashes/sha3.js';
import { base64ToBytes, bytesToBase64 } from './quantumCryptoClient';
import {
  normalizeOnxcAddress,
  type CreateQuantumWalletResult,
} from './quantumWalletStore';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function deriveFallbackAesKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  const saltBuf = new Uint8Array(salt.length);
  saltBuf.set(salt);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBuf.buffer, iterations: 210_000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createFallbackQuantumKeystore(
  password: string,
  label: string
): Promise<CreateQuantumWalletResult> {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  const pair = ml_dsa65.keygen(seed);
  const address = `0x${bytesToHex(sha3_256(pair.publicKey))}`;
  const publicKeyHex = `0x${bytesToHex(pair.publicKey)}`;

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aesKey = await deriveFallbackAesKey(password, salt);
  const skBuf = new Uint8Array(pair.secretKey.length);
  skBuf.set(pair.secretKey);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, skBuf.buffer);
  skBuf.fill(0);
  pair.secretKey.fill(0);

  const chk = bytesToHex(sha3_256(seed).slice(0, 4));
  const backupPhrase = `onx2-local-${bytesToHex(seed)}-${chk}`;
  seed.fill(0);

  const keystoreJson = JSON.stringify(
    {
      version: 2,
      format: 'oenexa-pq-browser-v1',
      algorithm: 'ML-DSA-65',
      address,
      publicKeyHex,
      kdf: 'PBKDF2-SHA-256',
      cipher: 'AES-256-GCM',
      saltB64: bytesToBase64(salt),
      ivB64: bytesToBase64(iv),
      ciphertextB64: bytesToBase64(new Uint8Array(ciphertext)),
    },
    null,
    2
  );

  return {
    wallet: {
      address,
      publicKeyHex,
      label: label.trim() || 'Quantum Vault',
      mode: 'KEYSTORE',
      engine: 'NOBLE_FALLBACK',
      keystoreJson,
      createdAt: new Date().toISOString(),
    },
    backupPhrase,
    keystoreJson,
  };
}

export async function unlockFallbackQuantumKeystore(
  parsedObj: Record<string, unknown>,
  password: string
): Promise<{ address: string; publicKeyHex: string }> {
  const salt = base64ToBytes(String(parsedObj.saltB64));
  const iv = base64ToBytes(String(parsedObj.ivB64));
  const ciphertext = base64ToBytes(String(parsedObj.ciphertextB64));
  const ivBuf = new Uint8Array(iv.length);
  ivBuf.set(iv);
  const ctBuf = new Uint8Array(ciphertext.length);
  ctBuf.set(ciphertext);
  const aesKey = await deriveFallbackAesKey(password, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBuf.buffer }, aesKey, ctBuf.buffer);
  new Uint8Array(plain).fill(0);
  return {
    address: normalizeOnxcAddress(String(parsedObj.address)),
    publicKeyHex: String(parsedObj.publicKeyHex ?? ''),
  };
}
