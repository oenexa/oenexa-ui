import React from 'react';
import { Link } from 'react-router-dom';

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
  internal?: boolean;
}

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  { id: 'portal', label: 'Portal', href: '/', internal: true },
  { id: 'coins', label: 'Coins', href: '/coins', internal: true },
  { id: 'exchange', label: 'Exchange', href: '/exchange', internal: true },
  { id: 'wallet', label: 'Wallet', href: '/wallet', internal: true },
  { id: 'pay', label: 'Pay', href: import.meta.env.VITE_OENEXA_PAY_URL || 'https://pay.oenexa.com' },
  { id: 'chain', label: 'Blockchain', href: import.meta.env.VITE_OENEXA_EXPLORER_URL || 'https://explorer.oenexa.com' },
  { id: 'ai', label: 'OENXA AI', href: import.meta.env.VITE_OENEXA_AI_URL || 'https://ai.oenexa.com' },
  { id: 'oengo', label: 'OENGO', href: import.meta.env.VITE_OENEXA_OENGO_URL || 'https://oengo.oenexa.com' },
  { id: 'security', label: 'Security Center', href: '/security', internal: true },
  { id: 'admin', label: 'Admin', href: '/admin', internal: true },
  { id: 'docs', label: 'Docs', href: '/docs', internal: true },
];

export const OenexaEcosystemBar: React.FC<{ activeProduct?: OenexaProductKey }> = ({
  activeProduct = 'portal',
}) => {
  return (
    <div
      data-testid="oenexa-ecosystem-bar"
      className="h-8 px-4 flex items-center justify-between bg-[var(--ox-bg-canvas,#0b0e14)] border-b border-[var(--ox-border-subtle,#232b3b)] text-[11px] overflow-x-auto"
    >
      <div className="flex items-center space-x-1 whitespace-nowrap">
        <span className="font-bold tracking-wider text-[var(--ox-accent-primary,#f0b90b)] mr-2">
          OENEXA ECOSYSTEM
        </span>
        {ECOSYSTEM_ITEMS.map((item) => {
          const active = item.id === activeProduct;
          const baseCls = active
            ? 'px-2 py-0.5 rounded bg-[var(--ox-bg-elevated,#1f2533)] text-[var(--ox-text-primary,#f0f3f6)] font-semibold'
            : 'px-2 py-0.5 rounded text-[var(--ox-text-secondary,#8c9ba8)] hover:text-[var(--ox-text-primary,#f0f3f6)] transition-colors';

          if (item.internal) {
            return (
              <Link key={item.id} to={item.href} className={baseCls}>
                {item.label}
              </Link>
            );
          }
          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={baseCls}
            >
              {item.label}
            </a>
          );
        })}
      </div>
      <span className="hidden md:inline text-[10px] text-[var(--ox-text-muted,#5a6878)] font-mono whitespace-nowrap ml-4">
        SSO · id.oenexa.com
      </span>
    </div>
  );
};
