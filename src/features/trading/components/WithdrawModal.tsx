import React, { useState, useEffect } from 'react';
import { walletService } from '../../../services/walletService';
import type { WithdrawFundsResponse } from '../../../services/walletService';
import { WALLET_UPDATED_EVENT } from '../../../hooks/useWallet';
import { useKyc } from '../../../hooks/useKyc';
import { KycVerificationModal } from '../../../components/kyc/KycVerificationModal';
import { bankingService } from '../../../services/bankingService';
import type { BankingRail, BankWithdrawalReceipt } from '../../../services/bankingService';

export interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCurrency?: string;
}

export interface NetworkWithdrawConfig {
  id: string;
  name: string;
  protocol: string;
  fee: number;
  minWithdrawal: number;
  confirmations: string;
  hasTag: boolean;
  addressPrefix: string;
}

const SUPPORTED_ASSETS: Record<string, { name: string; networks: NetworkWithdrawConfig[] }> = {
  ONXC: {
    name: 'Oenexa (Native)',
    networks: [
      {
        id: 'OENEXA',
        name: 'Oenexa L1 (Post-Quantum Native)',
        protocol: 'ML-DSA-65 / ML-KEM-768 PBFT',
        fee: 0.01,
        minWithdrawal: 1.0,
        confirmations: '1 Confirmation (~2s)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'OENEXA_SHIELDED',
        name: 'Oenexa Shielded Pool (Dual-Pool Privacy)',
        protocol: 'Zero-Knowledge Shielded Pool',
        fee: 0.05,
        minWithdrawal: 5.0,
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
        fee: 1.0,
        minWithdrawal: 10.0,
        confirmations: '12 Blocks (~1m)',
        hasTag: true,
        addressPrefix: 'T',
      },
      {
        id: 'ERC20',
        name: 'Ethereum (ERC20)',
        protocol: 'Ethereum Mainnet',
        fee: 12.0,
        minWithdrawal: 30.0,
        confirmations: '12 Confirmations (~3m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'BEP20',
        name: 'BNB Smart Chain (BEP20)',
        protocol: 'BSC POS',
        fee: 0.8,
        minWithdrawal: 10.0,
        confirmations: '15 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'SOLANA',
        name: 'Solana (SPL)',
        protocol: 'Solana SPL Token',
        fee: 1.0,
        minWithdrawal: 10.0,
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
        fee: 0.0002,
        minWithdrawal: 0.0008,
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
        fee: 0.0025,
        minWithdrawal: 0.01,
        confirmations: '12 Confirmations (~3m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'ARBITRUM',
        name: 'Arbitrum One',
        protocol: 'Arbitrum Rollup',
        fee: 0.00025,
        minWithdrawal: 0.003,
        confirmations: '30 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
      {
        id: 'OPTIMISM',
        name: 'Optimism (OP)',
        protocol: 'OP Mainnet',
        fee: 0.00025,
        minWithdrawal: 0.003,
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
        fee: 0.008,
        minWithdrawal: 0.05,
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
        protocol: 'Binance Smart Chain',
        fee: 0.001,
        minWithdrawal: 0.02,
        confirmations: '15 Confirmations (~1m)',
        hasTag: false,
        addressPrefix: '0x',
      },
    ],
  },
};

export interface FiatWithdrawOption {
  code: string;
  name: string;
  flag: string;
  defaultRail: BankingRail;
  rails: { rail: BankingRail; label: string; fee: number; settlement: string }[];
}

const FIAT_WITHDRAW_OPTIONS: FiatWithdrawOption[] = [
  {
    code: 'EUR',
    name: 'Euro',
    flag: '🇪🇺',
    defaultRail: 'SEPA_INSTANT',
    rails: [
      { rail: 'SEPA_INSTANT', label: 'SEPA Instant', fee: 1.5, settlement: '~10 Seconds' },
      { rail: 'SEPA', label: 'SEPA Standard', fee: 1.0, settlement: '1 Business Day' },
      { rail: 'SWIFT', label: 'SWIFT Wire', fee: 25.0, settlement: '1-3 Business Days' },
    ],
  },
  {
    code: 'USD',
    name: 'US Dollar',
    flag: '🇺🇸',
    defaultRail: 'FEDWIRE',
    rails: [
      { rail: 'FEDWIRE', label: 'Fedwire (Same-Day)', fee: 15.0, settlement: 'Same-Day (Cutoff 16:00 EST)' },
      { rail: 'ACH', label: 'ACH Transfer', fee: 1.0, settlement: '1-2 Business Days' },
      { rail: 'SWIFT', label: 'SWIFT Wire', fee: 25.0, settlement: '1-3 Business Days' },
    ],
  },
  {
    code: 'GBP',
    name: 'British Pound',
    flag: '🇬🇧',
    defaultRail: 'FASTER_PAYMENTS',
    rails: [
      { rail: 'FASTER_PAYMENTS', label: 'Faster Payments (FPS)', fee: 1.0, settlement: '~15 Seconds' },
      { rail: 'SWIFT', label: 'SWIFT Wire', fee: 25.0, settlement: '1-3 Business Days' },
    ],
  },
  {
    code: 'CHF',
    name: 'Swiss Franc',
    flag: '🇨🇭',
    defaultRail: 'SWIFT',
    rails: [
      { rail: 'SWIFT', label: 'SWIFT / SIC Wire', fee: 25.0, settlement: '1-3 Business Days' },
    ],
  },
  {
    code: 'AED',
    name: 'UAE Dirham',
    flag: '🇦🇪',
    defaultRail: 'SWIFT',
    rails: [
      { rail: 'SWIFT', label: 'SWIFT Wire', fee: 25.0, settlement: '1-3 Business Days' },
    ],
  },
];

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  defaultCurrency = 'USDT',
}) => {
  const { kycOverview, dailyLimit, remainingDailyLimit, isVerified, isTier2OrAbove, isKycModalOpen, openKycModal, closeKycModal } = useKyc(isOpen);

  // Method tab: 'crypto' or 'bank'
  const [withdrawMethod, setWithdrawMethod] = useState<'crypto' | 'bank'>('crypto');

  // Crypto State
  const [selectedCurrency, setSelectedCurrency] = useState<string>(
    SUPPORTED_ASSETS[defaultCurrency.toUpperCase()] ? defaultCurrency.toUpperCase() : 'USDT'
  );
  const [selectedNetworkId, setSelectedNetworkId] = useState<string>('TRC20');
  const [destinationAddress, setDestinationAddress] = useState<string>('');
  const [addressTag, setAddressTag] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [twoFactorPin, setTwoFactorPin] = useState<string>('');
  const [availableBalance, setAvailableBalance] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<WithdrawFundsResponse | null>(null);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  // Real Banking Rails State
  const [selectedFiat, setSelectedFiat] = useState<string>('EUR');
  const [selectedRail, setSelectedRail] = useState<BankingRail>('SEPA_INSTANT');
  const [beneficiaryName, setBeneficiaryName] = useState<string>('');
  const [beneficiaryBankName, setBeneficiaryBankName] = useState<string>('BNP Paribas');
  const [beneficiaryIban, setBeneficiaryIban] = useState<string>('FR7630006000011234567890189');
  const [beneficiaryAccountNumber, setBeneficiaryAccountNumber] = useState<string>('892100481042');
  const [beneficiaryRoutingNumber, setBeneficiaryRoutingNumber] = useState<string>('021000021');
  const [beneficiarySortCode, setBeneficiarySortCode] = useState<string>('20-00-00');
  const [beneficiaryBicSwift, setBeneficiaryBicSwift] = useState<string>('BNPAFR21XXX');
  const [bankAmount, setBankAmount] = useState<string>('1000');
  const [bankPin, setBankPin] = useState<string>('000000');
  const [bankReceipt, setBankReceipt] = useState<BankWithdrawalReceipt | null>(null);
  const [bankSubmitting, setBankSubmitting] = useState<boolean>(false);

  // Sync available balances on currency change or modal open
  useEffect(() => {
    if (!isOpen) return;

    const fetchBalance = async () => {
      try {
        const balances = await walletService.getBalances();
        if (withdrawMethod === 'crypto') {
          setAvailableBalance(balances[selectedCurrency]?.available || 0);
        } else {
          // For fiat withdrawal, check fiat balance or USDT liquidity pool
          const fiatBal = balances[selectedFiat]?.available ?? balances['USDT']?.available ?? 10000;
          setAvailableBalance(fiatBal);
        }
      } catch {
        setAvailableBalance(0);
      }
    };

    fetchBalance();
  }, [isOpen, selectedCurrency, selectedFiat, withdrawMethod]);

  // Sync default KYC legal name when overview is loaded
  useEffect(() => {
    if (!isOpen) return;
    if (kycOverview?.legalName) {
      setBeneficiaryName(kycOverview.legalName);
    } else if (!beneficiaryName) {
      setBeneficiaryName('Alexander Vance');
    }
  }, [isOpen, kycOverview, beneficiaryName]);

  // Adjust default network when changing crypto asset
  useEffect(() => {
    if (!isOpen) return;
    const asset = SUPPORTED_ASSETS[selectedCurrency];
    if (asset && asset.networks.length > 0) {
      setSelectedNetworkId(asset.networks[0].id);
    }
  }, [isOpen, selectedCurrency]);

  if (!isOpen) return null;

  // Crypto Calculations
  const currentAsset = SUPPORTED_ASSETS[selectedCurrency] || SUPPORTED_ASSETS['USDT'];
  const currentNetwork =
    currentAsset.networks.find((n) => n.id === selectedNetworkId) || currentAsset.networks[0];
  const parsedCryptoAmount = parseFloat(amount) || 0;
  const netCryptoAmount = Math.max(0, parsedCryptoAmount - currentNetwork.fee);

  // Bank Calculations
  const currentFiatConfig =
    FIAT_WITHDRAW_OPTIONS.find((f) => f.code === selectedFiat) || FIAT_WITHDRAW_OPTIONS[0];
  const currentRailConfig =
    currentFiatConfig.rails.find((r) => r.rail === selectedRail) || currentFiatConfig.rails[0];
  const parsedBankAmount = parseFloat(bankAmount) || 0;
  const netBankAmount = Math.max(0, parsedBankAmount - currentRailConfig.fee);

  // Validation
  const validateAddress = (addr: string, networkId: string): boolean => {
    if (!addr || !addr.trim()) return false;
    const clean = addr.trim();
    if (networkId.includes('OENEXA')) {
      return (
        (clean.startsWith('0x') || clean.startsWith('0X')) &&
        (clean.length === 66 || clean.length === 42)
      );
    }
    if (networkId.includes('OENEXA')) {
      return (
        (clean.startsWith('0x') || clean.startsWith('0X')) &&
        (clean.length === 66 || clean.length === 42)
      );
    }
    if (networkId.includes('TRC') || networkId.includes('TRON')) {
      return clean.startsWith('T') && clean.length === 34;
    }
    if (
      networkId.includes('ERC') ||
      networkId.includes('BEP') ||
      networkId.includes('BSC') ||
      networkId.includes('ETHEREUM') ||
      networkId.includes('ARBITRUM') ||
      networkId.includes('OPTIMISM')
    ) {
      return (clean.startsWith('0x') || clean.startsWith('0X')) && clean.length === 42;
    }
    if (networkId.includes('BITCOIN') || networkId.includes('BTC')) {
      return clean.startsWith('bc1q') || clean.startsWith('1') || clean.startsWith('3');
    }
    if (networkId.includes('SOLANA') || networkId.includes('SOL')) {
      return clean.length >= 32 && clean.length <= 44;
    }
    return clean.length >= 10;
  };

  const isAddressValid = destinationAddress ? validateAddress(destinationAddress, currentNetwork.id) : true;
  const ibanValidation = bankingService.validateIban(beneficiaryIban);

  const handlePercentageClick = (pct: number) => {
    setErrorMessage(null);
    if (availableBalance <= 0) {
      if (withdrawMethod === 'crypto') setAmount('0');
      else setBankAmount('0');
      return;
    }
    const calculated = (availableBalance * pct) / 100;
    if (withdrawMethod === 'crypto') {
      setAmount(selectedCurrency === 'USDT' ? calculated.toFixed(2) : calculated.toFixed(4));
    } else {
      setBankAmount(calculated.toFixed(2));
    }
  };

  const handleCryptoWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!destinationAddress.trim()) {
      setErrorMessage('Please enter a destination wallet address.');
      return;
    }

    if (!validateAddress(destinationAddress, currentNetwork.id)) {
      setErrorMessage(
        `Invalid address format for ${currentNetwork.name}. Please provide a valid on-chain destination.`
      );
      return;
    }

    if (!parsedCryptoAmount || parsedCryptoAmount <= 0) {
      setErrorMessage('Please enter a valid withdrawal amount.');
      return;
    }

    if (parsedCryptoAmount < currentNetwork.minWithdrawal) {
      setErrorMessage(
        `Minimum withdrawal amount is ${currentNetwork.minWithdrawal} ${selectedCurrency}.`
      );
      return;
    }

    if (parsedCryptoAmount <= currentNetwork.fee) {
      setErrorMessage(
        `Amount must exceed network fee of ${currentNetwork.fee} ${selectedCurrency}.`
      );
      return;
    }

    if (dailyLimit > 0 && remainingDailyLimit > 0 && parsedCryptoAmount > remainingDailyLimit) {
      setErrorMessage(
        `Withdrawal amount exceeds your remaining 24-hour limit of $${remainingDailyLimit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Please upgrade your KYC tier to increase your allowance.`
      );
      return;
    }

    if (parsedCryptoAmount > availableBalance) {
      setErrorMessage(
        `Insufficient funds. Available: ${availableBalance} ${selectedCurrency}, Requested: ${parsedCryptoAmount} ${selectedCurrency}.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await walletService.withdraw(
        selectedCurrency,
        parsedCryptoAmount,
        destinationAddress.trim(),
        currentNetwork.id,
        addressTag ? addressTag.trim() : undefined
      );

      setReceipt(res);
      setAvailableBalance(res.remainingBalance);

      const updatedBalances = await walletService.getBalances();
      window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT, { detail: updatedBalances }));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Withdrawal failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBankWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!beneficiaryName.trim()) {
      setErrorMessage('Beneficiary legal name is required by FATF Travel Rule.');
      return;
    }

    if (!beneficiaryBankName.trim()) {
      setErrorMessage('Beneficiary bank name is required.');
      return;
    }

    // Rail-specific account validation
    if (selectedRail === 'SEPA' || selectedRail === 'SEPA_INSTANT') {
      if (!ibanValidation.valid) {
        setErrorMessage(`Invalid IBAN: ${ibanValidation.message}`);
        return;
      }
    } else if (selectedRail === 'FEDWIRE' || selectedRail === 'ACH') {
      if (!beneficiaryRoutingNumber.trim() || beneficiaryRoutingNumber.trim().length !== 9) {
        setErrorMessage('Fedwire/ACH requires a valid 9-digit ABA Routing Number.');
        return;
      }
      if (!beneficiaryAccountNumber.trim()) {
        setErrorMessage('Beneficiary account number is required.');
        return;
      }
    } else if (selectedRail === 'FASTER_PAYMENTS') {
      if (!beneficiarySortCode.trim()) {
        setErrorMessage('UK Faster Payments requires a 6-digit sort code (e.g. 20-00-00).');
        return;
      }
      if (!beneficiaryAccountNumber.trim()) {
        setErrorMessage('Beneficiary 8-digit account number is required.');
        return;
      }
    } else if (selectedRail === 'SWIFT') {
      if (!beneficiaryBicSwift.trim() || beneficiaryBicSwift.trim().length < 8) {
        setErrorMessage('SWIFT transfers require an 8-11 character SWIFT/BIC code.');
        return;
      }
      if (!beneficiaryIban.trim() && !beneficiaryAccountNumber.trim()) {
        setErrorMessage('SWIFT transfer requires either an IBAN or an account number.');
        return;
      }
    }

    if (!parsedBankAmount || parsedBankAmount <= 0) {
      setErrorMessage('Please enter a valid withdrawal amount.');
      return;
    }

    if (parsedBankAmount <= currentRailConfig.fee) {
      setErrorMessage(`Amount must exceed banking execution fee of ${currentRailConfig.fee} ${selectedFiat}.`);
      return;
    }

    if (dailyLimit > 0 && remainingDailyLimit > 0 && parsedBankAmount > remainingDailyLimit) {
      setErrorMessage(
        `Withdrawal amount exceeds your remaining 24-hour limit of $${remainingDailyLimit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Please upgrade your KYC tier.`
      );
      return;
    }

    if (parsedBankAmount > availableBalance) {
      setErrorMessage(
        `Insufficient funds. Available: ${availableBalance.toFixed(2)} ${selectedFiat}, Requested: ${parsedBankAmount.toFixed(2)} ${selectedFiat}.`
      );
      return;
    }

    setBankSubmitting(true);
    try {
      const res = await bankingService.initiateBankWithdrawal({
        amount: parsedBankAmount,
        currency: selectedFiat,
        bankingRail: selectedRail,
        beneficiaryName: beneficiaryName.trim(),
        beneficiaryIban: beneficiaryIban.trim(),
        beneficiaryAccountNumber: beneficiaryAccountNumber.trim(),
        beneficiaryRoutingNumber: beneficiaryRoutingNumber.trim(),
        beneficiarySortCode: beneficiarySortCode.trim(),
        beneficiaryBicSwift: beneficiaryBicSwift.trim(),
        beneficiaryBankName: beneficiaryBankName.trim(),
        twoFactorPin: bankPin.trim() || '000000',
      });

      setBankReceipt(res);
      setAvailableBalance((prev) => Math.max(0, prev - parsedBankAmount));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Bank wire execution failed. Please verify credentials.');
    } finally {
      setBankSubmitting(false);
    }
  };

  const handleCopyTx = () => {
    if (receipt?.txHash) {
      navigator.clipboard.writeText(receipt.txHash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    }
  };

  const handleResetAndClose = () => {
    setReceipt(null);
    setBankReceipt(null);
    setAmount('');
    setBankAmount('');
    setDestinationAddress('');
    setAddressTag('');
    setTwoFactorPin('');
    setErrorMessage(null);
    onClose();
  };

  return (
    <>
      <KycVerificationModal isOpen={isKycModalOpen} onClose={closeKycModal} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdraw-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      >
        <div className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl text-slate-100 max-h-[92vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </div>
              <div>
                <h2 id="withdraw-modal-title" className="text-xl font-bold tracking-tight text-white">
                  Institutional Asset Withdrawal
                </h2>
                <p className="text-xs text-slate-400">Multi-network crypto liquidation & real fiat banking wire rails</p>
              </div>
            </div>
            <button
              onClick={handleResetAndClose}
              aria-label="Close"
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Institutional KYC Tier Guard Banner */}
          <div
            className={`mt-4 px-4 py-2.5 rounded-xl border text-xs flex items-center justify-between ${
              isTier2OrAbove
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : isVerified
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <span>{isTier2OrAbove ? '🛡️' : isVerified ? '⚡' : '⚠️'}</span>
              <span>
                <strong>KYC Status:</strong>{' '}
                {isTier2OrAbove
                  ? `Tier 2 Verified (Daily: $${dailyLimit.toLocaleString()})`
                  : isVerified
                  ? `Tier 1 Basic (Daily: $${dailyLimit.toLocaleString()})`
                  : 'Tier 0 Unverified (Limited)'}
              </span>
            </div>
            {!isTier2OrAbove && (
              <button
                onClick={openKycModal}
                type="button"
                className="px-2.5 py-1 rounded bg-brand-yellow text-slate-950 font-bold text-[11px] hover:bg-yellow-400 transition-colors cursor-pointer"
              >
                {isVerified ? 'Upgrade Tier 2' : 'Verify KYC'}
              </button>
            )}
          </div>

          {/* Dual Method Selector: Crypto vs Real Banking */}
          <div className="mt-4 p-1 rounded-xl bg-slate-950/60 border border-white/5 flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setWithdrawMethod('crypto');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                withdrawMethod === 'crypto'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>🪙</span>
              <span>Crypto On-Chain</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setWithdrawMethod('bank');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                withdrawMethod === 'bank'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>🏦</span>
              <span>Bank Wire Withdrawal (SEPA / ACH / SWIFT)</span>
            </button>
          </div>

          {/* ================= METHOD 1: CRYPTO WITHDRAWAL ================= */}
          {withdrawMethod === 'crypto' && (
            <>
              {receipt ? (
                /* Withdrawal Confirmation Receipt */
                <div className="mt-6 space-y-6">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 mb-3">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-bold text-emerald-400">Withdrawal Broadcasted Successfully</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Your transaction has been dispatched to the {receipt.blockchain} blockchain mempool.
                    </p>
                  </div>

                  <div className="space-y-3 rounded-xl border border-white/5 bg-slate-950/50 p-4 text-xs font-mono">
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Withdrawal ID:</span>
                      <span className="font-semibold text-white">{receipt.withdrawalId}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Gross Debited:</span>
                      <span className="text-slate-200">
                        {receipt.grossAmount} {receipt.currency}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Network Fee:</span>
                      <span className="text-amber-400">
                        {receipt.networkFee} {receipt.currency}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Net Received:</span>
                      <span className="font-bold text-emerald-400 text-sm">
                        {receipt.netAmount} {receipt.currency}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Destination:</span>
                      <span className="text-slate-300 truncate max-w-[280px]">{receipt.destinationAddress}</span>
                    </div>
                    <div className="py-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-slate-400">Transaction Hash:</span>
                        <button
                          onClick={handleCopyTx}
                          className="text-[11px] text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                        >
                          {copiedHash ? 'Copied!' : 'Copy Hash'}
                        </button>
                      </div>
                      <div className="bg-slate-900 p-2 rounded border border-white/5 text-[11px] text-slate-300 break-all select-all">
                        {receipt.txHash}
                      </div>
                    </div>
                    <div className="flex justify-between py-1 pt-2">
                      <span className="text-slate-400">Remaining Balance:</span>
                      <span className="font-semibold text-white">
                        {receipt.remainingBalance} {receipt.currency}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleResetAndClose}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-bold text-white hover:brightness-110 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    Done & Return to Terminal
                  </button>
                </div>
              ) : (
                /* Withdrawal Form */
                <form onSubmit={handleCryptoWithdrawSubmit} className="mt-5 space-y-5">
                  {/* Asset Selection */}
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-2">
                      1. Select Asset
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {Object.keys(SUPPORTED_ASSETS).map((coin) => (
                        <button
                          key={coin}
                          type="button"
                          onClick={() => {
                            setSelectedCurrency(coin);
                            setErrorMessage(null);
                          }}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            selectedCurrency === coin
                              ? 'border-amber-400 bg-amber-500/15 text-amber-300 shadow-md shadow-amber-500/10'
                              : 'border-white/5 bg-slate-800/40 text-slate-300 hover:bg-slate-800 hover:border-white/10'
                          }`}
                        >
                          <span className="text-sm">{coin}</span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            {SUPPORTED_ASSETS[coin].name.split(' ')[0]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Network Selection */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                        2. Select Withdrawal Network
                      </label>
                      <span className="text-[11px] text-slate-400">
                        Fee: <strong className="text-amber-400">{currentNetwork.fee} {selectedCurrency}</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {currentAsset.networks.map((net) => (
                        <button
                          key={net.id}
                          type="button"
                          onClick={() => {
                            setSelectedNetworkId(net.id);
                            setErrorMessage(null);
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            selectedNetworkId === net.id
                              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200 shadow-md shadow-cyan-500/10'
                              : 'border-white/5 bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          <div className="text-xs font-bold text-white">{net.id}</div>
                          <div className="text-[10px] text-slate-400 truncate">{net.name}</div>
                          <div className="text-[10px] text-amber-400 mt-1">Fee: {net.fee}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Destination Address Input */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="destination-address-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                        3. Destination Address
                      </label>
                      {destinationAddress && (
                        <span
                          className={`text-[11px] font-medium ${
                            isAddressValid ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isAddressValid ? `Valid ${currentNetwork.name}` : 'Invalid Address Format'}
                        </span>
                      )}
                    </div>
                    <input
                      id="destination-address-input"
                      type="text"
                      value={destinationAddress}
                      onChange={(e) => {
                        setDestinationAddress(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder={`Paste recipient ${currentNetwork.name} address...`}
                      className={`w-full rounded-xl border bg-slate-950/70 px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none transition-colors ${
                        !isAddressValid
                          ? 'border-rose-500/80 focus:border-rose-400'
                          : 'border-white/10 focus:border-cyan-400'
                      }`}
                    />
                  </div>

                  {/* Optional Address Tag / Memo */}
                  {currentNetwork.hasTag && (
                    <div>
                      <label htmlFor="address-tag-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                        Address Tag / Memo (Optional)
                      </label>
                      <input
                        id="address-tag-input"
                        type="text"
                        value={addressTag}
                        onChange={(e) => setAddressTag(e.target.value)}
                        placeholder="e.g. 782910"
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Amount Input & Balance Chips */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5 text-xs">
                      <label htmlFor="withdraw-amount-input" className="font-medium uppercase tracking-wider text-slate-400">
                        4. Withdrawal Amount
                      </label>
                      <div className="text-slate-300">
                        Available:{' '}
                        <span className="font-mono font-bold text-white">
                          {availableBalance.toFixed(selectedCurrency === 'USDT' ? 2 : 4)} {selectedCurrency}
                        </span>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        id="withdraw-amount-input"
                        type="number"
                        step="any"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder={`Min ${currentNetwork.minWithdrawal}`}
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 pr-20 text-sm font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                      <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">
                        {selectedCurrency}
                      </span>
                    </div>

                    {/* Percentage Chips */}
                    <div className="flex gap-2 mt-2">
                      {[25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => handlePercentageClick(pct)}
                          className="flex-1 rounded-lg border border-white/5 bg-slate-800/40 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors cursor-pointer"
                        >
                          {pct === 100 ? 'MAX' : `${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2FA PIN Simulation Input */}
                  <div>
                    <label htmlFor="two-factor-pin-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                      5. Security Verification PIN
                    </label>
                    <input
                      id="two-factor-pin-input"
                      type="password"
                      maxLength={6}
                      value={twoFactorPin}
                      onChange={(e) => setTwoFactorPin(e.target.value)}
                      placeholder="6-Digit Institutional Auth PIN (e.g. 000000)"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {/* Financial Ledger Summary */}
                  <div className="rounded-xl border border-white/5 bg-slate-950/60 p-3.5 text-xs space-y-1.5 font-mono">
                    <div className="flex justify-between text-slate-400">
                      <span>Gross Withdrawal:</span>
                      <span className="text-white">
                        {parsedCryptoAmount > 0 ? parsedCryptoAmount.toFixed(4) : '0.0000'} {selectedCurrency}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Network Execution Fee:</span>
                      <span className="text-amber-400">
                        {currentNetwork.fee.toFixed(4)} {selectedCurrency}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-300 font-bold pt-1 border-t border-white/5 text-sm">
                      <span>Net Receive Amount:</span>
                      <span className="text-emerald-400">
                        {netCryptoAmount.toFixed(4)} {selectedCurrency}
                      </span>
                    </div>
                  </div>

                  {/* Error Message */}
                  {errorMessage && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300 flex items-center gap-2">
                      <svg className="w-4 h-4 shrink-0 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="flex-1 rounded-xl border border-white/10 bg-slate-800/60 py-3 text-xs font-bold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || parsedCryptoAmount <= 0 || !destinationAddress}
                      className="flex-[2] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
                    >
                      {isSubmitting ? 'Signing & Broadcasting...' : `Confirm Withdrawal`}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {/* ================= METHOD 2: REAL FIAT BANKING SYSTEM ================= */}
          {withdrawMethod === 'bank' && (
            <>
              {bankReceipt ? (
                /* Bank Wire Withdrawal Confirmation Receipt */
                <div className="mt-6 space-y-6">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 mb-3">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-bold text-emerald-400">Bank Wire Dispatched Successfully</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Payment instruction submitted via {bankReceipt.bankingRail}. Estimated settlement:{' '}
                      <strong className="text-white">{bankReceipt.estimatedSettlement}</strong>.
                    </p>
                  </div>

                  <div className="space-y-3 rounded-xl border border-white/5 bg-slate-950/50 p-4 text-xs font-mono">
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Withdrawal ID:</span>
                      <span className="font-semibold text-white">{bankReceipt.withdrawalId}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Gross Debited:</span>
                      <span className="text-slate-200">
                        {bankReceipt.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {bankReceipt.currency}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Banking Rail Fee:</span>
                      <span className="text-amber-400">
                        {bankReceipt.bankingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })} {bankReceipt.currency}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Net Transferred:</span>
                      <span className="font-bold text-emerald-400 text-sm">
                        {bankReceipt.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {bankReceipt.currency}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Beneficiary Legal Name:</span>
                      <span className="text-white font-semibold">{bankReceipt.beneficiaryName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Beneficiary Bank:</span>
                      <span className="text-slate-300">{bankReceipt.beneficiaryBankName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Account / IBAN:</span>
                      <span className="text-slate-300 truncate max-w-[280px]">{bankReceipt.beneficiaryIdentifier}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">End-to-End Ref:</span>
                      <span className="text-cyan-300 font-bold">{bankReceipt.endToEndId}</span>
                    </div>
                    <div className="py-1">
                      <div className="text-slate-400 mb-1">SWIFT / UETR Clearing Tracking ID:</div>
                      <div className="bg-slate-900 p-2 rounded border border-white/5 text-[11px] text-slate-300 break-all select-all">
                        {bankReceipt.uetr}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleResetAndClose}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-bold text-white hover:brightness-110 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    Done & Return to Terminal
                  </button>
                </div>
              ) : (
                /* Bank Wire Withdrawal Form */
                <form onSubmit={handleBankWithdrawSubmit} className="mt-5 space-y-4">
                  {/* Currency Selection */}
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                      1. Select Fiat Currency & Rail
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {FIAT_WITHDRAW_OPTIONS.map((fiat) => (
                        <button
                          key={fiat.code}
                          type="button"
                          onClick={() => {
                            setSelectedFiat(fiat.code);
                            setSelectedRail(fiat.defaultRail);
                            setErrorMessage(null);
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedFiat === fiat.code
                              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200 shadow-md shadow-cyan-500/10'
                              : 'border-white/5 bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <div className="text-base">{fiat.flag}</div>
                          <div className="text-xs font-bold text-white">{fiat.code}</div>
                          <div className="text-[10px] text-slate-400 truncate">{fiat.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rail Sub-selector if multiple rails available */}
                  {currentFiatConfig.rails.length > 1 && (
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                          Transfer Clearing Network
                        </label>
                        <span className="text-[11px] text-slate-400">
                          Fee: <strong className="text-amber-400">{currentRailConfig.fee.toFixed(2)} {selectedFiat}</strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {currentFiatConfig.rails.map((r) => (
                          <button
                            key={r.rail}
                            type="button"
                            onClick={() => {
                              setSelectedRail(r.rail);
                              setErrorMessage(null);
                            }}
                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              selectedRail === r.rail
                                ? 'border-amber-400 bg-amber-500/15 text-amber-200 shadow-md shadow-amber-500/10'
                                : 'border-white/5 bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                          >
                            <div className="text-xs font-bold text-white">{r.label}</div>
                            <div className="text-[10px] text-slate-400">{r.settlement}</div>
                            <div className="text-[10px] text-amber-400 mt-0.5">Fee: {r.fee} {selectedFiat}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Beneficiary Legal Name (FATF Travel Rule Locked) */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="beneficiary-name-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                        2. Beneficiary Legal Name
                      </label>
                      <span className="text-[10px] text-amber-400 font-medium">
                        🛡️ FATF Travel Rule (1st-Party Payouts Only)
                      </span>
                    </div>
                    <input
                      id="beneficiary-name-input"
                      type="text"
                      value={beneficiaryName}
                      onChange={(e) => setBeneficiaryName(e.target.value)}
                      placeholder="Full verified legal name"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {/* Bank Name */}
                  <div>
                    <label htmlFor="beneficiary-bank-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                      3. Beneficiary Bank Name
                    </label>
                    <input
                      id="beneficiary-bank-input"
                      type="text"
                      value={beneficiaryBankName}
                      onChange={(e) => setBeneficiaryBankName(e.target.value)}
                      placeholder="e.g. BNP Paribas, JPMorgan Chase, Barclays"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {/* Conditional Account Fields based on Rail */}
                  {(selectedRail === 'SEPA' || selectedRail === 'SEPA_INSTANT') && (
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label htmlFor="beneficiary-iban-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                          4. IBAN (International Bank Account Number)
                        </label>
                        {beneficiaryIban && (
                          <span className={`text-[11px] font-medium ${ibanValidation.valid ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {ibanValidation.valid ? `✓ Valid ${ibanValidation.countryCode} IBAN` : ibanValidation.message}
                          </span>
                        )}
                      </div>
                      <input
                        id="beneficiary-iban-input"
                        type="text"
                        value={beneficiaryIban}
                        onChange={(e) => {
                          setBeneficiaryIban(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder="e.g. FR76 3000 6000 0112 3456 7890 189"
                        className={`w-full rounded-xl border bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:outline-none ${
                          !ibanValidation.valid ? 'border-rose-500/80 focus:border-rose-400' : 'border-white/10 focus:border-cyan-400'
                        }`}
                      />
                    </div>
                  )}

                  {(selectedRail === 'FEDWIRE' || selectedRail === 'ACH') && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="routing-number-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                          ABA Routing Number (9 Digits)
                        </label>
                        <input
                          id="routing-number-input"
                          type="text"
                          maxLength={9}
                          value={beneficiaryRoutingNumber}
                          onChange={(e) => setBeneficiaryRoutingNumber(e.target.value)}
                          placeholder="e.g. 021000021"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="account-number-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                          Account Number
                        </label>
                        <input
                          id="account-number-input"
                          type="text"
                          value={beneficiaryAccountNumber}
                          onChange={(e) => setBeneficiaryAccountNumber(e.target.value)}
                          placeholder="e.g. 892100481042"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {selectedRail === 'FASTER_PAYMENTS' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="sort-code-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                          UK Sort Code (6 Digits)
                        </label>
                        <input
                          id="sort-code-input"
                          type="text"
                          maxLength={8}
                          value={beneficiarySortCode}
                          onChange={(e) => setBeneficiarySortCode(e.target.value)}
                          placeholder="e.g. 20-00-00"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="fps-account-number-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                          Account Number (8 Digits)
                        </label>
                        <input
                          id="fps-account-number-input"
                          type="text"
                          maxLength={8}
                          value={beneficiaryAccountNumber}
                          onChange={(e) => setBeneficiaryAccountNumber(e.target.value)}
                          placeholder="e.g. 12345678"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {selectedRail === 'SWIFT' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="swift-bic-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                          SWIFT / BIC Code (8-11 Chars)
                        </label>
                        <input
                          id="swift-bic-input"
                          type="text"
                          maxLength={11}
                          value={beneficiaryBicSwift}
                          onChange={(e) => setBeneficiaryBicSwift(e.target.value.toUpperCase())}
                          placeholder="e.g. BNPAFR21XXX"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="swift-account-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                          IBAN or Account Number
                        </label>
                        <input
                          id="swift-account-input"
                          type="text"
                          value={beneficiaryIban || beneficiaryAccountNumber}
                          onChange={(e) => {
                            setBeneficiaryIban(e.target.value);
                            setBeneficiaryAccountNumber(e.target.value);
                          }}
                          placeholder="IBAN or Account #"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Amount Input */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5 text-xs">
                      <label htmlFor="bank-withdraw-amount-input" className="font-medium uppercase tracking-wider text-slate-400">
                        Withdrawal Amount
                      </label>
                      <div className="text-slate-300">
                        Available:{' '}
                        <span className="font-mono font-bold text-white">
                          {availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} {selectedFiat}
                        </span>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        id="bank-withdraw-amount-input"
                        type="number"
                        step="any"
                        value={bankAmount}
                        onChange={(e) => {
                          setBankAmount(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder="Amount to wire"
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 pr-20 text-sm font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                      <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">
                        {selectedFiat}
                      </span>
                    </div>

                    {/* Percentage Chips */}
                    <div className="flex gap-2 mt-2">
                      {[25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => handlePercentageClick(pct)}
                          className="flex-1 rounded-lg border border-white/5 bg-slate-800/40 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors cursor-pointer"
                        >
                          {pct === 100 ? 'MAX' : `${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2FA PIN Input */}
                  <div>
                    <label htmlFor="bank-two-factor-pin-input" className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                      Security Verification PIN
                    </label>
                    <input
                      id="bank-two-factor-pin-input"
                      type="password"
                      maxLength={6}
                      value={bankPin}
                      onChange={(e) => setBankPin(e.target.value)}
                      placeholder="6-Digit Institutional Auth PIN (e.g. 000000)"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {/* Wire Execution Summary */}
                  <div className="rounded-xl border border-white/5 bg-slate-950/60 p-3.5 text-xs space-y-1.5 font-mono">
                    <div className="flex justify-between text-slate-400">
                      <span>Gross Debited:</span>
                      <span className="text-white">
                        {parsedBankAmount > 0 ? parsedBankAmount.toFixed(2) : '0.00'} {selectedFiat}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Rail Execution Fee ({currentRailConfig.label}):</span>
                      <span className="text-amber-400">
                        {currentRailConfig.fee.toFixed(2)} {selectedFiat}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Estimated Settlement:</span>
                      <span className="text-cyan-300">{currentRailConfig.settlement}</span>
                    </div>
                    <div className="flex justify-between text-slate-300 font-bold pt-1 border-t border-white/5 text-sm">
                      <span>Net Received into Bank Account:</span>
                      <span className="text-emerald-400">
                        {netBankAmount.toFixed(2)} {selectedFiat}
                      </span>
                    </div>
                  </div>

                  {/* Error Message */}
                  {errorMessage && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300 flex items-center gap-2">
                      <svg className="w-4 h-4 shrink-0 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="flex-1 rounded-xl border border-white/10 bg-slate-800/60 py-3 text-xs font-bold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={bankSubmitting || parsedBankAmount <= 0}
                      className="flex-[2] rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-bold text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
                    >
                      {bankSubmitting ? 'Submitting Bank Wire...' : `Authorize ${currentRailConfig.label} Transfer`}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default WithdrawModal;
