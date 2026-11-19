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
  isExternal?: boolean;
}

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  { id: 'portal', label: 'Portal', href: 'https://app.oenexa.com', isExternal: true },
  { id: 'coins', label: 'Coins', href: '/coins', isExternal: false },
  { id: 'exchange', label: 'Exchange', href: '/trade', isExternal: false },
  { id: 'wallet', label: 'Wallet', href: 'https://wallet.oenexa.com', isExternal: true },
  { id: 'pay', label: 'Pay', href: 'https://pay.oenexa.com', isExternal: true },
  { id: 'chain', label: 'Blockchain', href: 'https://explorer.oenexa.com', isExternal: true },
  { id: 'ai', label: 'OENXA AI', href: 'https://ai.oenexa.com', isExternal: true },
  { id: 'oengo', label: 'OENGO', href: 'https://oengo.com', isExternal: true },
  { id: 'security', label: 'Security Center', href: 'https://security.oenexa.com', isExternal: true },
  { id: 'admin', label: 'Admin', href: 'https://admin.oenexa.com', isExternal: true },
  { id: 'docs', label: 'Docs', href: 'https://docs.oenexa.com', isExternal: true },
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
        <span className="font-extrabold tracking-wider text-brand-cyan mr-3 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
          OENEXA ECOSYSTEM
        </span>
        {ECOSYSTEM_ITEMS.map((item) => {
          const isActive =
            activeProduct === item.id ||
            (!item.isExternal && location.pathname === item.href) ||
            (!item.isExternal && item.href !== '/trade' && location.pathname.startsWith(item.href));

          const baseCls = isActive
            ? 'px-2.5 py-1 rounded bg-[var(--ox-bg-elevated,#1f2533)] text-brand-cyan font-bold border border-[var(--ox-border-subtle,#232b3b)] transition-colors inline-flex items-center gap-1'
            : 'px-2.5 py-1 rounded text-[var(--ox-text-secondary,#8c9ba8)] hover:text-brand-cyan hover:bg-[var(--ox-bg-surface,#141a24)] transition-colors inline-flex items-center gap-1';

          if (item.isExternal) {
            return (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={baseCls}
                title={`Open separately deployed ${item.label} (${item.href})`}
              >
                <span>{item.label}</span>
                <span className="text-[10px] opacity-70">↗</span>
              </a>
            );
          }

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

export default OenexaEcosystemBar;
