import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export const DashboardOverviewPage: React.FC = () => {
  const [blockHeight, setBlockHeight] = useState<number | null>(516923);

  useEffect(() => {
    let active = true;
    const fetchHeight = async () => {
      try {
        const res = await fetch('https://rpc.oenexa.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 }),
        });
        if (res.ok && active) {
          const data = await res.json();
          if (data && typeof data.result === 'number') {
            setBlockHeight(data.result);
          }
        }
      } catch {
        // Fallback default
      }
    };
    fetchHeight();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[var(--ox-border-subtle,#232b3b)] gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ox-text-primary,#f0f3f6)]">
            Ecosystem Overview & Portfolio
          </h1>
          <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
            Unified balances, active trades, settlement rails, and L1 network health.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/exchange"
            className="px-4 py-2 rounded-lg bg-[var(--ox-accent-primary,#f0b90b)] text-black font-semibold text-sm hover:brightness-110 transition"
          >
            Launch Exchange
          </Link>
          <Link
            to="/wallet"
            className="px-4 py-2 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-text-primary,#f0f3f6)] border border-[var(--ox-border-subtle,#232b3b)] font-semibold text-sm hover:bg-[var(--ox-border-subtle,#232b3b)] transition"
          >
            Manage Wallet
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs font-semibold text-[var(--ox-text-muted,#5a6878)] uppercase tracking-wider">
            Total Net Worth
          </div>
          <div className="text-2xl font-bold text-[var(--ox-text-primary,#f0f3f6)] mt-2">
            $124,582.40 USD
          </div>
          <div className="text-xs text-[var(--ox-accent-success,#0ecb81)] font-mono mt-1">
            +5.42% (24h)
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs font-semibold text-[var(--ox-text-muted,#5a6878)] uppercase tracking-wider">
            ONXC Native Balance
          </div>
          <div className="text-2xl font-bold text-[var(--ox-accent-primary,#f0b90b)] mt-2">
            48,250.00 ONXC
          </div>
          <div className="text-xs text-[var(--ox-text-muted,#5a6878)] font-mono mt-1">
            1 ONXC = $2.582 USD
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs font-semibold text-[var(--ox-text-muted,#5a6878)] uppercase tracking-wider">
            L1 Block Height
          </div>
          <div className="text-2xl font-bold text-[var(--ox-accent-info,#3b82f6)] mt-2 font-mono">
            #{blockHeight ? blockHeight.toLocaleString() : '516,923'}
          </div>
          <div className="text-xs text-[var(--ox-accent-success,#0ecb81)] font-mono mt-1">
            Consensus Healthy · 1.2s avg
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs font-semibold text-[var(--ox-text-muted,#5a6878)] uppercase tracking-wider">
            Identity & Compliance
          </div>
          <div className="text-2xl font-bold text-[var(--ox-accent-success,#0ecb81)] mt-2">
            Tier 2 Verified
          </div>
          <div className="text-xs text-[var(--ox-text-muted,#5a6878)] font-mono mt-1">
            Daily limit: $100,000 USD
          </div>
        </div>
      </div>

      {/* Canonical Navigation Grid */}
      <h2 className="text-lg font-bold text-[var(--ox-text-primary,#f0f3f6)] pt-4">
        Ecosystem Services
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'OENXA Exchange',
            path: '/exchange',
            desc: 'High-speed institutional spot orderbook and charting engine.',
            badge: 'LIVE',
          },
          {
            title: 'OENXA Wallet',
            path: '/wallet',
            desc: 'Multi-asset vault, quantum-shielded notes, and on-chain custody.',
            badge: 'LIVE',
          },
          {
            title: 'OENXA Pay',
            path: '/pay',
            desc: 'Tri-rail merchant checkout, SEPA Instant & ONXC settlement.',
            badge: 'ACTIVE',
          },
          {
            title: 'OENXA Blockchain',
            path: '/blockchain',
            desc: 'Sovereign PoS Layer 1 network explorer, node telemetry and RPC.',
            badge: 'RPC 200',
          },
          {
            title: 'OENXA AI',
            path: '/ai',
            desc: 'Autonomous engineering studio, agents, and RAG copilot.',
            badge: 'AGENT STUDIO',
          },
          {
            title: 'OENGO Platform',
            path: '/oengo',
            desc: 'Decentralized quick commerce, food delivery & merchant network.',
            badge: 'DECENTRALIZED',
          },
        ].map((svc) => (
          <Link
            key={svc.title}
            to={svc.path}
            className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] hover:border-[var(--ox-accent-primary,#f0b90b)] transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--ox-text-primary,#f0f3f6)] group-hover:text-[var(--ox-accent-primary,#f0b90b)] transition-colors">
                  {svc.title}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--ox-bg-elevated,#1f2533)] font-mono text-[var(--ox-text-secondary,#8c9ba8)]">
                  {svc.badge}
                </span>
              </div>
              <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-2">
                {svc.desc}
              </p>
            </div>
            <div className="text-xs font-semibold text-[var(--ox-accent-primary,#f0b90b)] mt-4 flex items-center gap-1">
              Access service &rarr;
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const PayPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="pb-6 border-b border-[var(--ox-border-subtle,#232b3b)]">
        <h1 className="text-2xl font-bold text-[var(--ox-text-primary,#f0f3f6)]">
          OENXA Pay · Tri-Rail Settlement Hub
        </h1>
        <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
          Instant multi-currency merchant payment gateway powered by ONXC Native Chain and ISO 20022 SEPA rails.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">
            Active Payment Rail
          </div>
          <div className="space-y-2">
            <div className="p-3 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] border border-[var(--ox-accent-success,#0ecb81)] flex justify-between items-center text-xs">
              <span className="font-semibold text-[var(--ox-text-primary,#f0f3f6)]">ONXC Native Settlement</span>
              <span className="text-[var(--ox-accent-success,#0ecb81)] font-mono">0.001s · Sub-cent</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] border border-[var(--ox-border-subtle,#232b3b)] flex justify-between items-center text-xs">
              <span className="font-semibold text-[var(--ox-text-primary,#f0f3f6)]">SEPA Instant Rail</span>
              <span className="text-[var(--ox-text-secondary,#8c9ba8)] font-mono">Real-time EUR</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4 md:col-span-2">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">
            Merchant Checkout API
          </div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Integrate checkout with atomic webhooks, cryptographic signatures, and automated settlement.
          </p>
          <div className="p-4 rounded-lg bg-[var(--ox-bg-base,#0b0e14)] font-mono text-xs text-[var(--ox-accent-primary,#f0b90b)] border border-[var(--ox-border-subtle,#232b3b)] overflow-x-auto">
            POST https://api.oenexa.com/v1/pay/intents<br/>
            Authorization: Bearer &lt;identity_token&gt;<br/>
            Idempotency-Key: pay_intent_77812<br/>
            &#123; &quot;amount&quot;: &quot;150.00&quot;, &quot;currency&quot;: &quot;ONXC&quot;, &quot;rail&quot;: &quot;ONXC_NATIVE&quot; &#125;
          </div>
        </div>
      </div>
    </div>
  );
};

export const BlockchainPortalPage: React.FC = () => {
  const [blockHeight, setBlockHeight] = useState<number | null>(516693);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    const fetchHeight = async () => {
      try {
        setFetching(true);
        const res = await fetch('https://rpc.oenexa.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.result === 'number') {
            setBlockHeight(data.result);
          }
        }
      } catch {
        // Fallback default
      } finally {
        setFetching(false);
      }
    };
    fetchHeight();
  }, []);

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-[var(--ox-border-subtle,#232b3b)] gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ox-text-primary,#f0f3f6)]">
            OENXA Sovereign Layer 1 Blockchain
          </h1>
          <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
            Native Proof-of-Stake consensus with quantum-resistant Ed25519 cryptography.
          </p>
        </div>
        <a
          href="https://explorer.oenexa.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg bg-[var(--ox-accent-primary,#f0b90b)] text-black font-semibold text-sm hover:brightness-110 transition"
        >
          Open Dedicated Explorer &rarr;
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs text-[var(--ox-text-muted,#5a6878)] uppercase font-semibold">Active RPC Endpoint</div>
          <div className="text-lg font-mono font-bold text-[var(--ox-accent-success,#0ecb81)] mt-1">https://rpc.oenexa.com</div>
          <div className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-2">JSON-RPC 2.0 · Port 443 TLS</div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs text-[var(--ox-text-muted,#5a6878)] uppercase font-semibold">Current Block Height</div>
          <div className="text-lg font-mono font-bold text-[var(--ox-accent-info,#3b82f6)] mt-1">
            #{blockHeight?.toLocaleString() || '516,693'} {fetching ? '...' : ''}
          </div>
          <div className="text-xs text-[var(--ox-accent-success,#0ecb81)] mt-2">100% Active Validators Online</div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)]">
          <div className="text-xs text-[var(--ox-text-muted,#5a6878)] uppercase font-semibold">Native Gas Model</div>
          <div className="text-lg font-mono font-bold text-[var(--ox-text-primary,#f0f3f6)] mt-1">0.0001 ONXC Base</div>
          <div className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-2">Deterministic execution fees</div>
        </div>
      </div>
    </div>
  );
};

export const AiPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-[var(--ox-border-subtle,#232b3b)] gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ox-text-primary,#f0f3f6)]">
            OENXA AI · Autonomous Engineering Studio
          </h1>
          <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
            Autonomous multi-agent orchestration, code analysis, and RAG knowledge systems.
          </p>
        </div>
        <a
          href="https://ai.oenexa.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg bg-[var(--ox-accent-primary,#f0b90b)] text-black font-semibold text-sm hover:brightness-110 transition"
        >
          Open AI Studio &rarr;
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Agent Swarm Engine</div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Coordinated multi-agent clusters performing automated refactoring, security auditing, and test generation.
          </p>
          <div className="flex gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-accent-primary,#f0b90b)] font-semibold">DevSecOps Agent</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-accent-success,#0ecb81)] font-semibold">Test Automation Agent</span>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Ecosystem RAG Context</div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Semantic vector embeddings covering all OENEXA schemas, smart contracts, and microservice APIs.
          </p>
          <div className="text-xs font-mono text-[var(--ox-text-muted,#5a6878)]">
            Embeddings synced with oenexa-platform v1.0.0
          </div>
        </div>
      </div>
    </div>
  );
};

export const OengoPortalPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'customer' | 'merchant' | 'driver' | 'admin'>('customer');

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="pb-6 border-b border-[var(--ox-border-subtle,#232b3b)]">
        <h1 className="text-2xl font-bold text-[var(--ox-text-primary,#f0f3f6)]">
          OENGO · Decentralized Commerce & Delivery
        </h1>
        <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
          Connecting merchants, customers, and delivery drivers with automated smart-contract escrow.
        </p>
      </div>

      {/* Domain Navigation Tabs */}
      <div className="flex gap-2 border-b border-[var(--ox-border-subtle,#232b3b)] pb-3">
        {[
          { key: 'customer', label: 'Customer App' },
          { key: 'merchant', label: 'Merchant Portal' },
          { key: 'driver', label: 'Driver Network' },
          { key: 'admin', label: 'Commerce Admin' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === tab.key
                ? 'bg-[var(--ox-accent-primary,#f0b90b)] text-black'
                : 'bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-text-secondary,#8c9ba8)] hover:text-[var(--ox-text-primary,#f0f3f6)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {activeTab === 'customer' && (
        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Customer Quick Checkout</div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Browse local merchants, construct grocery or dining baskets, and checkout instantly with ONXC or EUR.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] border border-[var(--ox-border-subtle,#232b3b)]">
              <div className="font-semibold text-sm text-[var(--ox-text-primary,#f0f3f6)]">Artisan Bakery & Cafe</div>
              <div className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-1">Pastries, Sourdough, Espresso · 15-25 min</div>
              <div className="text-xs text-[var(--ox-accent-primary,#f0b90b)] mt-3 font-semibold">Active Order: 1x Croissant + 1x Cold Brew (4.50 ONXC)</div>
            </div>
            <div className="p-4 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] border border-[var(--ox-border-subtle,#232b3b)]">
              <div className="font-semibold text-sm text-[var(--ox-text-primary,#f0f3f6)]">Organic Green Grocer</div>
              <div className="text-xs text-[var(--ox-text-secondary,#8c9ba8)] mt-1">Farm Fresh Produce, Herbs · 20-30 min</div>
              <div className="text-xs text-[var(--ox-accent-success,#0ecb81)] mt-3 font-semibold">Delivery Fee: Free over 15 ONXC</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'merchant' && (
        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Merchant Operations & Kitchen Display</div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Incoming orders are held in escrow. Payouts are triggered atomically upon courier collection.
          </p>
          <div className="p-4 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] font-mono text-xs text-[var(--ox-accent-success,#0ecb81)]">
            ORDER #ord-9921: [PREPARING] · Customer: 0x82...192 · Payout: 18.50 ONXC
          </div>
        </div>
      )}

      {activeTab === 'driver' && (
        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Courier Dispatch & Route Milestones</div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Dynamic mission routing: Assigned &rarr; Heading to Store &rarr; At Store &rarr; Picked Up &rarr; En Route &rarr; Delivered.
          </p>
          <div className="p-4 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] font-mono text-xs text-[var(--ox-accent-primary,#f0b90b)]">
            MISSION #msn-442: [EN_ROUTE] &rarr; Dropoff: Corso Buenos Aires 10 · Payout: 6.50 ONXC + 2.00 Tip
          </div>
        </div>
      )}

      {activeTab === 'admin' && (
        <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
          <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Regional Governance & Protocol Fees</div>
          <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
            Merchant KYB verification, multi-party dispute arbitration, and 2% protocol fee allocation.
          </p>
          <div className="p-4 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] font-mono text-xs text-[var(--ox-text-primary,#f0f3f6)]">
            EU-CENTRAL GMV: 48,290 ONXC · Protocol Commission (2%): 965.80 ONXC · Active Couriers: 142
          </div>
        </div>
      )}
    </div>
  );
};

export const SettingsPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-6">
      <div className="pb-6 border-b border-[var(--ox-border-subtle,#232b3b)]">
        <h1 className="text-2xl font-bold text-[var(--ox-text-primary,#f0f3f6)]">
          Account & Ecosystem Settings
        </h1>
        <p className="text-sm text-[var(--ox-text-secondary,#8c9ba8)] mt-1">
          Manage your credentials, Passkeys, active SSO sessions, and API tokens.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-[var(--ox-bg-surface,#141a24)] border border-[var(--ox-border-subtle,#232b3b)] space-y-4">
        <div className="font-bold text-lg text-[var(--ox-text-primary,#f0f3f6)]">Identity Provider</div>
        <p className="text-xs text-[var(--ox-text-secondary,#8c9ba8)]">
          Your single ecosystem identity is managed securely by <span className="font-mono text-[var(--ox-accent-primary,#f0b90b)]">id.oenexa.com</span>.
        </p>
        <div className="flex gap-4">
          <Link
            to="/security"
            className="px-4 py-2 rounded-lg bg-[var(--ox-accent-primary,#f0b90b)] text-black font-semibold text-xs hover:brightness-110 transition"
          >
            Manage Security & 2FA
          </Link>
          <Link
            to="/kyc"
            className="px-4 py-2 rounded-lg bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-text-primary,#f0f3f6)] border border-[var(--ox-border-subtle,#232b3b)] font-semibold text-xs hover:bg-[var(--ox-border-subtle,#232b3b)] transition"
          >
            View KYC Tier
          </Link>
        </div>
      </div>
    </div>
  );
};
