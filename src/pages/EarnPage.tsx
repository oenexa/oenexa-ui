import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface EarnVault {
  id: string;
  asset: string;
  name: string;
  apy: string;
  term: string;
  risk: 'Low' | 'Medium';
  minDeposit: string;
  badge?: string;
}

export const EarnPage: React.FC = () => {
  useDocumentTitle('OENEXA Earn · Staking & Institutional Yield Vaults');
  const [filter, setFilter] = useState<'all' | 'flexible' | 'locked'>('all');

  const vaults: EarnVault[] = [
    {
      id: 'onxc-staking',
      asset: 'ONXC',
      name: 'ONXC Native Layer-1 Validator Staking',
      apy: '14.20%',
      term: 'Locked 30d',
      risk: 'Low',
      minDeposit: '50 ONXC',
      badge: 'NATIVE L1',
    },
    {
      id: 'usdt-flexible',
      asset: 'USDT',
      name: 'USDT Institutional Lending Vault',
      apy: '8.50%',
      term: 'Flexible (Instant)',
      risk: 'Low',
      minDeposit: '100 USDT',
    },
    {
      id: 'btc-yield',
      asset: 'BTC',
      name: 'Bitcoin Covered Staking',
      apy: '4.25%',
      term: 'Flexible (Instant)',
      risk: 'Low',
      minDeposit: '0.005 BTC',
    },
    {
      id: 'eth-yield',
      asset: 'ETH',
      name: 'Ethereum L1 Consensus Node Pool',
      apy: '5.10%',
      term: 'Flexible (Instant)',
      risk: 'Low',
      minDeposit: '0.05 ETH',
    },
    {
      id: 'sol-staking',
      asset: 'SOL',
      name: 'Solana High-Yield Validator Delegator',
      apy: '7.80%',
      term: 'Locked 14d',
      risk: 'Low',
      minDeposit: '1 SOL',
    },
  ];

  const filteredVaults = filter === 'all'
    ? vaults
    : filter === 'flexible'
    ? vaults.filter((v) => v.term.includes('Flexible'))
    : vaults.filter((v) => v.term.includes('Locked'));

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      <GlobalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#11141A] border border-[#1F242D] text-xs mb-2">
            <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse" />
            <span className="text-[#0ECB81] font-mono font-bold">100% MERKLE-TREE PROOF OF RESERVES</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Earn Simple & Institutional Yield
          </h1>
          <p className="text-xs sm:text-sm text-[#848E9C] mt-1 max-w-2xl leading-relaxed">
            Put your crypto to work. Earn competitive passive yields across native ONXC Layer-1 validator consensus, stablecoin money markets, and major assets.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 bg-[#11141A] border border-[#1F242D] p-1 rounded-xl w-fit text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              filter === 'all' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            All Vaults
          </button>
          <button
            type="button"
            onClick={() => setFilter('flexible')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              filter === 'flexible' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Flexible Withdrawal
          </button>
          <button
            type="button"
            onClick={() => setFilter('locked')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              filter === 'locked' ? 'bg-[#1F242D] text-[#00F0FF] font-bold' : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Fixed Term Staking
          </button>
        </div>

        {/* Vaults Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVaults.map((vault) => (
            <div
              key={vault.id}
              className="bg-[#0D1015] border border-[#1F242D] hover:border-[#00F0FF]/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-all duration-200 group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#141820] border border-[#1F242D] flex items-center justify-center font-bold text-sm text-white group-hover:border-[#00F0FF]/50 transition-colors">
                      {vault.asset.slice(0, 3)}
                    </div>
                    <div>
                      <div className="font-extrabold text-white text-sm flex items-center space-x-1.5">
                        <span>{vault.asset}</span>
                        {vault.badge && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-mono font-bold">
                            {vault.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#848E9C] line-clamp-1">{vault.name}</div>
                    </div>
                  </div>

                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#141820] text-[#848E9C] font-mono">
                    {vault.risk} Risk
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-[#1F242D]/60 flex items-end justify-between">
                  <div>
                    <div className="text-[10px] text-[#848E9C] uppercase tracking-wider font-semibold">
                      Estimated APY
                    </div>
                    <div className="text-2xl font-black font-mono text-[#0ECB81] mt-0.5">
                      {vault.apy}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#848E9C]">Duration</div>
                    <div className="text-xs font-mono text-white font-bold">{vault.term}</div>
                  </div>
                </div>

                <div className="text-[11px] text-[#848E9C] pt-2">
                  Min deposit: <span className="text-white font-mono">{vault.minDeposit}</span>
                </div>
              </div>

              <Link
                to="/portfolio"
                className="w-full py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] group-hover:bg-[#00F0FF] group-hover:text-black group-hover:border-[#00F0FF] text-white font-bold text-xs text-center transition-all duration-200"
              >
                Deposit & Stake →
              </Link>
            </div>
          ))}
        </div>
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default EarnPage;
