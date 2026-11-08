import React, { useState, useEffect } from 'react';
import { walletService } from '../../../services/walletService';
import type { WithdrawFundsResponse } from '../../../services/walletService';
import { WALLET_UPDATED_EVENT } from '../../../hooks/useWallet';
import { useKyc } from '../../../hooks/useKyc';
import { KycVerificationModal } from '../../../components/kyc/KycVerificationModal';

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

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  defaultCurrency = 'USDT',
}) => {
  const { dailyLimit, remainingDailyLimit, isVerified, isTier2OrAbove, isKycModalOpen, openKycModal, closeKycModal } = useKyc();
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

  // Sync available balance on currency change or modal open
  useEffect(() => {
    if (!isOpen) return;

    const fetchBalance = async () => {
      try {
        const balances = await walletService.getBalances();
        setAvailableBalance(balances[selectedCurrency]?.available || 0);
      } catch {
        setAvailableBalance(0);
      }
    };

    fetchBalance();
  }, [isOpen, selectedCurrency]);

  // Adjust default network when changing asset
  useEffect(() => {
    const asset = SUPPORTED_ASSETS[selectedCurrency];
    if (asset && asset.networks.length > 0) {
      setSelectedNetworkId(asset.networks[0].id);
    }
  }, [selectedCurrency]);

  if (!isOpen) return null;

  const currentAsset = SUPPORTED_ASSETS[selectedCurrency];
  const currentNetwork =
    currentAsset.networks.find((n) => n.id === selectedNetworkId) || currentAsset.networks[0];

  const parsedAmount = parseFloat(amount) || 0;
  const netAmount = Math.max(0, parsedAmount - currentNetwork.fee);

  const validateAddress = (addr: string, networkId: string): boolean => {
    if (!addr || !addr.trim()) return false;
    const clean = addr.trim();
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

  const handlePercentageClick = (pct: number) => {
    setErrorMessage(null);
    if (availableBalance <= 0) {
      setAmount('0');
      return;
    }
    const calculated = (availableBalance * pct) / 100;
    setAmount(selectedCurrency === 'USDT' ? calculated.toFixed(2) : calculated.toFixed(4));
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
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

    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter a valid withdrawal amount.');
      return;
    }

    if (parsedAmount < currentNetwork.minWithdrawal) {
      setErrorMessage(
        `Minimum withdrawal amount is ${currentNetwork.minWithdrawal} ${selectedCurrency}.`
      );
      return;
    }

    if (parsedAmount <= currentNetwork.fee) {
      setErrorMessage(
        `Amount must exceed network fee of ${currentNetwork.fee} ${selectedCurrency}.`
      );
      return;
    }

    if (dailyLimit > 0 && remainingDailyLimit > 0 && parsedAmount > remainingDailyLimit) {
      setErrorMessage(
        `Withdrawal amount exceeds your remaining 24-hour limit of $${remainingDailyLimit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Please upgrade your KYC tier to increase your allowance.`
      );
      return;
    }

    if (parsedAmount > availableBalance) {
      setErrorMessage(
        `Insufficient funds. Available: ${availableBalance} ${selectedCurrency}, Requested: ${parsedAmount} ${selectedCurrency}.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await walletService.withdraw(
        selectedCurrency,
        parsedAmount,
        destinationAddress.trim(),
        currentNetwork.id,
        addressTag ? addressTag.trim() : undefined
      );

      setReceipt(res);
      setAvailableBalance(res.remainingBalance);

      // Dispatch global balance update event
      const updatedBalances = await walletService.getBalances();
      window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT, { detail: updatedBalances }));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Withdrawal failed. Please try again.');
    } finally {
      setIsSubmitting(false);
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
    setAmount('');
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl text-slate-100 max-h-[90vh] overflow-y-auto">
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
                Institutional On-Chain Withdrawal
              </h2>
              <p className="text-xs text-slate-400">Secure multi-network digital asset liquidation</p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Institutional KYC Tier Guard Banner */}
        <div className={`mt-4 px-4 py-2.5 rounded-xl border text-xs flex items-center justify-between ${
          isTier2OrAbove
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            : isVerified
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
        }`}>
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
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 underline"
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
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-bold text-white hover:brightness-110 transition-all shadow-lg shadow-emerald-500/20"
            >
              Done & Return to Terminal
            </button>
          </div>
        ) : (
          /* Withdrawal Form */
          <form onSubmit={handleWithdrawSubmit} className="mt-5 space-y-5">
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
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all ${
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
                    className={`p-2.5 rounded-xl border text-left transition-all ${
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
                    className="flex-1 rounded-lg border border-white/5 bg-slate-800/40 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors"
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
                  {parsedAmount > 0 ? parsedAmount.toFixed(4) : '0.0000'} {selectedCurrency}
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
                  {netAmount.toFixed(4)} {selectedCurrency}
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
                className="flex-1 rounded-xl border border-white/10 bg-slate-800/60 py-3 text-xs font-bold text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || parsedAmount <= 0 || !destinationAddress}
                className="flex-[2] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/20"
              >
                {isSubmitting ? 'Signing & Broadcasting...' : `Confirm Withdrawal`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
    </>
  );
};

export default WithdrawModal;
