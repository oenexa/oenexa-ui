import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CreditCard,
  Download,
  History,
  Plus,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import QuickSearchModal from '../components/common/QuickSearchModal';
import { CopyButton } from '../components/payments/PaymentUiPrimitives';
import { QuantumReceiveCard } from '../components/wallet/QuantumReceiveCard';
import {
  QuantumSecuritySpecsCard,
  QuantumWalletListCard,
} from '../components/wallet/QuantumSecurityOverviewCard';
import { QuantumSendTxCard } from '../components/wallet/QuantumSendTxCard';
import { QuantumTxHistoryCard } from '../components/wallet/QuantumTxHistoryCard';
import { QuantumWalletSetupCard } from '../components/wallet/QuantumWalletSetupCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRealMarketData } from '../hooks/useRealMarketData';
import {
  oenexaNodeService,
  type OenexaAddressTx,
  type OenexaChainInfo,
  type OenexaFeeEstimate,
  type OenexaShieldedBalance,
  type OenexaTurnstileStatus,
} from '../services/oenexaNodeService';
import {
  ensureQuantumWalletEngine,
  getActiveQuantumWallet,
  listStoredQuantumWallets,
  removeQuantumWallet,
  saveQuantumWallet,
  setActiveQuantumWallet,
  subscribeQuantumWallet,
  triggerKeystoreDownload,
  type QuantumWalletEngineMode,
  type StoredQuantumWallet,
} from '../services/quantumWalletEngine';

type WalletTab = 'send' | 'receive' | 'history' | 'manage';

export const QuantumWalletPage: React.FC = () => {
  useDocumentTitle('Quantum-Proof Wallet · OENEXA');
  const { coins, currency, setCurrency } = useRealMarketData();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [engineMode, setEngineMode] = useState<QuantumWalletEngineMode>('NOBLE_FALLBACK');
  const [wallets, setWallets] = useState<StoredQuantumWallet[]>(() => listStoredQuantumWallets());
  const [activeWallet, setActiveWalletState] = useState<StoredQuantumWallet | null>(() =>
    getActiveQuantumWallet()
  );
  const [activeTab, setActiveTab] = useState<WalletTab>('send');

  const [balanceOnxc, setBalanceOnxc] = useState<number>(0);
  const [nonce, setNonce] = useState<number>(0);
  const [chainInfo, setChainInfo] = useState<OenexaChainInfo | null>(null);
  const [feeEstimate, setFeeEstimate] = useState<OenexaFeeEstimate | null>(null);
  const [transactions, setTransactions] = useState<OenexaAddressTx[]>([]);
  const [shielded, setShielded] = useState<OenexaShieldedBalance | null>(null);
  const [turnstile, setTurnstile] = useState<OenexaTurnstileStatus | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    void ensureQuantumWalletEngine().then((mode) => {
      if (mounted) setEngineMode(mode);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return subscribeQuantumWallet(() => {
      setWallets(listStoredQuantumWallets());
      setActiveWalletState(getActiveQuantumWallet());
    });
  }, []);

  const syncChainState = useCallback(async () => {
    setSyncing(true);
    try {
      const [info, fees, sh, ts] = await Promise.all([
        oenexaNodeService.getChainInfo().catch(() => null),
        oenexaNodeService.estimateFee().catch(() => null),
        oenexaNodeService.getShieldedBalance().catch(() => null),
        oenexaNodeService.getTurnstileStatus().catch(() => null),
      ]);
      if (info) setChainInfo(info);
      if (fees) setFeeEstimate(fees);
      if (sh) setShielded(sh);
      if (ts) setTurnstile(ts);

      if (activeWallet?.address) {
        const [bal, txCount, txs] = await Promise.all([
          oenexaNodeService.getBalance(activeWallet.address).catch(() => null),
          oenexaNodeService.getTransactionCount(activeWallet.address).catch(() => 0),
          oenexaNodeService.getAddressTransactions(activeWallet.address, 25).catch(() => []),
        ]);
        if (bal) setBalanceOnxc(bal.balanceOnxc);
        setNonce(txCount);
        setTransactions(txs);
      } else {
        setBalanceOnxc(0);
        setNonce(0);
        setTransactions([]);
      }
    } finally {
      setSyncing(false);
    }
  }, [activeWallet?.address]);

  useEffect(() => {
    void syncChainState();
    const timer = setInterval(() => void syncChainState(), 15000);
    return () => clearInterval(timer);
  }, [syncChainState]);

  const handleWalletReady = (wallet: StoredQuantumWallet) => {
    const updated = saveQuantumWallet(wallet, true);
    setWallets(updated);
    setActiveWalletState(wallet);
    setActiveTab('send');
  };

  const handleSelectWallet = (address: string) => {
    setActiveQuantumWallet(address);
    setActiveWalletState(getActiveQuantumWallet());
  };

  const handleRemoveWallet = (address: string) => {
    const updated = removeQuantumWallet(address);
    setWallets(updated);
    setActiveWalletState(getActiveQuantumWallet());
  };

  const approxUsd = balanceOnxc * 12.5;

  return (
    <div className="min-h-screen bg-[#05070B] text-white flex flex-col font-sans selection:bg-[#00F0FF] selection:text-black pb-[68px] md:pb-0">
      <QuickSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} coins={coins} />
      <GlobalHeader
        onOpenSearch={() => setIsSearchOpen(true)}
        currency={currency}
        onCurrencyChange={setCurrency}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Top Hero Strip */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0E1624] via-[#0B1018] to-[#080B11] border border-[#1E2A3B] p-5 sm:p-7 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#00F0FF]/10 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-[#0ECB81] text-[10px] font-mono font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  NIST FIPS 204 ML-DSA-65
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/35 text-[#00F0FF] text-[10px] font-mono font-bold">
                  <Activity className="w-3 h-3" />
                  {chainInfo
                    ? `Chain #${chainInfo.chain_id} · Block #${chainInfo.height.toLocaleString()}`
                    : 'Syncing OENEXA L1...'}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#141A24] border border-[#252E3E] text-[#9AA4B2] text-[10px] font-mono">
                  {engineMode === 'WASM_NATIVE' ? 'Engine: Native Go WASM' : 'Engine: Browser ML-DSA-65'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Quantum-Computer-Proof Wallet
              </h1>
              <p className="text-xs sm:text-sm text-[#9AA4B2] max-w-2xl">
                Self-custody lattice cryptography for OENEXA Layer-1. Generate, recover, and sign ONXC transfers
                and staking transactions 100% locally in your browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void syncChainState()}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141923] border border-[#252C3A] text-xs font-bold text-white hover:border-[#00F0FF]/50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#00F0FF] ${syncing ? 'animate-spin' : ''}`} />
                <span>Sync L1</span>
              </button>
              <Link
                to="/buy"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-[#0ECB81] text-xs font-extrabold hover:bg-emerald-500/25"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Buy ONXC</span>
              </Link>
              {activeWallet && (
                <button
                  type="button"
                  onClick={() => setActiveTab('manage')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00F0FF] text-black text-xs font-extrabold hover:brightness-110 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Vault</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Main Content */}
        {!activeWallet ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <QuantumWalletSetupCard engineMode={engineMode} onWalletReady={handleWalletReady} />
            </div>
            <div className="lg:col-span-5">
              <QuantumSecuritySpecsCard />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active Vault Balance & Sovereign Address Card */}
            <section className="rounded-2xl bg-[#0D1117] border border-[#1F2633] p-5 sm:p-6 shadow-xl shadow-black/30">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00F0FF]">
                      <Wallet className="w-4 h-4" />
                      <span>{activeWallet.label}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#141A24] border border-[#252E3E] text-[10px] font-mono text-[#9AA4B2]">
                      {activeWallet.mode === 'WATCH_ONLY'
                        ? 'Watch-Only Telemetry'
                        : 'Argon2id + AES-256-GCM Keystore'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#141A24] border border-[#252E3E] text-[10px] font-mono text-[#9AA4B2]">
                      Nonce #{nonce}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-mono font-extrabold text-white tabular-nums">
                      {balanceOnxc.toLocaleString(undefined, {
                        minimumFractionDigits: 4,
                        maximumFractionDigits: 4,
                      })}{' '}
                      <span className="text-[#00F0FF] text-xl">ONXC</span>
                    </span>
                    <span className="text-xs font-mono text-[#848E9C] tabular-nums">
                      ≈ ${approxUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <code
                      data-testid="active-wallet-address"
                      className="text-xs font-mono text-slate-300 bg-[#090C11] border border-[#1F2633] rounded-lg px-2.5 py-1 break-all"
                    >
                      {activeWallet.address}
                    </code>
                    <CopyButton value={activeWallet.address} label="Copy" compact />
                    {activeWallet.keystoreJson && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerKeystoreDownload(activeWallet.address, activeWallet.keystoreJson!)
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#141820] border border-[#252B36] text-[10px] font-medium text-[#9AA4B2] hover:text-white hover:border-[#00F0FF]/50 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Backup .json</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Workspace Navigation Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0">
                  {(
                    [
                      ['send', 'Send & Stake', Send],
                      ['receive', 'Receive QR', QrCode],
                      ['history', 'L1 History', History],
                      ['manage', 'Add / Switch', Plus],
                    ] as const
                  ).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        activeTab === id
                          ? 'bg-[#00F0FF]/15 border-[#00F0FF]/50 text-[#00F0FF]'
                          : 'bg-[#090C11] border-[#1F2633] text-[#9AA4B2] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Active Workspace + Side Column */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-6">
                {activeTab === 'send' && (
                  <QuantumSendTxCard
                    wallet={activeWallet}
                    balanceOnxc={balanceOnxc}
                    chainInfo={chainInfo}
                    feeEstimate={feeEstimate}
                    onBroadcastSuccess={() => void syncChainState()}
                    onRequestNewVault={() => setActiveTab('manage')}
                  />
                )}
                {activeTab === 'receive' && <QuantumReceiveCard wallet={activeWallet} />}
                {activeTab === 'history' && (
                  <QuantumTxHistoryCard
                    transactions={transactions}
                    shielded={shielded}
                    turnstile={turnstile}
                    loading={syncing}
                    onRefresh={() => void syncChainState()}
                  />
                )}
                {activeTab === 'manage' && (
                  <QuantumWalletSetupCard engineMode={engineMode} onWalletReady={handleWalletReady} />
                )}
              </div>

              <div className="lg:col-span-5 space-y-6">
                <QuantumWalletListCard
                  wallets={wallets}
                  activeAddress={activeWallet.address}
                  onSelect={handleSelectWallet}
                  onRemove={handleRemoveWallet}
                />
                {activeTab !== 'history' ? (
                  <QuantumTxHistoryCard
                    transactions={transactions.slice(0, 5)}
                    shielded={shielded}
                    turnstile={turnstile}
                    loading={syncing}
                    onRefresh={() => void syncChainState()}
                  />
                ) : (
                  <QuantumSecuritySpecsCard />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default QuantumWalletPage;
