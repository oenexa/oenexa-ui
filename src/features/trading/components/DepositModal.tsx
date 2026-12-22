import React, { useState, useEffect } from 'react';
import { walletService } from '../../../services/walletService';
import { WALLET_UPDATED_EVENT } from '../../../hooks/useWallet';
import { useKyc } from '../../../hooks/useKyc';
import { KycVerificationModal } from '../../../components/kyc/KycVerificationModal';
import { bankingService } from '../../../services/bankingService';
import type { BankingRail, BankDepositInstructions, BankDepositReceipt } from '../../../services/bankingService';

export interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCurrency?: string;
}

export interface NetworkConfig {
  id: string;
  name: string;
  protocol: string;
  minDeposit: string;
  confirmations: string;
  hasTag: boolean;
  tagValue?: string;
  addressPrefix: string;
}

const SUPPORTED_ASSETS: Record<string, { name: string; networks: NetworkConfig[] }> = {
  ONXC: {
    name: 'Oenexa (Native)',
    networks: [
      {
        id: 'OENEXA',
        name: 'Oenexa L1 (Post-Quantum Native)',
        protocol: 'ML-DSA-65 / ML-KEM-768 PBFT',
        minDeposit: '1.00 ONXC',
        confirmations: '1 Confirmation (~2s)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'OENEXA_SHIELDED',
        name: 'Oenexa Shielded Pool (Dual-Pool Privacy)',
        protocol: 'Zero-Knowledge Shielded Pool',
        minDeposit: '5.00 ONXC',
        confirmations: '1 Confirmation (~2s)',
        hasTag: false,
        addressPrefix: '0x',
      },
    ],
  },
  USDT: {
    name: 'Tether USD',
    networks: [
      {
        id: 'TRC20',
        name: 'TRON (TRC20)',
        protocol: 'Tron Native TRC-20',
        minDeposit: '10.00 USDT',
        confirmations: '12 Blocks (~1m)',
        hasTag: true,
        tagValue: '782910',
        addressPrefix: 'T',
      },
      {
        id: 'ERC20',
        name: 'Ethereum (ERC20)',
        protocol: 'Ethereum Mainnet',
        minDeposit: '20.00 USDT',
        confirmations: '12 Confirmations (~3m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'BEP20',
        name: 'BNB Smart Chain (BEP20)',
        protocol: 'BSC POS',
        minDeposit: '10.00 USDT',
        confirmations: '15 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'SOLANA',
        name: 'Solana (SPL)',
        protocol: 'Solana SPL Token',
        minDeposit: '10.00 USDT',
        confirmations: 'Finalized (~10s)',
        hasTag: false,
        addressPrefix: 'Sol',
      },
    ],
  },
  BTC: {
    name: 'Bitcoin',
    networks: [
      {
        id: 'BITCOIN',
        name: 'Bitcoin (Native SegWit)',
        protocol: 'Bitcoin Mainnet Bech32',
        minDeposit: '0.0001 BTC',
        confirmations: '2 Confirmations (~20m)',
        hasTag: false,
        addressPrefix: 'bc1q',
      },
    ],
  },
  ETH: {
    name: 'Ethereum',
    networks: [
      {
        id: 'ETHEREUM',
        name: 'Ethereum (ERC20)',
        protocol: 'Ethereum Mainnet',
        minDeposit: '0.005 ETH',
        confirmations: '12 Confirmations (~3m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'ARBITRUM',
        name: 'Arbitrum One',
        protocol: 'Arbitrum Rollup',
        minDeposit: '0.002 ETH',
        confirmations: '30 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'OPTIMISM',
        name: 'Optimism (OP)',
        protocol: 'OP Mainnet',
        minDeposit: '0.002 ETH',
        confirmations: '30 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
    ],
  },
  SOL: {
    name: 'Solana',
    networks: [
      {
        id: 'SOLANA',
        name: 'Solana Native',
        protocol: 'Solana SPL',
        minDeposit: '0.05 SOL',
        confirmations: '32 Confirmations (~15s)',
        hasTag: false,
        addressPrefix: 'Sol',
      },
    ],
  },
  BNB: {
    name: 'BNB Chain',
    networks: [
      {
        id: 'BSC',
        name: 'BNB Smart Chain (BEP20)',
        protocol: 'BNB Chain Mainnet',
        minDeposit: '0.01 BNB',
        confirmations: '15 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
    ],
  },
};

const FIAT_CURRENCIES = [
  { code: 'EUR', name: 'Euro', flag: '🇪🇺', rail: 'SEPA_INSTANT' as BankingRail, railLabel: 'SEPA Instant' },
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸', rail: 'FEDWIRE' as BankingRail, railLabel: 'Fedwire / ACH' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧', rail: 'FASTER_PAYMENTS' as BankingRail, railLabel: 'Faster Payments' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭', rail: 'SWIFT' as BankingRail, railLabel: 'SIC / SWIFT' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪', rail: 'SWIFT' as BankingRail, railLabel: 'SWIFT Wire' },
];

export const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, defaultCurrency = 'USDT' }) => {
  // Method tab: 'crypto' or 'bank'
  const [depositMethod, setDepositMethod] = useState<'crypto' | 'bank'>('crypto');

  // Crypto Deposit State
  const [currency, setCurrency] = useState<string>(defaultCurrency);
  const [networkId, setNetworkId] = useState<string>('TRC20');
  const [copiedAddr, setCopiedAddr] = useState<boolean>(false);
  const [copiedTag, setCopiedTag] = useState<boolean>(false);
  const [depositAmount, setDepositAmount] = useState<string>('5000');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [txReceipt, setTxReceipt] = useState<{
    txHash: string;
    amount: string;
    currency: string;
    network: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fiat Banking Rails State
  const [selectedFiat, setSelectedFiat] = useState<string>('EUR');
  const [selectedRail, setSelectedRail] = useState<BankingRail>('SEPA_INSTANT');
  const [bankInstructions, setBankInstructions] = useState<BankDepositInstructions | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [bankDepositAmount, setBankDepositAmount] = useState<string>('5000');
  const [senderName, setSenderName] = useState<string>('');
  const [senderIban, setSenderIban] = useState<string>('');
  const [bankReceipt, setBankReceipt] = useState<BankDepositReceipt | null>(null);

  const { isVerified, isTier2OrAbove, isKycModalOpen, openKycModal, closeKycModal } = useKyc(isOpen);

  // Load bank instructions whenever fiat currency or rail changes
  useEffect(() => {
    if (depositMethod === 'bank' && isOpen) {
      bankingService.getDepositInstructions(selectedFiat, selectedRail).then((res) => {
        setBankInstructions(res);
      });
    }
  }, [depositMethod, selectedFiat, selectedRail, isOpen]);

  // Synchronize crypto default selection when modal opens
  useEffect(() => {
    if (isOpen && defaultCurrency && SUPPORTED_ASSETS[defaultCurrency]) {
      setCurrency(defaultCurrency);
      setNetworkId(SUPPORTED_ASSETS[defaultCurrency].networks[0].id);
      setDepositAmount(defaultCurrency === 'USDT' ? '5000' : '1');
    }
  }, [defaultCurrency, isOpen]);

  const handleCurrencyChange = (newCurr: string) => {
    setCurrency(newCurr);
    const asset = SUPPORTED_ASSETS[newCurr];
    if (asset && asset.networks.length > 0) {
      setNetworkId(asset.networks[0].id);
    }
    setDepositAmount(newCurr === 'USDT' ? '5000' : newCurr === 'BTC' ? '0.5' : '2.0');
    setTxReceipt(null);
    setErrorMessage(null);
  };

  const handleFiatChange = (fiatCode: string, rail: BankingRail) => {
    setSelectedFiat(fiatCode);
    setSelectedRail(rail);
    setBankReceipt(null);
    setErrorMessage(null);
  };

  if (!isOpen) return null;

  const currentAsset = SUPPORTED_ASSETS[currency] || SUPPORTED_ASSETS['USDT'];
  const currentNetwork =
    currentAsset.networks.find((n) => n.id === networkId) || currentAsset.networks[0];

  const getGeneratedAddress = (): string => {
    switch (currentNetwork.id) {
      case 'OENEXA':
        return '0xa1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0';
      case 'OENEXA_SHIELDED':
        return '0x99887766554433221100ffeeddccbbaa0123456789abcdef0123456789abcdef0';
      case 'TRC20':
        return 'TRx8eK4qA2n7mB1Z9vX6wL5pC3dE8fY9uJ';
      case 'BITCOIN':
        return 'bc1q9x4p96p5u4m7z0a3k8e6w2r8y1v5d3s7c9f8j0';
      case 'SOLANA':
        return '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R';
      default:
        return '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
    }
  };

  const depositAddress = getGeneratedAddress();

  const handleCopyText = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(depositAddress);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleCopyTag = () => {
    if (currentNetwork.tagValue) {
      navigator.clipboard.writeText(currentNetwork.tagValue);
      setCopiedTag(true);
      setTimeout(() => setCopiedTag(false), 2000);
    }
  };

  // Execute Crypto Deposit
  const handleExecuteDeposit = async () => {
    setErrorMessage(null);
    const parsedAmount = parseFloat(depositAmount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter a valid deposit amount greater than zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      await walletService.deposit(currency, parsedAmount);
      const simulatedHash = `0x${Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) =>
        b.toString(16).padStart(2, '0')
      ).join('')}`;

      setTxReceipt({
        txHash: simulatedHash,
        amount: parsedAmount.toLocaleString(),
        currency,
        network: currentNetwork.name,
      });

      window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Deposit execution failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm Real Bank Wire Deposit
  const handleConfirmBankDeposit = async () => {
    setErrorMessage(null);
    const parsedAmount = parseFloat(bankDepositAmount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter a valid transfer amount.');
      return;
    }
    if (!bankInstructions) return;

    setIsSubmitting(true);
    try {
      const receipt = await bankingService.confirmBankDeposit({
        amount: parsedAmount,
        currency: selectedFiat,
        bankingRail: selectedRail,
        paymentReference: bankInstructions.paymentReference,
        senderLegalName: senderName.trim() || undefined,
        senderIban: senderIban.trim() || undefined,
      });
      setBankReceipt(receipt);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Bank deposit confirmation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <KycVerificationModal
        isOpen={isKycModalOpen}
        onClose={closeKycModal}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-bg-panel border border-border/80 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          {/* Modal Header */}
          <div className="px-5 py-4 border-b border-border/60 bg-bg-base/70 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="p-1.5 rounded-lg bg-brand-yellow/15 text-brand-yellow text-sm font-bold">
                ⚡
              </span>
              <div>
                <h2 className="font-bold text-text-primary text-sm sm:text-base">
                  Deposit Crypto & Funds
                </h2>
                <p className="text-[11px] text-text-secondary">
                  Add assets via blockchain networks or real banking rails
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer text-sm font-bold"
            >
              ✕
            </button>
          </div>

          {/* Institutional KYC Tier Guard Banner */}
          <div className={`px-5 py-2.5 border-b text-xs flex items-center justify-between ${
            isTier2OrAbove
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : isVerified
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              : 'bg-yellow-500/10 border-yellow-500/20 text-text-primary'
          }`}>
            <div className="flex items-center space-x-2">
              <span>{isTier2OrAbove ? '🛡️' : isVerified ? '⚡' : '⚠️'}</span>
              <span>
                <strong>KYC Status:</strong> {isTier2OrAbove ? 'Tier 2 Verified ($50k/day)' : isVerified ? 'Tier 1 Basic ($2k/day)' : 'Tier 0 Unverified'}
              </span>
            </div>
            {!isTier2OrAbove && (
              <button
                onClick={openKycModal}
                type="button"
                className="px-2 py-0.5 rounded bg-brand-yellow text-slate-950 font-bold text-[11px] hover:bg-yellow-400 transition-colors cursor-pointer"
              >
                {isVerified ? 'Upgrade Tier 2' : 'Verify Identity'}
              </button>
            )}
          </div>

          {/* Dual Method Selector: Crypto vs Real Banking */}
          <div className="px-5 pt-3 pb-1 border-b border-border/40 bg-bg-panel flex gap-2">
            <button
              type="button"
              onClick={() => {
                setDepositMethod('crypto');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                depositMethod === 'crypto'
                  ? 'bg-brand-yellow/15 border-brand-yellow text-brand-yellow shadow-sm'
                  : 'bg-bg-base border-border text-text-secondary hover:text-text-primary'
              }`}
            >
              <span>🪙</span>
              <span>Crypto Deposit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDepositMethod('bank');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                depositMethod === 'bank'
                  ? 'bg-brand-yellow/15 border-brand-yellow text-brand-yellow shadow-sm'
                  : 'bg-bg-base border-border text-text-secondary hover:text-text-primary'
              }`}
            >
              <span>🏦</span>
              <span>Bank Transfer (Wire / SEPA / ACH / FPS)</span>
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 overflow-y-auto space-y-4 text-xs">
            {/* ================= METHOD 1: CRYPTO DEPOSIT ================= */}
            {depositMethod === 'crypto' && (
              <>
                {/* Step 1: Asset Selector */}
                <div>
                  <label className="text-text-secondary font-medium block mb-1.5">1. Select Asset</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {Object.keys(SUPPORTED_ASSETS).map((coin) => (
                      <button
                        key={coin}
                        type="button"
                        onClick={() => handleCurrencyChange(coin)}
                        className={`py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                          currency === coin
                            ? 'bg-brand-yellow/15 border-brand-yellow text-brand-yellow font-bold shadow-sm'
                            : 'bg-bg-base border-border text-text-secondary hover:border-text-secondary/60 hover:text-text-primary'
                        }`}
                      >
                        <div className="text-xs font-bold">{coin}</div>
                        <div className="text-[10px] opacity-75 truncate">{SUPPORTED_ASSETS[coin].name.split(' ')[0]}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Blockchain Network Selector */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-text-secondary font-medium">2. Choose Deposit Blockchain</label>
                    <span className="text-[10px] text-text-secondary">Confirmations: {currentNetwork.confirmations}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {currentAsset.networks.map((net) => (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => {
                          setNetworkId(net.id);
                          setTxReceipt(null);
                          setErrorMessage(null);
                        }}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          networkId === net.id
                            ? 'bg-brand-yellow/15 border-brand-yellow text-brand-yellow font-bold shadow-sm'
                            : 'bg-bg-base border-border text-text-secondary hover:border-text-secondary/60 hover:text-text-primary'
                        }`}
                      >
                        <div className="text-xs font-bold">{net.name}</div>
                        <div className="text-[10px] opacity-75 truncate">{net.protocol}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: Deposit Address & QR Area */}
                <div className="bg-bg-base border border-border rounded-xl p-3.5 space-y-3">
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    {/* Simulated SVG QR Code */}
                    <div className="w-24 h-24 bg-white p-2 rounded-lg shrink-0 flex items-center justify-center border border-border shadow-sm">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-black fill-current">
                        <rect x="0" y="0" width="30" height="30" />
                        <rect x="5" y="5" width="20" height="20" fill="white" />
                        <rect x="10" y="10" width="10" height="10" />
                        <rect x="70" y="0" width="30" height="30" />
                        <rect x="75" y="5" width="20" height="20" fill="white" />
                        <rect x="80" y="10" width="10" height="10" />
                        <rect x="0" y="70" width="30" height="30" />
                        <rect x="5" y="75" width="20" height="20" fill="white" />
                        <rect x="10" y="80" width="10" height="10" />
                        <rect x="40" y="10" width="10" height="20" />
                        <rect x="40" y="40" width="20" height="20" />
                        <rect x="70" y="40" width="10" height="10" />
                        <rect x="10" y="40" width="10" height="10" />
                        <rect x="40" y="70" width="10" height="20" />
                        <rect x="60" y="70" width="20" height="10" />
                        <rect x="80" y="80" width="10" height="10" />
                      </svg>
                    </div>

                    <div className="w-full space-y-1.5">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-text-secondary">Deposit Address ({currentNetwork.name})</span>
                        <span className="text-emerald-400 font-semibold text-[10px]">Active & Verified</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <div className="bg-bg-panel border border-border px-2.5 py-2 rounded-lg font-mono text-xs text-text-primary break-all flex-1 select-all">
                          {depositAddress}
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyAddress}
                          className="px-3 py-2 bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold rounded-lg text-xs transition-colors shrink-0 cursor-pointer shadow-sm"
                        >
                          {copiedAddr ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-text-secondary font-mono pt-1">
                        <span className="flex items-center space-x-1">
                          <span className="text-emerald-400">●</span>
                          <span>2-of-3 Institutional MPC Protected</span>
                        </span>
                        <a href="/reserves" className="text-brand-yellow hover:underline flex items-center space-x-1">
                          <span>Proof of Reserves (117%) ↗</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Tag / Memo if network requires */}
                  {currentNetwork.hasTag && currentNetwork.tagValue && (
                    <div className="border-t border-border/50 pt-2.5 space-y-1">
                      <div className="flex justify-between text-[11px] text-brand-yellow font-semibold">
                        <span>Address Tag / Memo (Required)</span>
                        <span className="text-[10px] text-text-secondary">Must include in transfer</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <div className="bg-bg-panel border border-border px-2.5 py-1.5 rounded-lg font-mono text-xs text-text-primary flex-1 select-all">
                          {currentNetwork.tagValue}
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyTag}
                          className="px-3 py-1.5 bg-bg-panel hover:bg-bg-hover border border-border text-text-primary rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {copiedTag ? 'Copied!' : 'Copy Tag'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Instant Deposit Simulation Widget */}
                <div className="border border-border/70 rounded-xl p-3 bg-bg-base/40 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-text-primary text-xs">Simulate Inbound On-Chain Deposit</span>
                    <span className="text-[10px] text-brand-yellow font-mono">Double-Entry Ledger</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step="any"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      placeholder="Amount to credit"
                      className="flex-1 bg-bg-base border border-border px-3 py-1.5 rounded-lg text-xs font-mono text-text-primary focus:border-brand-yellow focus:outline-none"
                    />
                    <span className="text-xs font-bold text-text-secondary font-mono">{currency}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-[11px]">
                    {errorMessage}
                  </div>
                )}

                {txReceipt && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5 text-[11px]">
                    <div className="flex items-center text-emerald-400 font-bold space-x-1">
                      <span>✓</span>
                      <span>Deposit Successfully Credited to Wallet</span>
                    </div>
                    <div className="text-text-primary font-mono text-xs">
                      +{txReceipt.amount} {txReceipt.currency}
                    </div>
                    <div className="text-text-secondary text-[10px] break-all">
                      Hash: <span className="text-text-primary">{txReceipt.txHash}</span>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ================= METHOD 2: REAL FIAT BANKING SYSTEM ================= */}
            {depositMethod === 'bank' && (
              <div className="space-y-4">
                {/* Currency & Rail Selector */}
                <div>
                  <label className="text-text-secondary font-medium block mb-1.5">
                    1. Select Fiat Currency & Banking Rail
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {FIAT_CURRENCIES.map((fiat) => (
                      <button
                        key={fiat.code}
                        type="button"
                        onClick={() => handleFiatChange(fiat.code, fiat.rail)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedFiat === fiat.code
                            ? 'bg-brand-yellow/15 border-brand-yellow text-brand-yellow font-bold shadow-sm'
                            : 'bg-bg-base border-border text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        <div className="text-sm">{fiat.flag}</div>
                        <div className="text-xs font-bold">{fiat.code}</div>
                        <div className="text-[10px] opacity-75 truncate">{fiat.railLabel}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Official Bank Deposit Instructions Card */}
                {bankInstructions && (
                  <div className="bg-bg-base border border-border rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-border/60 pb-2">
                      <div>
                        <div className="text-xs font-bold text-text-primary">{bankInstructions.bankName}</div>
                        <div className="text-[10px] text-text-secondary">{bankInstructions.bankAddress}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                        {bankInstructions.settlementTime}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs font-mono">
                      {/* Beneficiary Name */}
                      <div className="flex justify-between items-center py-1 border-b border-border/30">
                        <span className="text-text-secondary">Beneficiary:</span>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-text-primary">{bankInstructions.beneficiaryName}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(bankInstructions.beneficiaryName, 'bene')}
                            className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                          >
                            {copiedField === 'bene' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>

                      {/* IBAN (for EUR/SWIFT) */}
                      {bankInstructions.iban && (
                        <div className="flex justify-between items-center py-1 border-b border-border/30">
                          <span className="text-text-secondary">Virtual IBAN:</span>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-text-primary">{bankInstructions.iban}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(bankInstructions.iban!, 'iban')}
                              className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                            >
                              {copiedField === 'iban' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* BIC / SWIFT */}
                      <div className="flex justify-between items-center py-1 border-b border-border/30">
                        <span className="text-text-secondary">BIC / SWIFT:</span>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-text-primary">{bankInstructions.bicSwift}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(bankInstructions.bicSwift, 'bic')}
                            className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                          >
                            {copiedField === 'bic' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>

                      {/* Routing Number (USD) */}
                      {bankInstructions.routingNumber && (
                        <div className="flex justify-between items-center py-1 border-b border-border/30">
                          <span className="text-text-secondary">Routing (ABA):</span>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-text-primary">{bankInstructions.routingNumber}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(bankInstructions.routingNumber!, 'routing')}
                              className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                            >
                              {copiedField === 'routing' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Account Number (USD/GBP) */}
                      {bankInstructions.accountNumber && (
                        <div className="flex justify-between items-center py-1 border-b border-border/30">
                          <span className="text-text-secondary">Account Number:</span>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-text-primary">{bankInstructions.accountNumber}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(bankInstructions.accountNumber!, 'acc')}
                              className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                            >
                              {copiedField === 'acc' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Sort Code (GBP) */}
                      {bankInstructions.sortCode && (
                        <div className="flex justify-between items-center py-1 border-b border-border/30">
                          <span className="text-text-secondary">Sort Code:</span>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-text-primary">{bankInstructions.sortCode}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(bankInstructions.sortCode!, 'sort')}
                              className="text-[10px] text-brand-yellow hover:underline cursor-pointer"
                            >
                              {copiedField === 'sort' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* MANDATORY PAYMENT REFERENCE (CRITICAL) */}
                      <div className="p-3 bg-brand-yellow/15 border border-brand-yellow/50 rounded-xl flex items-center justify-between mt-2">
                        <div>
                          <div className="text-[10px] uppercase font-bold text-brand-yellow tracking-wider">
                            Mandatory Payment Reference
                          </div>
                          <div className="text-sm font-black text-text-primary">{bankInstructions.paymentReference}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText(bankInstructions.paymentReference, 'ref')}
                          className="px-3 py-1.5 bg-brand-yellow text-slate-950 font-bold rounded-lg text-xs hover:bg-yellow-400 transition-all cursor-pointer shadow"
                        >
                          {copiedField === 'ref' ? 'Copied!' : 'Copy Reference'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Instant Bank Deposit Confirmation Simulation Form */}
                <div className="bg-bg-base/50 border border-border rounded-xl p-3.5 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-text-primary text-xs">Asset Adding: Confirm Bank Deposit</span>
                    <span className="text-[10px] text-emerald-400 font-semibold">Instant Inbound Credit</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="any"
                      value={bankDepositAmount}
                      onChange={(e) => setBankDepositAmount(e.target.value)}
                      placeholder="Transfer amount (e.g. 5000)"
                      className="bg-bg-panel border border-border px-3 py-1.5 rounded-lg text-xs font-mono text-text-primary focus:border-brand-yellow focus:outline-none"
                    />
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Sender Legal Name"
                      className="bg-bg-panel border border-border px-3 py-1.5 rounded-lg text-xs text-text-primary focus:border-brand-yellow focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={senderIban}
                    onChange={(e) => setSenderIban(e.target.value)}
                    placeholder="Sender IBAN / Originating Account Number (Optional)"
                    className="w-full bg-bg-panel border border-border px-3 py-1.5 rounded-lg text-xs font-mono text-text-primary focus:border-brand-yellow focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleConfirmBankDeposit}
                    className="w-full py-2.5 bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-1.5"
                  >
                    <span>{isSubmitting ? 'Verifying Wire...' : 'Confirm Inbound Transfer & Credit Asset'}</span>
                    <span>🏦</span>
                  </button>
                </div>

                {errorMessage && (
                  <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-[11px]">
                    {errorMessage}
                  </div>
                )}

                {bankReceipt && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5 text-[11px]">
                    <div className="flex items-center text-emerald-400 font-bold space-x-1.5">
                      <span>✓</span>
                      <span>Bank Transfer Received & Added to Trading Wallet</span>
                    </div>
                    <div className="text-text-primary font-mono text-xs">
                      +{bankReceipt.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {bankReceipt.currency}
                    </div>
                    <div className="text-text-secondary text-[10px] break-all">
                      Transaction Ref: <span className="text-text-primary font-mono">{bankReceipt.bankTransactionReference}</span>
                    </div>
                    <div className="text-text-secondary text-[10px]">
                      Deposit ID: <span className="text-text-primary font-mono">{bankReceipt.depositId}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-3 border-t border-border/60 bg-bg-base/70 flex justify-between items-center text-xs">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-bg-base hover:bg-bg-hover border border-border text-text-secondary hover:text-text-primary rounded-xl font-semibold cursor-pointer text-xs transition-colors"
            >
              Close
            </button>
            {depositMethod === 'crypto' && (
              <button
                type="button"
                onClick={handleExecuteDeposit}
                disabled={isSubmitting}
                className="px-5 py-2 bg-brand-yellow hover:bg-yellow-400 text-slate-950 font-bold rounded-xl transition-all cursor-pointer text-xs disabled:opacity-50 shadow-md flex items-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Processing On-Chain...' : 'Confirm Deposit Credit'}</span>
                <span>⚡</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DepositModal;
