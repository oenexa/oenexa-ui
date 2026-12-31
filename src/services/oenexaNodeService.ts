/**
 * OENEXA Native L1 Post-Quantum Blockchain Node Client
 * 
 * Provides direct RPC and REST interaction with oenexa-node daemon (port 8545).
 * Connects to:
 * - JSON-RPC: onxc_chainInfo, onxc_blockHeight, onxc_blockByHeight, onxc_getBalance,
 *             onxc_getShieldedBalance, onxc_getTurnstileStatus, onxc_sendRawTransaction,
 *             onxc_feeEstimate, eth_blockNumber, eth_getBalance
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
  balanceNanoOnxc: number;
  balanceOnxc: number;
}

export interface OenexaShieldedBalance {
  shieldedBalanceNanoOnxc: number;
  treeLeafCount: number;
  treeRoot: string;
}

export interface OenexaTurnstileStatus {
  total_supply_onxc: number;
  transparent_supply_onxc: number;
  shielded_pool_onxc: number;
}

export interface OenexaPaymentVerification {
  verified: boolean;
  finalized: boolean;
  status: string;
  reason?: string;
  tx_hash: string;
  from?: string;
  to?: string;
  amount_nano_onxc?: string;
  amount_onxc?: number;
  block_height?: number;
  block_hash?: string;
  confirmations: number;
  memo_hex?: string;
  memo_utf8?: string;
  timestamp?: number;
}

export interface OenexaAddressTx {
  hash: string;
  type: number;
  direction: 'INBOUND' | 'OUTBOUND' | 'SELF';
  status: string;
  nonce: number;
  from: string;
  to: string;
  amount_nano_onxc: string;
  amount_onxc: number;
  block_height: number;
  block_hash?: string;
  confirmations: number;
  timestamp: number;
  memo_hex?: string;
  memo_utf8?: string;
}

export interface OenexaTxReceipt {
  transactionHash: string;
  transactionIndex: string;
  blockHash: string;
  blockNumber: string;
  from: string;
  to?: string;
  gasUsed: string;
  effectiveGasPrice: string;
  status: string;
  error?: string;
}

export class OenexaNodeService {
  private rpcUrl: string;

  constructor(rpcUrl?: string) {
    const isRemoteBrowser =
      typeof window !== 'undefined' &&
      Boolean(window.location?.hostname) &&
      !['localhost', '127.0.0.1'].includes(window.location.hostname);
    this.rpcUrl =
      rpcUrl ||
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OENEXA_NODE_URL) ||
      (isRemoteBrowser ? '/rpc' : 'http://127.0.0.1:8545');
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
    return this.callJsonRpc<OenexaChainInfo>('onxc_chainInfo', []);
  }

  public async getBlockHeight(): Promise<number> {
    let value: unknown;
    try {
      value = await this.callJsonRpc<unknown>('onxc_blockHeight', []);
    } catch {
      value = await this.callJsonRpc<unknown>('eth_blockNumber', []);
    }
    const height = typeof value === 'string' && /^(?:[0-9]+|0[xX][0-9a-fA-F]+)$/.test(value)
      ? Number(value)
      : value;
    if (typeof height !== 'number' || !Number.isSafeInteger(height) || height < 0) {
      throw new Error('Invalid block height');
    }
    return height;
  }

  public async getBlockByHeight(height: number): Promise<OenexaBlockInfo> {
    return this.callJsonRpc<OenexaBlockInfo>('onxc_blockByHeight', [height]);
  }

  public async getBalance(address: string): Promise<OenexaAccountBalance> {
    const res = await this.callJsonRpc<Record<string, unknown>>('onxc_getBalance', [address]);
    const nanoOnxc = Number(res?.balance_nano_onxc ?? res?.balance ?? 0);
    const onxc = typeof res?.balance_onxc === 'number' ? res.balance_onxc : nanoOnxc / 1_000_000_000;
    return {
      balanceNanoOnxc: nanoOnxc,
      balanceOnxc: onxc,
    };
  }

  public async getTransactionCount(address: string): Promise<number> {
    const res = await this.callJsonRpc<Record<string, unknown> | number | string>(
      'onxc_getTransactionCount',
      [address]
    );
    if (typeof res === 'number') return res;
    if (typeof res === 'string') {
      return res.startsWith('0x') ? parseInt(res.slice(2), 16) || 0 : parseInt(res, 10) || 0;
    }
    const raw = res?.nonce ?? 0;
    return typeof raw === 'number' ? raw : Number(raw) || 0;
  }

  public async sendRawTransaction(rawTxHex: string): Promise<{ txHash: string }> {
    const res = await this.callJsonRpc<Record<string, unknown> | string>('onxc_sendRawTransaction', [
      rawTxHex,
    ]);
    const rawHash = typeof res === 'string' ? res : String(res?.tx_hash ?? res?.txHash ?? '');
    if (!rawHash) {
      throw new Error('Node accepted transaction but returned no tx_hash');
    }
    return {
      txHash: rawHash.startsWith('0x') ? rawHash : `0x${rawHash}`,
    };
  }

  public async getShieldedBalance(): Promise<OenexaShieldedBalance> {
    const res = await this.callJsonRpc<Record<string, unknown>>('onxc_getShieldedBalance', []);
    return {
      shieldedBalanceNanoOnxc: Number(res?.shielded_balance_nano_onxc ?? 0),
      treeLeafCount: Number(res?.tree_leaf_count ?? 0),
      treeRoot: String(res?.tree_root ?? ''),
    };
  }

  public async getTurnstileStatus(): Promise<OenexaTurnstileStatus> {
    const res = await this.callJsonRpc<Record<string, unknown>>('onxc_getTurnstileStatus', []);
    const toOnxc = (nanoVal: unknown, unitVal: unknown) =>
      nanoVal !== undefined ? Number(nanoVal) / 1_000_000_000 : Number(unitVal ?? 0);
    return {
      total_supply_onxc: toOnxc(res?.total_supply_nano_onxc, res?.total_supply_onxc),
      transparent_supply_onxc: toOnxc(res?.transparent_supply_nano_onxc, res?.transparent_supply_onxc),
      shielded_pool_onxc: toOnxc(res?.shielded_supply_nano_onxc, res?.shielded_pool_onxc),
    };
  }

  public async estimateFee(): Promise<OenexaFeeEstimate> {
    return this.callJsonRpc<OenexaFeeEstimate>('onxc_feeEstimate', []);
  }

  public async verifyPayment(params: {
    tx_hash: string;
    expected_to: string;
    min_amount_nano: string;
    expected_memo_utf8?: string;
    expected_memo_hex?: string;
    min_confirmations?: number;
  }): Promise<OenexaPaymentVerification> {
    return this.callJsonRpc<OenexaPaymentVerification>('onxc_verifyPayment', [params]);
  }

  public async getAddressTransactions(address: string, limit = 25): Promise<OenexaAddressTx[]> {
    const list = await this.callJsonRpc<OenexaAddressTx[]>('onxc_getAddressTransactions', [address, limit]);
    return Array.isArray(list) ? list : [];
  }

  public async getTransactionReceipt(txHash: string): Promise<OenexaTxReceipt | null> {
    return this.callJsonRpc<OenexaTxReceipt | null>('onxc_getTransactionReceipt', [txHash]);
  }

  public async getTransactionByHash(txHash: string): Promise<OenexaTxInfo | null> {
    return this.callJsonRpc<OenexaTxInfo | null>('onxc_getTransactionByHash', [txHash]);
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
