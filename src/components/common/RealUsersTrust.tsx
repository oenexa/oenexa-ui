import React from 'react';
import { useRealUsers } from '../../hooks/useRealUsers';

export interface RealUsersTrustProps {
  variant?: 'banner' | 'widget' | 'compact';
  className?: string;
}

export const RealUsersTrust: React.FC<RealUsersTrustProps> = ({
  variant = 'widget',
  className = '',
}) => {
  const { users, metrics, userCount } = useRealUsers();

  const getBadgeStyle = (badge: string) => {
    switch (badge) {
      case 'Founding Member':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
      case 'Core Architect':
        return 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30';
      case 'Sovereign Validator':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
      case 'Institutional Trader':
        return 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30';
      default:
        return 'bg-amber-500/15 text-amber-700 dark:text-brand-yellow border-amber-500/30';
    }
  };

  const getAvatarBg = (username: string) => {
    const colors = [
      'bg-gradient-to-br from-amber-500 to-amber-700',
      'bg-gradient-to-br from-blue-500 to-blue-700',
      'bg-gradient-to-br from-emerald-500 to-emerald-700',
      'bg-gradient-to-br from-purple-500 to-purple-700',
      'bg-gradient-to-br from-rose-500 to-rose-700',
    ];
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  if (variant === 'compact') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        {/* Avatars Stack */}
        <div className="flex -space-x-2 overflow-hidden">
          {users.slice(0, 4).map((u) => (
            <div
              key={u.id}
              className={`inline-block h-7 w-7 rounded-full ring-2 ring-bg-base ${getAvatarBg(
                u.username
              )} text-[11px] font-bold text-white flex items-center justify-center shadow-md`}
              title={`${u.displayName} (@${u.username}) • ${u.trustBadge}`}
            >
              {u.username.slice(0, 2).toUpperCase()}
            </div>
          ))}
          {userCount > 4 && (
            <div className="inline-block h-7 w-7 rounded-full ring-2 ring-bg-base bg-bg-panel border border-border/80 text-[10px] font-bold text-brand-yellow flex items-center justify-center">
              +{userCount - 4}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-bold text-text-primary">
              {userCount} Verified OENEXA Traders
            </span>
            <span className="text-[10px] text-trade-green font-bold">● Active</span>
          </div>
          <span className="text-[10px] text-text-secondary">
            100% Cryptographic Proof-of-Reserves Backed
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-bg-panel/90 border border-border/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl relative overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-border/50 pb-3">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-text-primary font-['Montserrat',sans-serif]">
              Real Community Trust &amp; Verified Members
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
              100% Own Users Trust
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            No artificial marketing metrics. Cryptographically verified accounts and 1:1 asset backing.
          </p>
        </div>

        {/* Real Users Count Badge */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-bg-base border border-border/60 text-right">
            <div className="text-xs font-bold text-brand-yellow">{userCount} Real Traders</div>
            <div className="text-[10px] text-text-secondary">On-Chain Verified</div>
          </div>
        </div>
      </div>

      {/* Verified Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between p-3 rounded-xl bg-bg-base border border-border/60 hover:border-brand-yellow/40 hover:bg-bg-hover transition-all group"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-full ${getAvatarBg(
                  u.username
                )} text-xs font-bold text-white flex items-center justify-center shrink-0 shadow-md ring-1 ring-white/10`}
              >
                {u.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center space-x-1.5 truncate">
                  <span className="font-bold text-xs text-text-primary group-hover:text-brand-yellow transition-colors truncate">
                    {u.displayName}
                  </span>
                  {u.isOnline && (
                    <span className="w-1.5 h-1.5 rounded-full bg-trade-green shrink-0" title="Online" />
                  )}
                </div>
                <span className="text-[10px] text-text-secondary/70 truncate">
                  @{u.username} • {u.joinedDate}
                </span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col items-end pl-2">
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${getBadgeStyle(
                  u.trustBadge
                )}`}
              >
                {u.trustBadge}
              </span>
              <span className="text-[9px] text-text-secondary/60 mt-0.5">
                {u.securityLevel}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Platform Real Trust Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border/40 text-center">
        <div className="p-2.5 rounded-xl bg-bg-base/70 border border-border/40">
          <div className="text-base font-black text-brand-yellow">
            {metrics.reserveBackingRatio}
          </div>
          <div className="text-[10px] font-semibold text-text-secondary uppercase mt-0.5">
            Proof of Reserves
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-bg-base/70 border border-border/40">
          <div className="text-base font-black text-trade-green">
            {metrics.securityBreaches} Breaches
          </div>
          <div className="text-[10px] font-semibold text-text-secondary uppercase mt-0.5">
            Security Track Record
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-bg-base/70 border border-border/40">
          <div className="text-base font-black text-text-primary">
            {metrics.matchingLatency}
          </div>
          <div className="text-[10px] font-semibold text-text-secondary uppercase mt-0.5">
            Execution Latency
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-bg-base/70 border border-border/40">
          <div className="text-base font-black text-text-primary">
            {metrics.coldStoragePercent}
          </div>
          <div className="text-[10px] font-semibold text-text-secondary uppercase mt-0.5">
            Cold Storage Ratio
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealUsersTrust;
