import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OenexaEcosystemBar } from '../components/navigation/OenexaEcosystemBar';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { oenexaNodeService, type OenexaChainInfo } from '../services/oenexaNodeService';

const ADMIN_ROLES = new Set(['ADMIN', 'ROLE_ADMIN', 'SUPER_ADMIN', 'ROLE_SUPER_ADMIN']);

const DOMAIN_TOPOLOGY = [
  { domain: 'oenexa.com', role: 'Main Portal & Coin Info (/coins)', status: 'Active' },
  { domain: 'app.oenexa.com', role: 'Unified Exchange, Trade & Wallet', status: 'Canonical' },
  { domain: 'id.oenexa.com', role: 'Central OAuth2 / JWKS SSO Authority', status: 'Canonical' },
  { domain: 'api.oenexa.com', role: 'Spring Cloud API Gateway (8080)', status: 'Canonical' },
  { domain: 'ai.oenexa.com', role: 'OENXA AI Cockpit & Multi-Agent Core', status: 'Active' },
  { domain: 'explorer.oenexa.com', role: 'ONXC Layer-1 Block Explorer', status: 'Active' },
  { domain: 'rpc.oenexa.com', role: 'L1 JSON-RPC 2.0 (aliases: node., chain.)', status: 'Active' },
  { domain: 'admin.oenexa.com', role: 'Role-Gated Operations Console', status: 'Hardened' },
  { domain: 'docs.oenexa.com', role: 'Developer & API Reference Hub', status: 'Active' },
  { domain: 'oengo.oenexa.com', role: 'OENGO Commerce & Escrow', status: 'Active' },
];

export const AdminPortalPage: React.FC = () => {
  useDocumentTitle('Admin & Governance Portal');
  const { isAuthenticated, username, userEmail, roles } = useAuth();
  const isAdmin = isAuthenticated && roles.some((role) => ADMIN_ROLES.has(role.toUpperCase()));

  const [nodeStatus, setNodeStatus] = useState<'LOADING' | 'ONLINE' | 'OFFLINE'>('LOADING');
  const [nodeHeight, setNodeHeight] = useState<number | undefined>(undefined);
  const [chainInfo, setChainInfo] = useState<OenexaChainInfo | null>(null);

  const refreshTelemetry = useCallback(async () => {
    setNodeStatus('LOADING');
    const health = await oenexaNodeService.checkNodeHealth();
    setNodeStatus(health.status);
    setNodeHeight(health.height);
    if (health.status === 'ONLINE') {
      const info = await oenexaNodeService.getChainInfo().catch(() => null);
      setChainInfo(info);
    } else {
      setChainInfo(null);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void refreshTelemetry();
    }
  }, [isAdmin, refreshTelemetry]);

  return (
    <div className="min-h-screen bg-[var(--ox-bg-canvas,#0b0e14)] text-[var(--ox-text-primary,#f0f3f6)] flex flex-col">
      <OenexaEcosystemBar activeProduct="admin" />
      <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--ox-border-subtle,#232b3b)] pb-4">
          <div>
            <h1 className="text-2xl font-bold">OENEXA Admin & Governance Portal</h1>
            <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)]">
              Canonical Origin: admin.oenexa.com · Role-Gated Operations Console
            </p>
          </div>
          <Link
            to="/trade"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] hover:opacity-90"
          >
            Back to Workspace
          </Link>
        </div>

        {!isAdmin ? (
          <section
            data-testid="admin-access-gate"
            className="p-6 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-amber-500/30 space-y-3"
          >
            <h2 className="text-base font-semibold text-amber-400">Administrator Role Required</h2>
            <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)]">
              {isAuthenticated
                ? `Signed in as ${username || userEmail || 'User'}, but your session does not carry ADMIN privileges.`
                : 'Sign in through OENXA ID (id.oenexa.com) with an authorized administrator account to access governance controls.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--ox-accent-primary,#f0b90b)] text-black"
                >
                  Sign In with OENXA ID
                </Link>
              )}
              <Link
                to="/security"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] border border-[var(--ox-border-subtle,#232b3b)]"
              >
                Inspect Active Session
              </Link>
            </div>
          </section>
        ) : (
          <div data-testid="admin-console-grid" className="space-y-6">
            <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
                  Live ONXC Layer-1 Node Telemetry
                </h2>
                <button
                  type="button"
                  onClick={() => void refreshTelemetry()}
                  className="px-3 py-1 rounded text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)] hover:opacity-90"
                >
                  Refresh Telemetry
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
                  <div className="text-[var(--ox-text-secondary,#8c9ba8)]">Node Status</div>
                  <div className="font-mono font-semibold mt-1">{nodeStatus}</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
                  <div className="text-[var(--ox-text-secondary,#8c9ba8)]">Block Height</div>
                  <div className="font-mono font-semibold mt-1">
                    {chainInfo?.height ?? nodeHeight ?? '—'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
                  <div className="text-[var(--ox-text-secondary,#8c9ba8)]">Peers / Mempool</div>
                  <div className="font-mono font-semibold mt-1">
                    {chainInfo ? `${chainInfo.peer_count} / ${chainInfo.mempool_len}` : '—'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]">
                  <div className="text-[var(--ox-text-secondary,#8c9ba8)]">Base Fee</div>
                  <div className="font-mono font-semibold mt-1">
                    {chainInfo ? `${chainInfo.base_fee} nanoONXC` : '—'}
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
                  Asset & Ledger Governance
                </h2>
                <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
                  Gateway endpoints: <code>/api/v1/admin/assets</code>, <code>/api/v1/admin/ledger</code>
                </p>
                <Link
                  to="/coins"
                  className="inline-block mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)]"
                >
                  Open Coin Registry
                </Link>
              </section>

              <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
                  Custody & KYC Oversight
                </h2>
                <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
                  Gateway endpoints: <code>/api/v1/admin/custody</code>, <code>/api/v1/kyc</code>
                </p>
                <Link
                  to="/kyc"
                  className="inline-block mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--ox-bg-elevated,#1f2533)]"
                >
                  Open KYC Console
                </Link>
              </section>
            </div>

            <section className="p-5 rounded-xl bg-[var(--ox-bg-surface,#151922)] border border-[var(--ox-border-subtle,#232b3b)] space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ox-text-secondary,#8c9ba8)]">
                Consolidated Domain Routing Matrix
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {DOMAIN_TOPOLOGY.map((row) => (
                  <div
                    key={row.domain}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--ox-bg-canvas,#0b0e14)]"
                  >
                    <div>
                      <div className="font-mono font-semibold">{row.domain}</div>
                      <div className="text-[11px] text-[var(--ox-text-secondary,#8c9ba8)]">{row.role}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-semibold">
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
