import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { OenexaEcosystemBar } from '../components/navigation/OenexaEcosystemBar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { oenexaNodeService } from '../services/oenexaNodeService';

const CANONICAL_ENDPOINTS = [
  { name: 'Main Portal & Coin Info', url: 'https://oenexa.com', notes: 'Landing, /coins, /coins/:symbol' },
  { name: 'Unified Trading & Wallet', url: 'https://app.oenexa.com', notes: '/trade, /exchange, /wallet, /kyc' },
  { name: 'Identity & SSO Authority', url: 'https://id.oenexa.com', notes: '/.well-known/jwks.json, /api/v1/auth/*' },
  { name: 'REST API Gateway', url: 'https://api.oenexa.com', notes: '/api/v1/{assets,orders,wallets,ledger}' },
  { name: 'OENXA AI Platform', url: 'https://ai.oenexa.com', notes: 'AI Cockpit & Multi-Agent Core' },
  { name: 'Blockchain Explorer', url: 'https://explorer.oenexa.com', notes: 'ONXC Layer-1 Blocks & Txs' },
  { name: 'Blockchain Node RPC', url: 'https://rpc.oenexa.com', notes: 'JSON-RPC 2.0 (aliases: node., chain.)' },
  { name: 'Admin Portal', url: 'https://admin.oenexa.com', notes: 'Role-gated governance (/admin)' },
  { name: 'OENGO Commerce', url: 'https://oengo.oenexa.com', notes: 'Next.js storefront & escrow API' },
];

export const DocsPortalPage: React.FC = () => {
  useDocumentTitle('Developer Documentation');
  const [rpcOutput, setRpcOutput] = useState<string | null>(null);
  const [isTestingRpc, setIsTestingRpc] = useState(false);

  const runLiveRpcTest = async () => {
    setIsTestingRpc(true);
    try {
      const height = await oenexaNodeService.getBlockHeight();
      setRpcOutput(JSON.stringify({ jsonrpc: '2.0', id: 1, result: height }, null, 2));
    } catch (err) {
      setRpcOutput(err instanceof Error ? err.message : 'RPC request failed');
    } finally {
      setIsTestingRpc(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ox-bg-canvas,#0b0e14)] text-[var(--ox-text-primary,#f0f3f6)] flex flex-col">
      <OenexaEcosystemBar activeProduct="docs" />
      <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--ox-border-subtle,#232b3b)] pb-4">
          <div>
            <h1 className="text-2xl font-bold">OENEXA Developer Documentation</h1>
            <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)]">
              Canonical Origin: docs.oenexa.com · Ecosystem API, L1 RPC & SSO Reference
            </p>
          </div>
          <Link
            to="/trade"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] hover:opacity-90"
          >
            Open Workspace
          </Link>
        </div>

        <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
            Canonical Ecosystem Domains
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CANONICAL_ENDPOINTS.map((ep) => (
              <div
                key={ep.url}
                className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)] border border-[var(--ox-border-subtle,#232b3b)]"
              >
                <div className="text-xs font-semibold text-[var(--ox-accent-primary,#f0b90b)]">{ep.name}</div>
                <div className="text-xs font-mono mt-0.5">{ep.url}</div>
                <div className="text-[11px] text-[var(--ox-text-secondary,#8c9ba8)] mt-1">{ep.notes}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
              ONXC Layer-1 JSON-RPC Quickstart
            </h2>
            <button
              type="button"
              onClick={() => void runLiveRpcTest()}
              disabled={isTestingRpc}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-accent-primary,#f0b90b)] text-black disabled:opacity-60"
            >
              {isTestingRpc ? 'Querying...' : 'Test Live eth_blockNumber'}
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)] text-xs font-mono overflow-x-auto">
{`curl -s -X POST https://rpc.oenexa.com \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'`}
          </pre>
          {rpcOutput && (
            <pre
              data-testid="docs-rpc-output"
              className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs font-mono text-emerald-300 overflow-x-auto"
            >
              {rpcOutput}
            </pre>
          )}
        </section>

        <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
            SSO & Gateway Discovery
          </h2>
          <pre className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)] text-xs font-mono overflow-x-auto">
{`curl -s https://id.oenexa.com/.well-known/jwks.json`}
          </pre>
        </section>
      </main>
    </div>
  );
};
