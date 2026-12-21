import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';

export interface QuantumIdentityKeypair {
  algorithm: 'ML-DSA-65';
  publicKey: Uint8Array;
  secretKey: Uint8Array;
  publicKeyB64: string;
  fingerprint: string;
}

export interface PqEncryptedEnvelope {
  kemAlgorithm: 'ML-KEM-768';
  kemCiphertextB64: string;
  ivB64: string;
  authTagB64: string;
  ciphertextB64: string;
  challengeId: string;
}

export interface EncryptedQuantumVault {
  v: 1;
  kdf: 'PBKDF2-SHA-256';
  iterations: number;
  cipher: 'AES-256-GCM';
  sigAlgorithm: 'ML-DSA-65';
  fingerprint: string;
  publicKeyB64: string;
  saltB64: string;
  ivB64: string;
  encryptedSecretKeyB64: string;
  createdAt: string;
}

const VAULT_PBKDF2_ITERATIONS = 310_000;
const KEM_DOMAIN_SEP = 'oenexa:ml-kem-768:aes-256-gcm:v1';

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

async function sha256Bytes(data: Uint8Array): Promise<Uint8Array> {
  const copy = new Uint8Array(data.length);
  copy.set(data);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return new Uint8Array(digest);
}

export async function computePublicKeyFingerprint(publicKey: Uint8Array): Promise<string> {
  const hash = await sha256Bytes(publicKey);
  return `0x${bytesToHex(hash)}`;
}

export async function generateQuantumIdentity(): Promise<QuantumIdentityKeypair> {
  const pair = ml_dsa65.keygen();
  const fingerprint = await computePublicKeyFingerprint(pair.publicKey);
  return {
    algorithm: 'ML-DSA-65',
    publicKey: pair.publicKey,
    secretKey: pair.secretKey,
    publicKeyB64: bytesToBase64(pair.publicKey),
    fingerprint,
  };
}

export function signMessageMlDsa65(messageUtf8: string, secretKey: Uint8Array): string {
  const msgBytes = new TextEncoder().encode(messageUtf8);
  const sig = ml_dsa65.sign(msgBytes, secretKey);
  return bytesToBase64(sig);
}

export async function sealPayloadWithMlKem768(
  serverKemPublicKeyB64: string,
  challengeId: string,
  challengeNonceHex: string,
  payload: Record<string, unknown>
): Promise<PqEncryptedEnvelope> {
  const serverPub = base64ToBytes(serverKemPublicKeyB64);
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(serverPub);

  const domainBytes = new TextEncoder().encode(KEM_DOMAIN_SEP);
  const aesKeyBytes = await sha256Bytes(concatBytes(sharedSecret, domainBytes));
  const aesKeyBuf = new Uint8Array(aesKeyBytes.length);
  aesKeyBuf.set(aesKeyBytes);

  const cryptoKey = await crypto.subtle.importKey('raw', aesKeyBuf.buffer, { name: 'AES-GCM' }, false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aad = new TextEncoder().encode(challengeNonceHex);
  const plainBytes = new TextEncoder().encode(JSON.stringify(payload));

  const sealedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad, tagLength: 128 },
    cryptoKey,
    plainBytes
  );

  const sealed = new Uint8Array(sealedBuffer);
  const bodyCiphertext = sealed.slice(0, sealed.length - 16);
  const authTag = sealed.slice(sealed.length - 16);

  return {
    kemAlgorithm: 'ML-KEM-768',
    kemCiphertextB64: bytesToBase64(cipherText),
    ivB64: bytesToBase64(iv),
    authTagB64: bytesToBase64(authTag),
    ciphertextB64: bytesToBase64(bodyCiphertext),
    challengeId,
  };
}

async function deriveVaultAesKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const passBytes = new TextEncoder().encode(passphrase);
  const baseKey = await crypto.subtle.importKey('raw', passBytes, 'PBKDF2', false, ['deriveKey']);
  const saltCopy = new Uint8Array(salt.length);
  saltCopy.set(salt);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltCopy.buffer, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptQuantumVault(
  identity: QuantumIdentityKeypair,
  passphrase: string
): Promise<EncryptedQuantumVault> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveVaultAesKey(passphrase, salt, VAULT_PBKDF2_ITERATIONS);
  const skCopy = new Uint8Array(identity.secretKey.length);
  skCopy.set(identity.secretKey);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, skCopy.buffer);

  return {
    v: 1,
    kdf: 'PBKDF2-SHA-256',
    iterations: VAULT_PBKDF2_ITERATIONS,
    cipher: 'AES-256-GCM',
    sigAlgorithm: 'ML-DSA-65',
    fingerprint: identity.fingerprint,
    publicKeyB64: identity.publicKeyB64,
    saltB64: bytesToBase64(salt),
    ivB64: bytesToBase64(iv),
    encryptedSecretKeyB64: bytesToBase64(new Uint8Array(encrypted)),
    createdAt: new Date().toISOString(),
  };
}

export async function decryptQuantumVault(
  vault: EncryptedQuantumVault,
  passphrase: string
): Promise<QuantumIdentityKeypair> {
  const salt = base64ToBytes(vault.saltB64);
  const iv = base64ToBytes(vault.ivB64);
  const ivCopy = new Uint8Array(iv.length);
  ivCopy.set(iv);
  const encBytes = base64ToBytes(vault.encryptedSecretKeyB64);
  const encCopy = new Uint8Array(encBytes.length);
  encCopy.set(encBytes);

  const key = await deriveVaultAesKey(passphrase, salt, vault.iterations || VAULT_PBKDF2_ITERATIONS);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivCopy.buffer }, key, encCopy.buffer);
  const secretKey = new Uint8Array(decrypted);
  const publicKey = base64ToBytes(vault.publicKeyB64);
  const fingerprint = await computePublicKeyFingerprint(publicKey);

  return {
    algorithm: 'ML-DSA-65',
    publicKey,
    secretKey,
    publicKeyB64: vault.publicKeyB64,
    fingerprint,
  };
}
