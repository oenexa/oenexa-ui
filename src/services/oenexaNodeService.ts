/**
 * OENEXA Native L1 Post-Quantum Blockchain Node Client
 * 
 * Provides direct RPC and REST interaction with oenexa-node daemon (port 8545).
 * Connects to:
 * - JSON-RPC: oen_chainInfo, oen_blockHeight, oen_blockByHeight, oen_getBalance,
 *             oen_getShieldedBalance, oen_getTurnstileStatus, oen_sendRawTransaction,
 *             oen_feeEstimate, eth_blockNumber, eth_getBalance
 * - REST: /healthz, /api/status
 */

export interface OenexaChainInfo {
  chain_id: number;
  network_id: number;
  height: number;
  tip_hash: string;
  peer_count: number;
  mempool_len: number;
  validators?: number;
  validator_addr?: string;
  base_fee: number;
  gas_limit: number;
  version: string;
  ticker: string;
}

export interface OenexaTxInfo {
  hash: string;
  type: number;
  version: number;
  nonce: number;
  from: string;
  to: string;
  amount: number;
  gasLimit: number;
  gasPrice: number;
  timestamp: number;
  dataHex?: string;
}

export interface OenexaBlockInfo {
  height: number;
  hash: string;
  prev_hash: string;
  state_root: string;
  merkle_root: string;
  timestamp: number;
  validator_addr: string;
  gas_used: number;
  gas_limit: number;
  base_fee: number;
  burned_fees: number;
  tx_count: number;
  transactions?: OenexaTxInfo[];
}

export interface OenexaFeeEstimate {
  base_fee: number;
  ultra_low_tip: number;
  standard_tip: number;
  fast_tip: number;
  transfer_ultra_low_oenexa: number;
  transfer_standard_oenexa: number;
  transfer_fast_oenexa: number;
}

export interface OenexaAccountBalance {
  balanceNanoOen: number;
  balanceOen: number;
}

export interface OenexaShieldedBalance {
  shieldedBalanceNanoOen: number;
  treeLeafCount: number;
  treeRoot: string;
}

export interface OenexaTurnstileStatus {
  total_supply_oen: number;
  transparent_supply_oen: number;
  shielded_pool_oen: number;
}

export class OenexaNodeService {
  private rpcUrl: string;

  constructor(rpcUrl?: string) {
    this.rpcUrl =
      rpcUrl ||
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OENEXA_NODE_URL) ||
      'http://127.0.0.1:8545';
  }

  public setRpcUrl(url: string) {
    this.rpcUrl = url;
  }

  public getRpcUrl(): string {
    return this.rpcUrl;
  }

  public async callJsonRpc<T>(method: string, params: unknown[] = []): Promise<T> {
    const payload = {
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params,
    };

    const res = await fetch(this.rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`JSON-RPC HTTP error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    if (data.error) {
      throw new Error(`JSON-RPC error [${data.error.code}]: ${data.error.message}`);
    }

    return data.result as T;
  }

  public async getChainInfo(): Promise<OenexaChainInfo> {
    return this.callJsonRpc<OenexaChainInfo>('oen_chainInfo', []);
  }

  public async getBlockHeight(): Promise<number> {
    try {
      const height = await this.callJsonRpc<number>('oen_blockHeight', []);
      return typeof height === 'number' ? height : parseInt(String(height), 16) || 0;
    } catch {
      const hex = await this.callJsonRpc<string>('eth_blockNumber', []);
      return parseInt(hex.replace(/^0x/i, ''), 16) || 0;
    }
  }

  public async getBlockByHeight(height: number): Promise<OenexaBlockInfo> {
    return this.callJsonRpc<OenexaBlockInfo>('oen_blockByHeight', [height]);
  }

  public async getBalance(address: string): Promise<OenexaAccountBalance> {
    const res = await this.callJsonRpc<Record<string, unknown>>('oen_getBalance', [address]);
    const nanoOen = Number(res?.balance_nano_oen ?? res?.balance ?? 0);
    const oen = typeof res?.balance_oen === 'number' ? res.balance_oen : nanoOen / 1_000_000_000;
    return {
      balanceNanoOen: nanoOen,
      balanceOen: oen,
    };
  }

  public async getShieldedBalance(): Promise<OenexaShieldedBalance> {
    const res = await this.callJsonRpc<Record<string, unknown>>('oen_getShieldedBalance', []);
    return {
      shieldedBalanceNanoOen: Number(res?.shielded_balance_nano_oen ?? 0),
      treeLeafCount: Number(res?.tree_leaf_count ?? 0),
      treeRoot: String(res?.tree_root ?? ''),
    };
  }

  public async getTurnstileStatus(): Promise<OenexaTurnstileStatus> {
    const res = await this.callJsonRpc<Record<string, unknown>>('oen_getTurnstileStatus', []);
    return {
      total_supply_oen: Number(res?.total_supply_oen ?? 0),
      transparent_supply_oen: Number(res?.transparent_supply_oen ?? 0),
      shielded_pool_oen: Number(res?.shielded_pool_oen ?? 0),
    };
  }

  public async estimateFee(): Promise<OenexaFeeEstimate> {
    return this.callJsonRpc<OenexaFeeEstimate>('oen_feeEstimate', []);
  }

  public async checkNodeHealth(): Promise<{ status: 'ONLINE' | 'OFFLINE'; url: string; height?: number }> {
    try {
      const res = await fetch(`${this.rpcUrl}/healthz`, { method: 'GET' });
      if (res.ok) {
        const height = await this.getBlockHeight().catch(() => undefined);
        return { status: 'ONLINE', url: this.rpcUrl, height };
      }
    } catch {
      // Fallback: check if JSON-RPC responds
      try {
        const height = await this.getBlockHeight();
        if (height >= 0) {
          return { status: 'ONLINE', url: this.rpcUrl, height };
        }
      } catch {
        // offline
      }
    }
    return { status: 'OFFLINE', url: this.rpcUrl };
  }
}

export const oenexaNodeService = new OenexaNodeService();
