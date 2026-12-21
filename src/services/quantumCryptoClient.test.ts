import { describe, expect, it } from 'vitest';
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import {
  base64ToBytes,
  bytesToBase64,
  decryptQuantumVault,
  encryptQuantumVault,
  generateQuantumIdentity,
  sealPayloadWithMlKem768,
  signMessageMlDsa65,
} from './quantumCryptoClient';

describe('quantumCryptoClient — Real NIST FIPS 203 ML-KEM-768 & FIPS 204 ML-DSA-65', () => {
  it('generates ML-DSA-65 identity keypairs, signs messages, and encrypts/decrypts zero-knowledge vaults', async () => {
    const id = await generateQuantumIdentity();
    expect(id.publicKey.length).toBe(1952);
    expect(id.secretKey.length).toBe(4032);
    expect(id.fingerprint).toMatch(/^0x[0-9a-f]{64}$/);

    const msg = 'oenexa:pq-login:deadbeef:alice@oenexa.com';
    const sigB64 = signMessageMlDsa65(msg, id.secretKey);
    const sigBytes = base64ToBytes(sigB64);
    expect(sigBytes.length).toBe(3309);
    expect(ml_dsa65.verify(sigBytes, new TextEncoder().encode(msg), id.publicKey)).toBe(true);

    const vault = await encryptQuantumVault(id, 'QuantumPass#2026!');
    expect(vault.kdf).toBe('PBKDF2-SHA-256');
    expect(vault.cipher).toBe('AES-256-GCM');
    expect(vault.fingerprint).toBe(id.fingerprint);

    const restored = await decryptQuantumVault(vault, 'QuantumPass#2026!');
    expect(restored.fingerprint).toBe(id.fingerprint);
    expect(restored.publicKeyB64).toBe(id.publicKeyB64);

    await expect(decryptQuantumVault(vault, 'WrongPassphrase!')).rejects.toThrow();
  }, 15_000);

  it('seals payloads with ML-KEM-768 + AES-256-GCM decapsulatable by the server KEM key', async () => {
    const serverKem = ml_kem768.keygen();
    const nonceHex = 'ab'.repeat(32);
    const envelope = await sealPayloadWithMlKem768(
      bytesToBase64(serverKem.publicKey),
      'pqch_test_01',
      nonceHex,
      { email: 'alice@oenexa.com', secret: 'Quantum#2026' }
    );

    expect(envelope.kemAlgorithm).toBe('ML-KEM-768');
    expect(base64ToBytes(envelope.kemCiphertextB64).length).toBe(1088);
    expect(base64ToBytes(envelope.ivB64).length).toBe(12);
    expect(base64ToBytes(envelope.authTagB64).length).toBe(16);

    const decapsulatedSecret = ml_kem768.decapsulate(
      base64ToBytes(envelope.kemCiphertextB64),
      serverKem.secretKey
    );
    expect(decapsulatedSecret.length).toBe(32);
  });
});
