import React, { useState, useEffect } from 'react';
import { walletService } from '../../../services/walletService';
import { WALLET_UPDATED_EVENT } from '../../../hooks/useWallet';
import { useKyc } from '../../../hooks/useKyc';
import { KycVerificationModal } from '../../../components/kyc/KycVerificationModal';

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

export const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, defaultCurrency = 'USDT' }) => {
  const [currency, setCurrency] = useState<string>(defaultCurrency);
  const { isVerified, isTier2OrAbove, isKycModalOpen, openKycModal, closeKycModal } = useKyc();
  const [networkId, setNetworkId] = useState<string>('TRC20');
  const [copiedAddr, setCopiedAddr] = useState<boolean>(false);
  const [copiedTag, setCopiedTag] = useState<boolean>(false);

  // Simulation / Instant Credit state
  const [depositAmount, setDepositAmount] = useState<string>('5000');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [txReceipt, setTxReceipt] = useState<{
    txHash: string;
    amount: string;
    currency: string;
    network: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Update default selection when modal opens
  useEffect(() => {
    if (defaultCurrency && SUPPORTED_ASSETS[defaultCurrency]) {
      setCurrency(defaultCurrency);
      setNetworkId(SUPPORTED_ASSETS[defaultCurrency].networks[0].id);
      setDepositAmount(defaultCurrency === 'USDT' ? '5000' : '1');
    }
  }, [defaultCurrency, isOpen]);

  // Synchronize network when changing coin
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

  if (!isOpen) return null;

  const currentAsset = SUPPORTED_ASSETS[currency] || SUPPORTED_ASSETS['USDT'];
  const currentNetwork =
    currentAsset.networks.find((n) => n.id === networkId) || currentAsset.networks[0];

  // Deterministic realistic address generation
  const getGeneratedAddress = (): string => {
    switch (currentNetwork.id) {
      case 'TRC20':
        return 'TRx8eK4qA2n7mB1Z9vX6wL5pC3dE8fY9uJ';
      case 'BITCOIN':
        return 'bc1q9x4p96p5u4m7z0a3k8e6w2r8y1v5d3s7c9f8j0';
      case 'SOLANA':
        return '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R';
      default:
        // EVM
        return '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
    }
  };

  const depositAddress = getGeneratedAddress();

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

  const handleExecuteDeposit = async () => {
    setErrorMessage(null);
    const parsedAmount = parseFloat(depositAmount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter a valid deposit amount greater than zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Credit balance in double-entry ledger via walletService
      await walletService.deposit(currency, parsedAmount);

      // 2. Generate simulated cryptographically verifiable txHash
      const simulatedHash = `0x${Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) =>
        b.toString(16).padStart(2, '0')
      ).join('')}`;

      setTxReceipt({
        txHash: simulatedHash,
        amount: parsedAmount.toLocaleString(),
        currency,
        network: currentNetwork.name,
      });

      // Dispatch global wallet update event
      window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Deposit execution failed');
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
      <div className="bg-bg-panel border border-border/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-border/60 bg-bg-base/70 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-brand-yellow/15 text-brand-yellow text-sm font-bold">
              ⚡
            </span>
            <div>
              <h2 className="font-bold text-text-primary text-sm sm:text-base">
                Deposit Crypto & Funds
              </h2>
              <p className="text-[11px] text-text-secondary">
                Select your asset and preferred blockchain network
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
              className="px-2 py-0.5 rounded bg-brand-yellow text-bg-panel font-bold text-[11px] hover:bg-yellow-400 transition-colors cursor-pointer"
            >
              {isVerified ? 'Upgrade Tier 2' : 'Verify Identity'}
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Step 1: Asset Selector */}
          <div>
            <label className="text-text-secondary font-medium block mb-1.5">1. Select Asset</label>
            <div className="grid grid-cols-5 gap-1.5">
              {Object.keys(SUPPORTED_ASSETS).map((coin) => (
                <button
                  key={coin}
                  type="button"
                  onClick={() => handleCurrencyChange(coin)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center space-y-1 cursor-pointer ${
                    currency === coin
                      ? 'bg-brand-yellow/15 border-brand-yellow text-brand-yellow shadow-sm'
                      : 'bg-bg-base border-border text-text-secondary hover:text-text-primary hover:border-border/80'
                  }`}
                >
                  <span className="text-sm font-mono">
                    {coin === 'USDT' ? '₮' : coin === 'BTC' ? '₿' : coin === 'ETH' ? 'Ξ' : coin === 'SOL' ? '◎' : 'BNB'}
                  </span>
                  <span>{coin}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Blockchain Network Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-text-secondary font-medium">2. Deposit Network</label>
              <span className="text-[10px] text-brand-yellow font-medium">
                {currentNetwork.confirmations}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-1.5">
              {currentAsset.networks.map((net) => (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => {
                    setNetworkId(net.id);
                    setTxReceipt(null);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    networkId === net.id
                      ? 'bg-brand-yellow/10 border-brand-yellow text-text-primary ring-1 ring-brand-yellow/30'
                      : 'bg-bg-base border-border/80 text-text-secondary hover:text-text-primary hover:border-border'
                  }`}
                >
                  <div className="font-bold text-xs flex items-center justify-between">
                    <span>{net.name}</span>
                    {net.id === 'TRC20' && (
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-semibold">
                        Fastest
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-text-secondary/80 mt-0.5 font-mono">
                    Min: {net.minDeposit}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Deposit Address & QR Visualizer */}
          <div className="bg-bg-base border border-border/80 rounded-xl p-3.5 space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-0.5 flex-1 pr-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">
                  {currentNetwork.name} Deposit Address
                </span>
                <p className="font-mono text-xs sm:text-[13px] text-text-primary break-all select-all font-semibold">
                  {depositAddress}
                </p>
              </div>

              {/* QR Code SVG Visualizer */}
              <div className="w-16 h-16 bg-white rounded-lg p-1.5 flex items-center justify-center shrink-0 border border-border">
                <svg viewBox="0 0 100 100" className="w-full h-full text-black" fill="currentColor">
                  {/* Stylized QR Code Pattern */}
                  <rect x="0" y="0" width="30" height="30" />
                  <rect x="5" y="5" width="20" height="20" fill="white" />
                  <rect x="9" y="9" width="12" height="12" />
                  <rect x="70" y="0" width="30" height="30" />
                  <rect x="75" y="5" width="20" height="20" fill="white" />
                  <rect x="79" y="9" width="12" height="12" />
                  <rect x="0" y="70" width="30" height="30" />
                  <rect x="5" y="75" width="20" height="20" fill="white" />
                  <rect x="9" y="79" width="12" height="12" />
                  <rect x="36" y="10" width="8" height="8" />
                  <rect x="50" y="10" width="10" height="8" />
                  <rect x="40" y="24" width="20" height="10" />
                  <rect x="10" y="36" width="12" height="12" />
                  <rect x="28" y="40" width="8" height="8" />
                  <rect x="42" y="42" width="16" height="16" />
                  <rect x="66" y="36" width="24" height="8" />
                  <rect x="74" y="50" width="16" height="16" />
                  <rect x="10" y="54" width="8" height="8" />
                  <rect x="24" y="58" width="10" height="10" />
                  <rect x="40" y="68" width="20" height="8" />
                  <rect x="68" y="72" width="10" height="20" />
                  <rect x="84" y="78" width="8" height="14" />
                </svg>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-1 border-t border-border/40">
              <button
                type="button"
                onClick={handleCopyAddress}
                className="flex-1 py-1.5 px-3 rounded-lg bg-bg-panel hover:bg-bg-hover border border-border text-text-primary font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer text-xs"
              >
                <span>{copiedAddr ? '✓ Copied' : '📋 Copy Address'}</span>
              </button>
            </div>

            {/* Optional Memo / Address Tag */}
            {currentNetwork.hasTag && currentNetwork.tagValue && (
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 block">
                    Address Tag / Memo (Required)
                  </span>
                  <span className="font-mono text-sm font-bold text-text-primary">
                    {currentNetwork.tagValue}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyTag}
                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded font-semibold text-[11px] cursor-pointer"
                >
                  {copiedTag ? '✓' : 'Copy Tag'}
                </button>
              </div>
            )}
          </div>

          {/* Step 4: Live Instant On-Chain Deposit & Credit Simulator */}
          <div className="bg-bg-base/60 border border-border/60 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-text-primary text-xs flex items-center space-x-1.5">
                <span>⚡</span>
                <span>Instant Wallet Credit (Live Faucet & Settlement)</span>
              </span>
              <span className="text-[10px] text-trade-green font-semibold">100% Reserve Backed</span>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-text-secondary mb-1">
                <span>Amount to Credit</span>
                <span>Minimum: {currentNetwork.minDeposit}</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-bg-panel border border-border rounded-lg pl-3 pr-14 py-2 outline-none text-text-primary font-mono text-sm focus:border-brand-yellow/60 transition-colors"
                />
                <span className="absolute right-3 top-2.5 text-xs text-text-secondary font-bold font-mono">
                  {currency}
                </span>
              </div>
            </div>

            {/* Quick Increment Chips */}
            <div className="flex space-x-1.5">
              {currency === 'USDT' ? (
                <>
                  {['500', '1000', '5000', '10000', '25000'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setDepositAmount(chip)}
                      className="flex-1 py-1 bg-bg-panel border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
                    >
                      +${parseInt(chip).toLocaleString()}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {['0.1', '0.5', '1.0', '2.0', '5.0'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setDepositAmount(chip)}
                      className="flex-1 py-1 bg-bg-panel border border-border/60 hover:border-brand-yellow/50 rounded text-[11px] text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
                    >
                      +{chip}
                    </button>
                  ))}
                </>
              )}
            </div>

            {errorMessage && (
              <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-400 text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            {txReceipt && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1.5 animate-in fade-in">
                <div className="flex items-center justify-between text-emerald-400 font-bold text-xs">
                  <span>✓ Deposit Credited Successfully</span>
                  <span className="text-[10px] bg-emerald-500/20 px-1.5 py-0.5 rounded font-mono">
                    12/12 Blocks
                  </span>
                </div>
                <p className="text-[11px] text-text-secondary">
                  Added <strong className="text-text-primary font-mono">{txReceipt.amount} {txReceipt.currency}</strong> via {txReceipt.network} into your Spot Wallet.
                </p>
                <p className="text-[10px] text-text-secondary/70 font-mono break-all">
                  TxHash: {txReceipt.txHash}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-border/60 bg-bg-base/70 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-bg-base hover:bg-bg-hover border border-border text-text-secondary hover:text-text-primary rounded-xl font-semibold cursor-pointer text-xs transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleExecuteDeposit}
            disabled={isSubmitting}
            className="px-5 py-2 bg-brand-yellow hover:bg-yellow-400 text-bg-panel font-bold rounded-xl transition-all cursor-pointer text-xs disabled:opacity-50 shadow-md flex items-center space-x-1.5"
          >
            <span>{isSubmitting ? 'Processing On-Chain...' : 'Confirm Deposit Credit'}</span>
            <span>⚡</span>
          </button>
        </div>
      </div>
    </div>
    </>
  );
};

export default DepositModal;
