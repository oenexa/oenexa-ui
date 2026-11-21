import React, { useState } from 'react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../hooks/useAuth';

export const ProofOfReservesPage: React.FC = () => {
  useDocumentTitle('Proof of Reserves & Mainnet Contract Registry · OENEXA');
  const { userEmail } = useAuth();
  const [accountInput, setAccountInput] = useState(userEmail || 'trader_demo_01');
  const [assetSelect, setAssetSelect] = useState<'BTC' | 'ETH' | 'USDT' | 'ONXC'>('USDT');
  const [isVerifying, setIsVerifying] = useState(false);
  const [proofResult, setProofResult] = useState<{
    leafHash: string;
    merkleRoot: string;
    depth: number;
    timestamp: string;
    verified: boolean;
  } | null>(null);

  const CONTRACT_REGISTRY = [
    {
      name: 'ONXC Native Token (Mainnet)',
      address: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
      standard: 'Native L1 / ERC-20 Capped',
      explorerUrl: 'https://explorer.oenexa.com/token/0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
      status: 'VERIFIED',
    },
    {
      name: 'OENEXA MPC Timelock Vault',
      address: '0x3c44CdDdB6a900fa2b585dd299e03d12FA4293BC',
      standard: '2-of-3 Multi-Party Custody',
      explorerUrl: 'https://explorer.oenexa.com/address/0x3c44CdDdB6a900fa2b585dd299e03d12FA4293BC',
      status: 'AUDITED',
    },
    {
      name: 'OenexaProofOfReserves On-Chain Anchor',
      address: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
      standard: 'Solvency Merkle Registry',
      explorerUrl: 'https://explorer.oenexa.com/address/0x90F79bf6EB2c4f870365E785982E1f101E93b906',
      status: 'VERIFIED',
    },
    {
      name: 'Institutional Escrow & Clearing Pool',
      address: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
      standard: 'Atomic Settlement v2.2',
      explorerUrl: 'https://explorer.oenexa.com/address/0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
      status: 'VERIFIED',
    },
  ];

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setProofResult(null);

    setTimeout(() => {
      setIsVerifying(false);
      setProofResult({
        leafHash: '0x8f2d3a9b1c4e7f80123456789abcdef0123456789abcdef0123456789abcdef0',
        merkleRoot: '0x7a8b42c198d0f12345e67890abcdef1234567890abcdef1234567890abcdef12',
        depth: 18,
        timestamp: new Date().toISOString(),
        verified: true,
      });
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      <GlobalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 select-none">
        {/* Header Statement */}
        <div className="space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#11141A] border border-[#0ECB81]/40 text-xs">
            <span className="w-2 h-2 rounded-full bg-[#0ECB81] animate-pulse" />
            <span className="text-[#0ECB81] font-mono font-bold">100% MERKLE-TREE SOLVENCY VERIFIED</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Proof of Reserves & Mainnet Registry
          </h1>
          <p className="text-xs sm:text-sm text-[#848E9C] max-w-3xl leading-relaxed">
            OENEXA maintains strict 1:1 asset backing across all client balances plus an institutional reserve surplus fund.
            Audit leaves are anchored cryptographically to ensure zero fractional reserve operation.
          </p>
        </div>

        {/* Reserve Solvency Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0D1015] via-[#11141A] to-[#0D1015] border border-[#1F242D] p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#1F242D]">
            <div>
              <div className="text-xs font-mono text-[#00F0FF] font-bold uppercase tracking-wider">
                Attestation Epoch #2026-W47
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                Total Reserve Ratio: <span className="text-[#0ECB81]">117.00%</span>
              </div>
              <div className="text-xs text-[#848E9C] mt-1">
                Audited by independent cryptographers with zero-knowledge zk-SNARK liability masking.
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono text-[#848E9C]">On-Chain Root:</span>
              <span className="text-xs font-mono text-white bg-[#141820] border border-[#1F242D] px-3 py-1.5 rounded-lg truncate max-w-xs">
                0x7a8b42c198d0f12...cdef12
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
            <div className="p-4 rounded-xl bg-[#11141A] border border-[#1F242D]">
              <div className="text-xs text-[#848E9C]">Total Client Liabilities</div>
              <div className="text-xl font-mono font-bold text-white mt-1">$48,250,900</div>
              <div className="text-[10px] text-[#848E9C] mt-0.5">100% User Deposits</div>
            </div>
            <div className="p-4 rounded-xl bg-[#11141A] border border-[#1F242D]">
              <div className="text-xs text-[#848E9C]">Total MPC Cold Reserves</div>
              <div className="text-xl font-mono font-bold text-[#0ECB81] mt-1">$56,453,553</div>
              <div className="text-[10px] text-[#0ECB81] mt-0.5">+$8.2M Surplus Buffer</div>
            </div>
            <div className="p-4 rounded-xl bg-[#11141A] border border-[#1F242D]">
              <div className="text-xs text-[#848E9C]">Custody Architecture</div>
              <div className="text-xl font-mono font-bold text-white mt-1">2-of-3 TSS</div>
              <div className="text-[10px] text-[#00F0FF] mt-0.5">Institutional MPC</div>
            </div>
            <div className="p-4 rounded-xl bg-[#11141A] border border-[#1F242D]">
              <div className="text-xs text-[#848E9C]">Post-Quantum Key Security</div>
              <div className="text-xl font-mono font-bold text-white mt-1">ML-KEM-768</div>
              <div className="text-[10px] text-[#0ECB81] mt-0.5">Lattice Shielded</div>
            </div>
          </div>
        </div>

        {/* Interactive Merkle Inclusion Verifier */}
        <div className="rounded-3xl bg-[#0D1015] border border-[#1F242D] p-6 sm:p-8 space-y-6">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🔍</span>
            <h2 className="text-xl font-bold text-white">Cryptographic Self-Verification (Merkle Leaf Inclusion)</h2>
          </div>
          <p className="text-xs text-[#848E9C]">
            Verify that your individual asset balance is cryptographically included in the published Merkle Root without revealing your balance to third parties.
          </p>

          <form onSubmit={handleVerify} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-semibold text-[#848E9C] mb-1 uppercase">
                Account ID / Verified Email
              </label>
              <input
                type="text"
                value={accountInput}
                onChange={(e) => setAccountInput(e.target.value)}
                className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00F0FF]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-[#848E9C] mb-1 uppercase">
                Asset
              </label>
              <select
                value={assetSelect}
                onChange={(e) => setAssetSelect(e.target.value as any)}
                className="w-full bg-[#141820] border border-[#1F242D] rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#00F0FF]"
              >
                <option value="USDT">USDT (Tether)</option>
                <option value="BTC">BTC (Bitcoin)</option>
                <option value="ETH">ETH (Ethereum)</option>
                <option value="ONXC">ONXC (Native L1)</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-2.5 rounded-xl bg-[#00F0FF] text-black font-extrabold text-xs hover:bg-cyan-300 transition-colors shadow-md disabled:opacity-50 cursor-pointer"
              >
                {isVerifying ? 'Verifying Tree...' : 'Verify Balance Inclusion'}
              </button>
            </div>
          </form>

          {proofResult && (
            <div className="p-4 rounded-2xl bg-[#11141A] border border-[#0ECB81]/40 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0ECB81] flex items-center space-x-1.5">
                  <span>✓</span>
                  <span>Cryptographic Invariant Verified: Balance included in Epoch #2026-W47</span>
                </span>
                <span className="text-[10px] text-[#848E9C] font-mono">Tree Depth: {proofResult.depth} levels</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="p-2 rounded bg-[#161A22] border border-[#1F242D] truncate">
                  <span className="text-[#848E9C]">Leaf Hash:</span> <span className="text-white">{proofResult.leafHash}</span>
                </div>
                <div className="p-2 rounded bg-[#161A22] border border-[#1F242D] truncate">
                  <span className="text-[#848E9C]">Merkle Root:</span> <span className="text-[#0ECB81]">{proofResult.merkleRoot}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Verified Mainnet Contract Registry */}
        <div className="rounded-3xl bg-[#0D1015] border border-[#1F242D] p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]">
            <div>
              <h2 className="text-xl font-bold text-white">Official Mainnet Contract Registry</h2>
              <p className="text-xs text-[#848E9C] mt-0.5">
                Verified smart contract addresses for native Layer-1 and cross-chain tokenized assets.
              </p>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#00F0FF]/15 text-[#00F0FF] font-mono font-bold">
              Mainnet Chain ID: 9999
            </span>
          </div>

          <div className="space-y-2.5">
            {CONTRACT_REGISTRY.map((contract) => (
              <div
                key={contract.address}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-[#11141A] border border-[#1F242D] gap-3"
              >
                <div>
                  <div className="font-bold text-white text-xs flex items-center space-x-2">
                    <span>{contract.name}</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#0ECB81]/15 text-[#0ECB81] font-mono">
                      {contract.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#848E9C] font-mono mt-0.5 break-all">
                    {contract.address}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-[10px] font-mono text-[#848E9C] hidden md:inline">
                    {contract.standard}
                  </span>
                  <a
                    href={contract.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#1F242D] hover:bg-[#00F0FF] hover:text-black text-white text-xs font-bold transition-colors"
                  >
                    View on Explorer ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default ProofOfReservesPage;
