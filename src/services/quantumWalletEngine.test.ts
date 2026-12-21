import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createQuantumWallet,
  getActiveQuantumWallet,
  importKeystoreWallet,
  isValidOnxcAddress,
  listStoredQuantumWallets,
  normalizeOnxcAddress,
  parseOnxcToNano,
  recoverQuantumWallet,
  removeQuantumWallet,
  saveQuantumWallet,
  signQuantumTransaction,
  unlockQuantumWallet,
} from './quantumWalletEngine';

describe('quantumWalletEngine', () => {
  beforeEach(() => {
    localStorage.clear();
    delete window.onxWalletWasm;
  });

  afterEach(() => {
    delete window.onxWalletWasm;
    vi.restoreAllMocks();
  });

  it('parses decimal ONXC amounts into exact nano-ONXC BigInt strings', () => {
    expect(parseOnxcToNano('1')).toBe('1000000000');
    expect(parseOnxcToNano('12.345678901')).toBe('12345678901');
    expect(parseOnxcToNano('0.000000001')).toBe('1');
    expect(() => parseOnxcToNano('0')).toThrow();
    expect(() => parseOnxcToNano('-5')).toThrow();
    expect(() => parseOnxcToNano('1.0000000001')).toThrow();
  });

  it('normalizes and validates 20-byte, 32-byte, and onxc-prefixed addresses', () => {
    const raw64 = 'aB'.repeat(32);
    expect(normalizeOnxcAddress(`onxc${raw64}`)).toBe(`0x${raw64.toLowerCase()}`);
    expect(isValidOnxcAddress(`onxc${raw64}`)).toBe(true);
    expect(isValidOnxcAddress('0x' + '11'.repeat(20))).toBe(true);
    expect(isValidOnxcAddress('0x1234')).toBe(false);
  });

  it('generates real ML-DSA-65 + SHA-3-256 + AES-256-GCM fallback wallet and verifies password unlock', async () => {
    const created = await createQuantumWallet({
      password: 'QuantumPassword!2026',
      label: 'Primary Vault',
    });

    expect(created.wallet.address).toMatch(/^0x[0-9a-f]{64}$/);
    expect(created.wallet.publicKeyHex).toMatch(/^0x[0-9a-f]{3904}$/);
    expect(created.wallet.engine).toBe('NOBLE_FALLBACK');
    expect(created.backupPhrase).toMatch(/^onx2-local-[0-9a-f]{64}-[0-9a-f]{8}$/);
    expect(created.keystoreJson).not.toContain('QuantumPassword!2026');

    const unlocked = await unlockQuantumWallet(created.keystoreJson, 'QuantumPassword!2026');
    expect(unlocked.address).toBe(created.wallet.address);

    await expect(unlockQuantumWallet(created.keystoreJson, 'WrongPassword!99')).rejects.toThrow();

    const imported = await importKeystoreWallet({
      keystoreJson: created.keystoreJson,
      password: 'QuantumPassword!2026',
      label: 'Re-imported',
    });
    expect(imported.address).toBe(created.wallet.address);

    saveQuantumWallet(imported);
    expect(listStoredQuantumWallets()).toHaveLength(1);
    expect(getActiveQuantumWallet()?.address).toBe(created.wallet.address);

    removeQuantumWallet(created.wallet.address);
    expect(listStoredQuantumWallets()).toHaveLength(0);
    expect(getActiveQuantumWallet()).toBeNull();
  });

  it('delegates create, recover, and signTransaction directly to native onxWalletWasm when loaded', async () => {
    const nativeAddr = '0x' + 'cc'.repeat(32);
    const nativePub = '0x' + 'dd'.repeat(1952);
    const sampleKeystore = JSON.stringify({ version: 1, address: nativeAddr, kdf: 'argon2id' });

    window.onxWalletWasm = {
      ready: true,
      createKeystore: vi.fn().mockResolvedValue(
        JSON.stringify({
          address: nativeAddr,
          publicKeyHex: nativePub,
          backupPhrase: 'onx2-abcd-efgh',
          keystoreJson: sampleKeystore,
        })
      ),
      recoverKeystore: vi.fn().mockResolvedValue(
        JSON.stringify({
          address: nativeAddr,
          publicKeyHex: nativePub,
          keystoreJson: sampleKeystore,
        })
      ),
      peekKeystoreAddress: vi.fn().mockResolvedValue(JSON.stringify({ address: nativeAddr })),
      unlockKeystore: vi.fn().mockResolvedValue(
        JSON.stringify({ address: nativeAddr, publicKeyHex: nativePub })
      ),
      signTransaction: vi.fn().mockResolvedValue(
        JSON.stringify({
          txHash: '0x' + 'ee'.repeat(32),
          rawTxHex: '0x010203',
          from: nativeAddr,
          to: '0x' + 'ff'.repeat(32),
          amountNano: '5000000000',
          nonce: 3,
          gasLimit: 21000,
          gasPrice: 1000,
          chainId: 1101,
        })
      ),
    };

    const created = await createQuantumWallet({ password: 'NativePassword!2026', passphrase: 'bip' });
    expect(created.wallet.engine).toBe('WASM_NATIVE');
    expect(created.backupPhrase).toBe('onx2-abcd-efgh');

    const recovered = await recoverQuantumWallet({
      backupPhrase: 'onx2-abcd-efgh',
      newPassword: 'NativePassword!2026',
    });
    expect(recovered.address).toBe(nativeAddr);

    const signed = await signQuantumTransaction({
      txType: 'transfer',
      keystoreJson: sampleKeystore,
      password: 'NativePassword!2026',
      to: '0x' + 'ff'.repeat(32),
      amountNano: '5000000000',
      nonce: 3,
      gasPrice: 1000,
      chainId: 1101,
      memo: 'pi_123',
    });
    expect(signed.txHash).toBe('0x' + 'ee'.repeat(32));
    expect(signed.rawTxHex).toBe('0x010203');
  });
});
