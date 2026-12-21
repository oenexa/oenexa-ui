import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import QuickSearchModal from '../components/common/QuickSearchModal';
import { QuantumVaultBanner } from '../components/wallet/QuantumVaultBanner';
import { DepositModal } from '../features/trading/components/DepositModal';
import { WithdrawModal } from '../features/trading/components/WithdrawModal';
import { paperTradingService } from '../services/paperTradingService';
import { useRealMarketData } from '../hooks/useRealMarketData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { PortfolioBalance } from '../services/marketTypes';

export const PortfolioPage: React.FC = () => {
  useDocumentTitle('Portfolio & Balances · OENEXA');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('ONXC');

  const { coins, currency, setCurrency } = useRealMarketData();
  const [balances, setBalances] = useState<PortfolioBalance[]>([]);
  const [depositMsg, setDepositMsg] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setBalances(paperTradingService.getBalances());
    update();
    const unsub = paperTradingService.subscribe(update);
    return () => unsub();
  }, []);

  // Compute live portfolio valuation using real market prices
  const priceMap = new Map<string, number>();
  priceMap.set('USDT', 1.0);
  priceMap.set('USD', 1.0);
  priceMap.set('EUR', 1.08);
  priceMap.set('ONXC', 12.50);
  coins.forEach((c) => priceMap.set(c.symbol.toUpperCase(), c.current_price));

  const totalUsd = balances.reduce((sum, b) => {
    const rate = priceMap.get(b.symbol.toUpperCase()) || 1.0;
    return sum + (b.free + b.locked) * rate;
  }, 0);

  const totalEur = totalUsd * 0.92;

  const changeMap = new Map<string, number>();
  coins.forEach((c) => changeMap.set(c.symbol.toUpperCase(), c.price_change_percentage_24h || 0));
  const weighted24hUsd = balances.reduce((sum, b) => {
    const rate = priceMap.get(b.symbol.toUpperCase()) || 1.0;
    const pct = changeMap.get(b.symbol.toUpperCase()) || 0;
    return sum + (b.free + b.locked) * rate * (pct / 100);
  }, 0);
  const weighted24hPct = totalUsd > 0 ? (weighted24hUsd / totalUsd) * 100 : 0;

  const handleQuickDeposit = () => {
    const currentUsdt = paperTradingService.getAvailableBalance('USDT');
    const balObj: any = {};
    balances.forEach((b) => {
      balObj[b.symbol] = { free: b.free, locked: b.locked };
    });
    balObj['USDT'] = { free: currentUsdt + 10000, locked: balObj['USDT']?.locked || 0 };
    localStorage.setItem('oenexa_portfolio_balances', JSON.stringify(balObj));
    setBalances(paperTradingService.getBalances());
    setDepositMsg('+10,000 USDT credited to paper wallet!');
    setTimeout(() => setDepositMsg(null), 3000);
  };

  const openDeposit = (curr = 'ONXC') => {
    setSelectedCurrency(curr);
    setIsDepositOpen(true);
  };

  const openWithdraw = (curr = 'ONXC') => {
    setSelectedCurrency(curr);
    setIsWithdrawOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      {/* Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        coins={coins}
      />

      {/* Real ONXC + Multi-asset Deposit & Withdraw Modals */}
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        defaultCurrency={selectedCurrency}
      />
      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        defaultCurrency={selectedCurrency}
      />

      {/* Global Minimal Header */}
      <GlobalHeader
        onOpenSearch={() => setIsSearchOpen(true)}
        currency={currency}
        onCurrencyChange={setCurrency}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        {/* Top Header & Valuation Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 sm:pb-6 border-b border-[#1F242D]">
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">Institutional Portfolio</h1>
            <p className="text-xs sm:text-sm text-[#848E9C] mt-1">
              Real-time portfolio valuation calculated against live spot feeds &amp; ONXC L1 telemetry.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Link
              to="/wallet"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#0ECB81] text-black font-extrabold text-xs hover:brightness-110 transition-all shadow-md text-center"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Quantum Wallet</span>
            </Link>
            <Link
              to="/buy"
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#0ECB81] text-black font-extrabold text-xs hover:bg-emerald-400 transition-colors shadow-md text-center"
            >
              Buy ONXC
            </Link>
            <button
              type="button"
              onClick={handleQuickDeposit}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#141820] border border-[#00F0FF]/45 text-[#00F0FF] font-extrabold text-xs hover:bg-[#00F0FF]/10 transition-colors text-center cursor-pointer"
            >
              + Quick Deposit USDT
            </button>
            <button
              type="button"
              onClick={() => openDeposit('ONXC')}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#141820] border border-[#1F242D] text-white font-bold text-xs hover:border-[#00F0FF]/40 transition-colors text-center cursor-pointer"
            >
              Deposit ONXC
            </button>
            <button
              type="button"
              onClick={() => openWithdraw('ONXC')}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#141820] border border-[#1F242D] text-white font-bold text-xs hover:border-[#00F0FF]/40 transition-colors text-center cursor-pointer"
            >
              Withdraw
            </button>
          </div>
        </div>

        <QuantumVaultBanner />

        {depositMsg && (
          <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-[#0ECB81] text-xs font-mono">
            {depositMsg}
          </div>
        )}

        {/* Valuation Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <div className="p-4 sm:p-6 rounded-2xl bg-[#0D1015] border border-[#1F242D]">
            <div className="text-[11px] sm:text-xs text-[#848E9C] font-semibold uppercase">Total Portfolio Value</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white mt-2 tabular-nums">
              ${totalUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-[#848E9C] font-mono mt-1">
              ≈ €{totalEur.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EUR
            </div>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-[#0D1015] border border-[#1F242D]">
            <div className="text-[11px] sm:text-xs text-[#848E9C] font-semibold uppercase">24h Estimated P&amp;L</div>
            <div
              className={`text-2xl sm:text-3xl font-bold font-mono mt-2 tabular-nums ${
                weighted24hUsd >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
              }`}
            >
              {weighted24hUsd >= 0 ? '+' : '-'}$
              {Math.abs(weighted24hUsd).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              ({weighted24hPct >= 0 ? '+' : ''}
              {weighted24hPct.toFixed(2)}%)
            </div>
            <div className="text-xs text-[#848E9C] mt-1">
              Computed Live from Spot Feeds
            </div>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-[#0D1015] border border-[#1F242D] sm:col-span-2 md:col-span-1">
            <div className="text-[11px] sm:text-xs text-[#848E9C] font-semibold uppercase">Account Status</div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-2 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0ECB81]" />
              Standard Institutional
            </div>
            <div className="text-xs text-[#848E9C] mt-1">
              Post-Quantum Security Protected
            </div>
          </div>
        </div>

        {/* Asset Balances Container */}
        <div className="bg-[#0D1015] border border-[#1F242D] rounded-2xl overflow-hidden shadow-xl">
          <div className="p-3.5 sm:p-4 border-b border-[#1F242D] flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">Asset Holdings &amp; Balances</h2>
            <span className="text-[11px] sm:text-xs text-[#848E9C] font-mono">{balances.length} Assets Active</span>
          </div>

          {/* Mobile Balance Cards (< 768px) */}
          <div className="md:hidden divide-y divide-[#1F242D]/40">
            {balances.map((b) => {
              const rate = priceMap.get(b.symbol.toUpperCase()) || 1.0;
              const totalAmount = b.free + b.locked;
              const value = totalAmount * rate;
              const isONXC = b.symbol.toUpperCase() === 'ONXC';

              return (
                <div key={b.symbol} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white text-sm">{b.symbol}</span>
                      {isONXC && (
                        <span className="text-[8px] px-1.5 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-bold">
                          Native L1
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-right">
                      <span className="font-bold text-white text-xs tabular-nums">
                        ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 text-[11px] font-mono text-[#848E9C] pt-0.5">
                    <div>
                      <span>Avail: </span>
                      <span className="text-slate-200 tabular-nums">
                        {b.free.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                      </span>
                    </div>
                    <div className="text-right">
                      <span>Price: </span>
                      <span className="text-slate-200 tabular-nums">
                        ${rate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openDeposit(b.symbol)}
                      className="flex-1 py-1 rounded bg-[#141820] border border-[#1F242D] text-[10px] font-bold text-white hover:text-[#00F0FF]"
                    >
                      Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => openWithdraw(b.symbol)}
                      className="flex-1 py-1 rounded bg-[#141820] border border-[#1F242D] text-[10px] font-bold text-white hover:text-[#00F0FF]"
                    >
                      Withdraw
                    </button>
                    <Link
                      to={`/trade/${b.symbol}_USDT`}
                      className="flex-1 py-1 rounded bg-[#00F0FF]/15 text-[10px] font-bold text-[#00F0FF] text-center"
                    >
                      Trade
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#1F242D] text-[11px] font-bold text-[#848E9C] uppercase tracking-wider bg-[#090B0E]">
                  <th className="py-3 px-4">Asset</th>
                  <th className="py-3 px-4 text-right">Available Balance</th>
                  <th className="py-3 px-4 text-right">In Orders</th>
                  <th className="py-3 px-4 text-right">Total Balance</th>
                  <th className="py-3 px-4 text-right">Live Price</th>
                  <th className="py-3 px-4 text-right">Total Value (USD)</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F242D]/40 font-mono">
                {balances.map((b) => {
                  const rate = priceMap.get(b.symbol.toUpperCase()) || 1.0;
                  const totalAmount = b.free + b.locked;
                  const value = totalAmount * rate;
                  const isONXC = b.symbol.toUpperCase() === 'ONXC';

                  return (
                    <tr key={b.symbol} className="hover:bg-[#141820]/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-white flex items-center space-x-1.5">
                        <span>{b.symbol}</span>
                        {isONXC && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-bold font-mono">
                            Native L1
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-white tabular-nums">
                        {b.free.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                      </td>
                      <td className="py-3 px-4 text-right text-[#848E9C] tabular-nums">
                        {b.locked > 0 ? b.locked.toLocaleString(undefined, { maximumFractionDigits: 4 }) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-white tabular-nums">
                        {totalAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-300 tabular-nums">
                        ${rate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#0ECB81] tabular-nums">
                        ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            type="button"
                            onClick={() => openDeposit(b.symbol)}
                            className="px-2 py-0.5 rounded bg-[#141820] border border-[#1F242D] text-[11px] text-[#848E9C] hover:text-white"
                          >
                            Deposit
                          </button>
                          <Link
                            to={`/trade/${b.symbol}_USDT`}
                            className="text-xs text-[#00F0FF] hover:underline font-semibold"
                          >
                            Trade →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <EnterpriseFooter />

      {/* Fixed Mobile Bottom Nav */}
      <BottomNav />
    </div>
  );
};

export default PortfolioPage;
