import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../hooks/useAuth';

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: 'What is OENEXA Prime?',
    a: 'OENEXA Prime is our institutional token launch and ecosystem allocation platform. It provides early access to vetted blockchain projects and native Layer-1 ONXC infrastructure upgrades.',
  },
  {
    q: 'How do I participate in token issuances?',
    a: 'Users must hold verified Level-1 KYC status and maintain an active balance of ONXC or USDT in their Spot portfolio during the snapshot calculation window.',
  },
  {
    q: 'What is the native ONXC Layer-1 consensus yield?',
    a: 'ONXC validators and delegators currently earn an estimated 14.2% APY in protocol staking emissions, settled on each finalized block epoch.',
  },
  {
    q: 'How does post-quantum custody protect allocation tokens?',
    a: 'All newly issued tokens and protocol reserves are safeguarded by lattice-based post-quantum cryptography, shielding private keys from future quantum computing decryption attacks.',
  },
];

export const PrimePage: React.FC = () => {
  useDocumentTitle('OENEXA Prime · Token Launch & Layer-1 Ecosystem Showcase');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<'active' | 'upcoming' | 'completed'>('active');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [notified, setNotified] = useState(false);

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      <GlobalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Hero Banner */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#0D1015] via-[#11141A] to-[#0D1015] border border-[#1F242D] p-6 sm:p-12 overflow-hidden shadow-2xl">
          <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-[#00F0FF]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#161A22] border border-[#00F0FF]/30 text-xs">
              <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
              <span className="text-[#00F0FF] font-mono font-bold">PRIMARY ASSET ACCELERATOR</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              OENEXA <span className="text-[#00F0FF]">PRIME</span>
            </h1>

            <p className="text-sm sm:text-base text-[#848E9C] leading-relaxed">
              Institutional token launches, exclusive allocation rounds, and native ONXC Layer-1 blockchain staking with zero counterparty risk.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="px-6 py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs sm:text-sm hover:bg-cyan-300 transition-colors shadow-lg shadow-[#00F0FF]/20 cursor-pointer"
                >
                  Log in to Participate
                </button>
              ) : (
                <Link
                  to="/trade/ONXC_USDT"
                  className="px-6 py-3 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs sm:text-sm hover:bg-cyan-300 transition-colors shadow-lg shadow-[#00F0FF]/20"
                >
                  Trade ONXC Market →
                </Link>
              )}

              <button
                type="button"
                onClick={() => setNotified((prev) => !prev)}
                className={`px-4 py-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer flex items-center space-x-2 ${
                  notified
                    ? 'bg-[#0ECB81]/15 border-[#0ECB81]/40 text-[#0ECB81]'
                    : 'bg-[#141820] border-[#1F242D] text-[#848E9C] hover:text-white'
                }`}
              >
                <span>🔔</span>
                <span>{notified ? 'Subscribed to Alerts' : 'Notify Me'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-[#1F242D] pb-3 text-sm font-bold">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              tab === 'active'
                ? 'bg-[#1F242D] text-[#00F0FF]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Active Launches
          </button>
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              tab === 'upcoming'
                ? 'bg-[#1F242D] text-[#00F0FF]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Upcoming Projects
          </button>
          <button
            type="button"
            onClick={() => setTab('completed')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              tab === 'completed'
                ? 'bg-[#1F242D] text-[#00F0FF]'
                : 'text-[#848E9C] hover:text-white'
            }`}
          >
            Completed Allocations
          </button>
        </div>

        {/* Tab 1: Active - Featured ONXC Layer-1 Spotlight Card */}
        {tab === 'active' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#0D1015] border border-[#00F0FF]/40 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#1F242D]">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#00F0FF]/20 border border-[#00F0FF]/40 flex items-center justify-center font-mono font-black text-2xl text-[#00F0FF]">
                    O
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-xl sm:text-2xl font-extrabold text-white">ONXC Layer-1</h2>
                      <span className="px-2 py-0.5 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] text-[10px] font-mono font-bold">
                        FEATURED L1
                      </span>
                    </div>
                    <p className="text-xs text-[#848E9C] mt-0.5">
                      Sovereign post-quantum DAG consensus network with sub-second settlement
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Link
                    to="/trade/ONXC_USDT"
                    className="px-5 py-2.5 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 transition-colors shadow-md"
                  >
                    Trade ONXC →
                  </Link>
                  <Link
                    to="/earn"
                    className="px-5 py-2.5 rounded-xl bg-[#141820] border border-[#1F242D] text-white font-bold text-xs hover:border-[#00F0FF]/40 transition-colors"
                  >
                    Stake & Earn 14.2% APY
                  </Link>
                </div>
              </div>

              {/* Real-time Telemetry Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-6">
                <div className="p-3 rounded-xl bg-[#11141A] border border-[#1F242D]">
                  <div className="text-[11px] text-[#848E9C]">Market Price</div>
                  <div className="text-base sm:text-lg font-mono font-black text-white mt-0.5">$2.450</div>
                  <div className="text-[10px] font-mono text-[#0ECB81]">+12.40% (24h)</div>
                </div>
                <div className="p-3 rounded-xl bg-[#11141A] border border-[#1F242D]">
                  <div className="text-[11px] text-[#848E9C]">Block Height</div>
                  <div className="text-base sm:text-lg font-mono font-black text-white mt-0.5">#1,482,920</div>
                  <div className="text-[10px] font-mono text-[#00F0FF]">Finalized 0.4s</div>
                </div>
                <div className="p-3 rounded-xl bg-[#11141A] border border-[#1F242D]">
                  <div className="text-[11px] text-[#848E9C]">Staking APR</div>
                  <div className="text-base sm:text-lg font-mono font-black text-[#0ECB81] mt-0.5">14.20%</div>
                  <div className="text-[10px] text-[#848E9C]">Daily Compounding</div>
                </div>
                <div className="p-3 rounded-xl bg-[#11141A] border border-[#1F242D]">
                  <div className="text-[11px] text-[#848E9C]">Total Supply</div>
                  <div className="text-base sm:text-lg font-mono font-black text-white mt-0.5">100M ONXC</div>
                  <div className="text-[10px] text-[#848E9C]">Deflationary Burn</div>
                </div>
                <div className="p-3 rounded-xl bg-[#11141A] border border-[#1F242D] col-span-2 md:col-span-1">
                  <div className="text-[11px] text-[#848E9C]">RPC Node Status</div>
                  <div className="text-base sm:text-lg font-mono font-black text-[#0ECB81] mt-0.5">Connected</div>
                  <div className="text-[10px] text-[#848E9C]">latency: 18ms</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Upcoming */}
        {tab === 'upcoming' && (
          <div className="p-8 rounded-3xl bg-[#0D1015] border border-[#1F242D] text-center space-y-3 animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-[#11141A] border border-[#1F242D] mx-auto flex items-center justify-center text-xl">
              ⏳
            </div>
            <h3 className="text-lg font-bold text-white">Post-Quantum Vault Token (PQVT)</h3>
            <p className="text-xs text-[#848E9C] max-w-md mx-auto">
              Allocation whitelist starts in 4 days. Hold a minimum of 500 ONXC to guarantee tier-1 launch participation rights.
            </p>
          </div>
        )}

        {/* Tab 3: Completed */}
        {tab === 'completed' && (
          <div className="p-8 rounded-3xl bg-[#0D1015] border border-[#1F242D] text-center space-y-3 animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-[#11141A] border border-[#1F242D] mx-auto flex items-center justify-center text-xl text-[#0ECB81]">
              ✓
            </div>
            <h3 className="text-lg font-bold text-white">OENEXA AI Swarms (OAIS)</h3>
            <p className="text-xs text-[#848E9C] max-w-md mx-auto">
              Completed round raised $4.2M equivalent with an all-time high ROI of +4,200% post-listing.
            </p>
          </div>
        )}

        {/* FAQ Section */}
        <div className="space-y-4 pt-6 border-t border-[#1F242D]">
          <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
          <div className="space-y-2">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[#0D1015] border border-[#1F242D] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-white hover:text-[#00F0FF] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <span className="text-[#848E9C] font-mono text-sm">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-[#848E9C] leading-relaxed border-t border-[#1F242D]/40 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default PrimePage;
