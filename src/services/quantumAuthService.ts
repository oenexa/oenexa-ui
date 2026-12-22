import api from '../utils/api';
import {
  decryptQuantumVault,
  encryptQuantumVault,
  generateQuantumIdentity,
  sealPayloadWithMlKem768,
  signMessageMlDsa65,
  type EncryptedQuantumVault,
  type QuantumIdentityKeypair,
} from './quantumCryptoClient';

export interface PqHandshakeData {
  keyId: string;
  kemAlgorithm: 'ML-KEM-768';
  sigAlgorithm: 'ML-DSA-65';
  kdf: string;
  serverKemPublicKeyB64: string;
  serverSigPublicKeyB64: string;
  challengeId: string;
  challengeNonceHex: string;
  expiresAt: string;
}

export interface QuantumAuthResult {
  accessToken: string;
  token?: string;
  refreshToken?: string | null;
  username: string;
  email: string;
  pqKeyFingerprint?: string | null;
  authMethod?: string | null;
  encryptedVaultJson?: string;
  roles?: string[];
  kycTier?: string | null;
  status?: string;
}

const DEVICE_VAULT_STORAGE_KEY = 'oenexa_pq_encrypted_vault_v1';

export function saveEncryptedVaultLocally(vault: EncryptedQuantumVault): void {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(DEVICE_VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function loadEncryptedVaultLocally(): EncryptedQuantumVault | null {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(DEVICE_VAULT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EncryptedQuantumVault;
    return parsed?.v === 1 && parsed?.encryptedSecretKeyB64 ? parsed : null;
  } catch {
    return null;
  }
}

export function downloadQuantumVaultBackup(vault: EncryptedQuantumVault, label: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const safeName = (label || 'oenexa').replace(/[^a-zA-Z0-9_-]/g, '_');
  const blob = new Blob([JSON.stringify(vault, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.oenexa-pq-key.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function fetchPqHandshake(): Promise<PqHandshakeData> {
  const res = await api.get<{ success: boolean; data: PqHandshakeData }>('/api/v1/auth/pq/handshake');
  if (!res.data?.data?.serverKemPublicKeyB64) {
    throw new Error('Post-quantum handshake payload unavailable.');
  }
  return res.data.data;
}

export async function registerQuantumAccount(params: {
  username: string;
  email: string;
  password: string;
  fullName: string;
  accountType: 'individual' | 'institutional';
  entityRegNumber?: string;
  referralCode?: string;
  identity?: QuantumIdentityKeypair;
}): Promise<{ session: QuantumAuthResult; vault: EncryptedQuantumVault; identity: QuantumIdentityKeypair }> {
  const hs = await fetchPqHandshake();
  const identity = params.identity ?? (await generateQuantumIdentity());
  const vault = await encryptQuantumVault(identity, params.password);
  const vaultJson = JSON.stringify(vault);

  const proofMsg = `oenexa:pq-register:${hs.challengeNonceHex}:${params.email.toLowerCase()}:${params.username}`;
  const pqProofSignatureB64 = signMessageMlDsa65(proofMsg, identity.secretKey);

  const pqEnvelope = await sealPayloadWithMlKem768(
    hs.serverKemPublicKeyB64,
    hs.challengeId,
    hs.challengeNonceHex,
    {
      username: params.username,
      email: params.email,
      password: params.password,
      fullName: params.fullName,
      accountType: params.accountType,
      entityRegNumber: params.entityRegNumber,
      referralCode: params.referralCode,
      pqPublicKeyB64: identity.publicKeyB64,
      pqProofSignatureB64,
      encryptedVaultJson: vaultJson,
    }
  );

  const res = await api.post<QuantumAuthResult>('/api/v1/auth/register', { pqEnvelope });
  saveEncryptedVaultLocally(vault);
  return { session: res.data, vault, identity };
}

export async function loginWithQuantumEnvelope(params: {
  usernameOrEmail: string;
  password: string;
  totpCode?: string;
  rememberDevice: boolean;
}): Promise<QuantumAuthResult> {
  const hs = await fetchPqHandshake();
  const pqEnvelope = await sealPayloadWithMlKem768(
    hs.serverKemPublicKeyB64,
    hs.challengeId,
    hs.challengeNonceHex,
    params
  );
  const res = await api.post<QuantumAuthResult>('/api/v1/auth/login', { pqEnvelope });
  if (res.data?.encryptedVaultJson) {
    try {
      const parsed = JSON.parse(res.data.encryptedVaultJson) as EncryptedQuantumVault;
      if (parsed?.v === 1) saveEncryptedVaultLocally(parsed);
    } catch {
      // Ignore malformed vault
    }
  }
  return res.data;
}

export async function loginWithQuantumKeyFile(params: {
  identifier: string;
  vault: EncryptedQuantumVault;
  passphrase: string;
}): Promise<QuantumAuthResult> {
  const unlocked = await decryptQuantumVault(params.vault, params.passphrase);
  const chRes = await api.post<{
    data: { challengeId: string; messageToSign: string; pqKeyFingerprint: string };
  }>('/api/v1/auth/pq/challenge', {
    identifier: params.identifier.trim() || unlocked.fingerprint,
  });

  const { challengeId, messageToSign } = chRes.data.data;
  const signatureB64 = signMessageMlDsa65(messageToSign, unlocked.secretKey);
  const verifyRes = await api.post<QuantumAuthResult>('/api/v1/auth/pq/verify', {
    challengeId,
    signatureB64,
  });
  saveEncryptedVaultLocally(params.vault);
  return verifyRes.data;
}
