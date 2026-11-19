import React from 'react';
import { Link } from 'react-router-dom';

export const DashboardOverviewPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-border/80 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Ecosystem Overview & Portfolio
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Separately deployed multi-app ecosystem managed via SSO and sovereign L1 smart contracts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/trade"
            className="px-4 py-2 rounded-lg bg-brand-cyan text-slate-950 font-bold text-sm hover:bg-brand-cyanHover transition"
          >
            Launch Exchange
          </Link>
          <a
            href="https://wallet.oenexa.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-bg-panel text-text-primary border border-border font-semibold text-sm hover:border-brand-cyan transition inline-flex items-center gap-1"
          >
            <span>Manage Wallet</span>
            <span className="text-xs">↗</span>
          </a>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-bg-panel/90 border border-border">
          <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            Total Net Worth
          </div>
          <div className="text-2xl font-bold text-text-primary mt-2">
            $124,582.40 USD
          </div>
          <div className="text-xs text-trade-green font-mono mt-1">
            +5.42% (24h)
          </div>
        </div>

        <div className="p-5 rounded-xl bg-bg-panel/90 border border-border">
          <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            ONXC Native Balance
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-brand-yellow mt-2">
            48,250.00 ONXC
          </div>
          <div className="text-xs text-text-muted font-mono mt-1">
            1 ONXC = $2.582 USD
          </div>
        </div>

        <div className="p-5 rounded-xl bg-bg-panel/90 border border-border">
          <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            L1 Block Height
          </div>
          <div className="text-2xl font-bold text-brand-cyan mt-2 font-mono">
            #516,923
          </div>
          <div className="text-xs text-trade-green font-mono mt-1">
            Consensus Healthy · 1.2s avg
          </div>
        </div>

        <div className="p-5 rounded-xl bg-bg-panel/90 border border-border">
          <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            Identity & Compliance
          </div>
          <div className="text-2xl font-bold text-trade-green mt-2">
            Tier 2 Verified
          </div>
          <div className="text-xs text-text-muted font-mono mt-1">
            Daily limit: $100,000 USD
          </div>
        </div>
      </div>

      {/* Separately Deployed Ecosystem Services Grid */}
      <h2 className="text-lg font-bold text-text-primary pt-2">
        Ecosystem Services (Separately Deployed)
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'OENXA Exchange',
            url: '/trade',
            isExternal: false,
            desc: 'High-speed institutional spot orderbook and charting engine.',
            badge: 'BUILT-IN',
          },
          {
            title: 'OENXA Wallet',
            url: 'https://wallet.oenexa.com',
            isExternal: true,
            desc: 'Multi-asset vault, quantum-shielded notes, and on-chain custody.',
            badge: 'SEPARATE APP',
          },
          {
            title: 'OENXA Pay',
            url: 'https://pay.oenexa.com',
            isExternal: true,
            desc: 'Tri-rail merchant checkout, SEPA Instant & ONXC settlement.',
            badge: 'SEPARATE APP',
          },
          {
            title: 'OENXA Blockchain',
            url: 'https://explorer.oenexa.com',
            isExternal: true,
            desc: 'Sovereign PoS Layer 1 network explorer, node telemetry and RPC.',
            badge: 'SEPARATE APP',
          },
          {
            title: 'OENXA AI',
            url: 'https://ai.oenexa.com',
            isExternal: true,
            desc: 'Autonomous engineering studio, trading agents, and RAG copilot.',
            badge: 'SEPARATE APP',
          },
          {
            title: 'OENGO Platform',
            url: 'https://oengo.com',
            isExternal: true,
            desc: 'Decentralized quick commerce, food delivery & merchant network.',
            badge: 'SEPARATE APP',
          },
        ].map((svc) => (
          <a
            key={svc.title}
            href={svc.url}
            target={svc.isExternal ? '_blank' : undefined}
            rel={svc.isExternal ? 'noopener noreferrer' : undefined}
            className="p-5 rounded-xl bg-bg-panel/90 border border-border hover:border-brand-cyan transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-text-primary group-hover:text-brand-cyan transition-colors">
                  {svc.title}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-bg-hover font-mono text-brand-cyan">
                  {svc.badge}
                </span>
              </div>
              <p className="text-xs text-text-secondary mt-2">
                {svc.desc}
              </p>
            </div>
            <div className="text-xs font-semibold text-brand-cyan mt-4 flex items-center gap-1">
              <span>Launch separate deployment</span>
              <span>↗</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export const PayPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-border gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            OENXA Pay · Tri-Rail Settlement Hub
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Instant multi-currency merchant payment gateway powered by ONXC Native Chain and ISO 20022 SEPA rails.
          </p>
        </div>
        <a
          href="https://pay.oenexa.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-xl bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 font-bold text-sm shadow-md transition inline-flex items-center gap-1.5"
        >
          <span>Launch Separate Pay App</span>
          <span>↗</span>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-bg-panel border border-border space-y-3">
          <div className="font-bold text-base text-text-primary">Active Payment Rails</div>
          <div className="space-y-2">
            <div className="p-3 rounded-lg bg-bg-base border border-border flex justify-between items-center text-xs">
              <span className="font-semibold text-text-primary">ONXC Native Settlement</span>
              <span className="text-trade-green font-mono font-bold">Sub-millisecond</span>
            </div>
            <div className="p-3 rounded-lg bg-bg-base border border-border flex justify-between items-center text-xs">
              <span className="font-semibold text-text-primary">SEPA Instant Rail</span>
              <span className="text-text-secondary font-mono">Real-time EUR</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-bg-panel border border-border space-y-3">
          <div className="font-bold text-base text-text-primary">Separate Deployment Target</div>
          <p className="text-xs text-text-secondary">
            OENXA Pay runs on an isolated microservice container cluster for PCI-DSS and banking rail compliance.
          </p>
          <div className="p-3 rounded-lg bg-bg-base font-mono text-xs text-brand-cyan border border-border">
            Service URL: https://pay.oenexa.com
          </div>
        </div>
      </div>
    </div>
  );
};

export const BlockchainPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-border gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            OENXA Sovereign Layer 1 Blockchain
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Native Proof-of-Stake consensus with quantum-resistant Dilithium + Kyber cryptography.
          </p>
        </div>
        <a
          href="https://explorer.oenexa.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-xl bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 font-bold text-sm shadow-md transition inline-flex items-center gap-1.5"
        >
          <span>Open Dedicated Explorer</span>
          <span>↗</span>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-bg-panel border border-border">
          <div className="text-xs text-text-muted uppercase font-semibold">Active RPC Endpoint</div>
          <div className="text-base font-mono font-bold text-trade-green mt-1">https://rpc.oenexa.com</div>
          <div className="text-xs text-text-secondary mt-2">JSON-RPC 2.0 · Port 443 TLS</div>
        </div>

        <div className="p-5 rounded-xl bg-bg-panel border border-border">
          <div className="text-xs text-text-muted uppercase font-semibold">Consensus Engine</div>
          <div className="text-base font-mono font-bold text-brand-cyan mt-1">Post-Quantum BFT</div>
          <div className="text-xs text-trade-green mt-2">100% Active Validators Online</div>
        </div>

        <div className="p-5 rounded-xl bg-bg-panel border border-border">
          <div className="text-xs text-text-muted uppercase font-semibold">Standalone Deployment</div>
          <div className="text-base font-mono font-bold text-text-primary mt-1">explorer.oenexa.com</div>
          <div className="text-xs text-text-secondary mt-2">oenexa-explorer microservice</div>
        </div>
      </div>
    </div>
  );
};

export const AiPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-border gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            OENXA AI · Autonomous Engineering Studio
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Autonomous multi-agent orchestration, swarm trading bots, and RAG knowledge systems.
          </p>
        </div>
        <a
          href="https://ai.oenexa.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-xl bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 font-bold text-sm shadow-md transition inline-flex items-center gap-1.5"
        >
          <span>Open Dedicated AI Studio</span>
          <span>↗</span>
        </a>
      </div>

      <div className="p-6 rounded-xl bg-bg-panel border border-border space-y-3">
        <div className="font-bold text-base text-text-primary">Separately Deployed AI Agent Swarm</div>
        <p className="text-xs text-text-secondary">
          OENXA AI runs independently under <span className="font-mono text-brand-cyan">oenexa-ai-web</span> and <span className="font-mono text-brand-cyan">oenexa-ai-core</span> for dedicated GPU and high-concurrency SSE streaming.
        </p>
      </div>
    </div>
  );
};

export const OengoPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-border gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            OENGO · Decentralized Commerce & Delivery
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Connecting merchants, customers, and delivery drivers with automated smart-contract escrow.
          </p>
        </div>
        <a
          href="https://oengo.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-xl bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 font-bold text-sm shadow-md transition inline-flex items-center gap-1.5"
        >
          <span>Launch Separate OENGO Platform</span>
          <span>↗</span>
        </a>
      </div>

      <div className="p-6 rounded-xl bg-bg-panel border border-border space-y-3">
        <div className="font-bold text-base text-text-primary">Commerce Microservices</div>
        <p className="text-xs text-text-secondary">
          OENGO is deployed independently across customer, merchant, and courier portals at <span className="font-mono text-brand-cyan">oengo.com</span>.
        </p>
      </div>
    </div>
  );
};

export const SettingsPortalPage: React.FC = () => {
  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-6">
      <div className="pb-6 border-b border-border">
        <h1 className="text-2xl font-bold text-text-primary">
          Account & Ecosystem Settings
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Manage your credentials, Passkeys, active SSO sessions, and API tokens.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-bg-panel border border-border space-y-4">
        <div className="font-bold text-base text-text-primary">Identity Provider</div>
        <p className="text-xs text-text-secondary">
          Your single ecosystem identity is managed securely by <span className="font-mono text-brand-cyan">id.oenexa.com</span>.
        </p>
        <div className="flex gap-4">
          <Link
            to="/security"
            className="px-4 py-2 rounded-lg bg-brand-cyan hover:bg-brand-cyanHover text-slate-950 font-bold text-xs transition"
          >
            Manage Security & 2FA
          </Link>
          <Link
            to="/kyc"
            className="px-4 py-2 rounded-lg bg-bg-base text-text-primary border border-border font-semibold text-xs hover:border-brand-cyan transition"
          >
            View KYC Tier
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverviewPage;
