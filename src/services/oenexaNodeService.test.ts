import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { OenexaNodeService } from './oenexaNodeService';

describe('OenexaNodeService Suite', () => {
  let service: OenexaNodeService;

  beforeEach(() => {
    service = new OenexaNodeService('http://127.0.0.1:8545');
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('correctly configures and returns RPC URL', () => {
    expect(service.getRpcUrl()).toBe('http://127.0.0.1:8545');
    service.setRpcUrl('http://192.168.1.100:8545');
    expect(service.getRpcUrl()).toBe('http://192.168.1.100:8545');
  });

  it('retrieves chain info via onxc_chainInfo', async () => {
    const mockChainInfo = {
      chain_id: 1101,
      network_id: 1101,
      height: 42000,
      tip_hash: '0x1234abcd',
      peer_count: 12,
      mempool_len: 3,
      base_fee: 1000,
      gas_limit: 30000000,
      version: '1.0.0',
      ticker: 'ONXC',
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        jsonrpc: '2.0',
        id: 1,
        result: mockChainInfo,
      }),
    } as Response);

    const info = await service.getChainInfo();
    expect(info.chain_id).toBe(1101);
    expect(info.ticker).toBe('ONXC');
    expect(info.height).toBe(42000);
    expect(fetch).toHaveBeenCalledWith('http://127.0.0.1:8545', expect.objectContaining({
      method: 'POST',
    }));
  });

  it('retrieves block height via onxc_blockHeight', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        jsonrpc: '2.0',
        id: 1,
        result: 98765,
      }),
    } as Response);

    const height = await service.getBlockHeight();
    expect(height).toBe(98765);
  });

  it('falls back to eth_blockNumber if onxc_blockHeight fails', async () => {
    global.fetch = vi
      .fn()
      .mockRejectedValueOnce(new Error('Method not found'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          jsonrpc: '2.0',
          id: 2,
          result: '0x186a0', // 100000 in hex
        }),
      } as Response);

    const height = await service.getBlockHeight();
    expect(height).toBe(100000);
  });

  it('retrieves block details by height', async () => {
    const mockBlock = {
      height: 500,
      hash: '0xblockhash500',
      prev_hash: '0xblockhash499',
      state_root: '0xstateroot',
      merkle_root: '0xmerkleroot',
      timestamp: 1700000000,
      validator_addr: '0xvalidator',
      gas_used: 21000,
      gas_limit: 30000000,
      base_fee: 1000,
      burned_fees: 21000000,
      tx_count: 1,
      transactions: [
        {
          hash: '0xtx1',
          type: 0,
          version: 1,
          nonce: 0,
          from: '0xsender',
          to: '0xrecipient',
          amount: 5000000000,
          gasLimit: 21000,
          gasPrice: 1000,
          timestamp: 1700000000,
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        jsonrpc: '2.0',
        id: 1,
        result: mockBlock,
      }),
    } as Response);

    const block = await service.getBlockByHeight(500);
    expect(block.height).toBe(500);
    expect(block.transactions?.length).toBe(1);
    expect(block.transactions?.[0].amount).toBe(5000000000);
  });

  it('retrieves account balance and converts nano-ONXC to ONXC', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        jsonrpc: '2.0',
        id: 1,
        result: {
          balance_nano_onxc: 15000000000, // 15 ONXC
          balance_onxc: 15.0,
        },
      }),
    } as Response);

    const bal = await service.getBalance('0x1234567890abcdef');
    expect(bal.balanceNanoOnxc).toBe(15000000000);
    expect(bal.balanceOnxc).toBe(15.0);
  });

  it('retrieves shielded pool balance and tree info', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        jsonrpc: '2.0',
        id: 1,
        result: {
          shielded_balance_nano_onxc: 500000000000,
          tree_leaf_count: 142,
          tree_root: '0xtreeroot123456',
        },
      }),
    } as Response);

    const shielded = await service.getShieldedBalance();
    expect(shielded.shieldedBalanceNanoOnxc).toBe(500000000000);
    expect(shielded.treeLeafCount).toBe(142);
    expect(shielded.treeRoot).toBe('0xtreeroot123456');
  });

  it('checks node health', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'UP',
      }),
    } as Response);

    const health = await service.checkNodeHealth();
    expect(health.status).toBe('ONLINE');
    expect(health.url).toBe('http://127.0.0.1:8545');
  });

  it('verifies finalized ONXC payment via onxc_verifyPayment and queries address transactions', async () => {
    global.fetch = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body || '{}'));
      if (body.method === 'onxc_verifyPayment') {
        return {
          ok: true,
          json: async () => ({
            jsonrpc: '2.0',
            id: body.id,
            result: {
              verified: true,
              finalized: true,
              status: 'VERIFIED',
              tx_hash: '0x' + 'aa'.repeat(32),
              amount_nano_onxc: '25000000000',
              block_height: 44,
              confirmations: 3,
              memo_utf8: 'pi_test_1',
            },
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          jsonrpc: '2.0',
          id: body.id,
          result: [
            {
              hash: '0x' + 'aa'.repeat(32),
              type: 1,
              direction: 'INBOUND',
              status: '0x1',
              nonce: 0,
              from: '0x' + '11'.repeat(32),
              to: '0x' + '22'.repeat(32),
              amount_nano_onxc: '25000000000',
              amount_onxc: 25,
              block_height: 44,
              confirmations: 3,
              timestamp: 1760000000,
              memo_utf8: 'pi_test_1',
            },
          ],
        }),
      } as Response;
    });

    const verified = await service.verifyPayment({
      tx_hash: '0x' + 'aa'.repeat(32),
      expected_to: '0x' + '22'.repeat(32),
      min_amount_nano: '25000000000',
      expected_memo_utf8: 'pi_test_1',
    });
    expect(verified.verified).toBe(true);
    expect(verified.block_height).toBe(44);

    const txs = await service.getAddressTransactions('0x' + '22'.repeat(32), 10);
    expect(txs).toHaveLength(1);
    expect(txs[0].direction).toBe('INBOUND');
    expect(txs[0].memo_utf8).toBe('pi_test_1');
  });

  it('retrieves account nonce via onxc_getTransactionCount and broadcasts raw tx via onxc_sendRawTransaction', async () => {
    global.fetch = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body || '{}'));
      if (body.method === 'onxc_getTransactionCount') {
        return {
          ok: true,
          json: async () => ({ jsonrpc: '2.0', id: body.id, result: { nonce: 7 } }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({ jsonrpc: '2.0', id: body.id, result: { tx_hash: 'bb'.repeat(32) } }),
      } as Response;
    });

    const nonce = await service.getTransactionCount('0x' + '11'.repeat(32));
    expect(nonce).toBe(7);

    const broadcast = await service.sendRawTransaction('0xdeadbeef');
    expect(broadcast.txHash).toBe('0x' + 'bb'.repeat(32));
  });
});

class HeightReader extends OenexaNodeService {
  private readonly value: unknown;
  private readonly fallback: boolean;

  constructor(value: unknown, fallback = false) {
    super();
    this.value = value;
    this.fallback = fallback;
  }
  override async callJsonRpc<T>(method: string): Promise<T> {
    if (this.fallback && method === 'onxc_blockHeight') throw new Error('Unavailable');
    return this.value as T;
  }
}

it.each([[0, 0], ['42', 42], ['0X2a', 42]] as const)('Given height %s, When reading the tip, Then return %s', async (value, expected) => {
  // Given
  const reader = new HeightReader(value);
  // When
  const height = await reader.getBlockHeight();
  // Then
  expect(height).toBe(expected);
});

it.each([null, '42x', -1, 0.5, '9007199254740992', '0x', true])('Given invalid height %s, When reading the tip, Then reject it', async value => {
  // Given
  const reader = new HeightReader(value);
  // When
  const result = reader.getBlockHeight();
  // Then
  await expect(result).rejects.toThrow('Invalid block height');
});

it('Given malformed fallback data, When reading the tip, Then reject it', async () => {
  // Given
  const reader = new HeightReader('0x1z', true);
  // When
  const result = reader.getBlockHeight();
  // Then
  await expect(result).rejects.toThrow('Invalid block height');
});
