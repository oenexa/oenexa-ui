import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export type OenexaProductKey =
  | 'portal'
  | 'coins'
  | 'exchange'
  | 'wallet'
  | 'pay'
  | 'chain'
  | 'ai'
  | 'oengo'
  | 'security'
  | 'admin'
  | 'docs';

interface EcosystemItem {
  id: OenexaProductKey;
  label: string;
  href: string;
}

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  { id: 'portal', label: 'Portal', href: '/dashboard' },
  { id: 'coins', label: 'Coins', href: '/coins' },
  { id: 'exchange', label: 'Exchange', href: '/exchange' },
  { id: 'wallet', label: 'Wallet', href: '/wallet' },
  { id: 'pay', label: 'Pay', href: '/pay' },
  { id: 'chain', label: 'Blockchain', href: '/blockchain' },
  { id: 'ai', label: 'OENXA AI', href: '/ai' },
  { id: 'oengo', label: 'OENGO', href: '/oengo' },
  { id: 'security', label: 'Security Center', href: '/security' },
  { id: 'admin', label: 'Admin', href: '/admin' },
  { id: 'docs', label: 'Docs', href: '/docs' },
];

export const OenexaEcosystemBar: React.FC<{ activeProduct?: OenexaProductKey }> = ({
  activeProduct,
}) => {
  const location = useLocation();

  return (
    <div
      data-testid="oenexa-ecosystem-bar"
      className="h-9 px-4 flex items-center justify-between bg-[var(--ox-bg-canvas,#0b0e14)] border-b border-[var(--ox-border-subtle,#232b3b)] text-[12px] overflow-x-auto select-none"
    >
      <div className="flex items-center space-x-1 whitespace-nowrap">
        <span className="font-extrabold tracking-wider text-[var(--ox-accent-primary,#f0b90b)] mr-3 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--ox-accent-primary,#f0b90b)] animate-pulse" />
          OENEXA ECOSYSTEM
        </span>
        {ECOSYSTEM_ITEMS.map((item) => {
          const isActive =
            activeProduct === item.id ||
            location.pathname === item.href ||
            (item.href !== '/dashboard' && location.pathname.startsWith(item.href));

          const baseCls = isActive
            ? 'px-2.5 py-1 rounded bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-accent-primary,#f0b90b)] font-bold border border-[var(--ox-border-subtle,#232b3b)] transition-colors'
            : 'px-2.5 py-1 rounded text-[var(--ox-text-secondary,#8c9ba8)] hover:text-[var(--ox-text-primary,#f0f3f6)] hover:bg-[var(--ox-bg-surface,#141a24)] transition-colors';

          return (
            <Link key={item.id} to={item.href} className={baseCls}>
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className="hidden lg:flex items-center gap-3 text-[11px] text-[var(--ox-text-muted,#5a6878)] font-mono whitespace-nowrap ml-4">
        <span>SSO: <strong className="text-[var(--ox-text-primary,#f0f3f6)]">id.oenexa.com</strong></span>
        <span>·</span>
        <span>Portal: <strong className="text-[var(--ox-text-primary,#f0f3f6)]">app.oenexa.com</strong></span>
      </div>
    </div>
  );
};
