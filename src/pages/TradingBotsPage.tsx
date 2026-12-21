import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Bot,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Square,
  Trash2,
  Zap,
} from 'lucide-react';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import EnterpriseFooter from '../components/common/EnterpriseFooter';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  tradingBotService,
  type BotEngineStatus,
  type BotMode,
  type GridBotSnapshot,
} from '../services/tradingBotService';

const PAIR_PRESETS: Record<
  string,
  { lower: string; upper: string; grids: string; invest: string; sl: string; tp: string }
> = {
  'BTC-USDT': { lower: '62000', upper: '74000', grids: '12', invest: '1000', sl: '59000', tp: '76000' },
  'ETH-USDT': { lower: '3000', upper: '4000', grids: '10', invest: '500', sl: '2800', tp: '4200' },
  'SOL-USDT': { lower: '140', upper: '220', grids: '8', invest: '400', sl: '125', tp: '240' },
  'BNB-USDT': { lower: '520', upper: '660', grids: '8', invest: '400', sl: '490', tp: '690' },
  'XRP-USDT': { lower: '0.45', upper: '0.65', grids: '10', invest: '200', sl: '0.40', tp: '0.70' },
};

export const TradingBotsPage: React.FC = () => {
  useDocumentTitle('Bitget Spot Grid Trading Bots • OENEXA');

  const [status, setStatus] = useState<BotEngineStatus | null>(null);
  const [bots, setBots] = useState<GridBotSnapshot[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Bot builder form state (Paper/Demo by default)
  const [name, setName] = useState('BTC Spot Grid');
  const [symbol, setSymbol] = useState('BTC-USDT');
  const [mode, setMode] = useState<BotMode>('PAPER');
  const [lowerPrice, setLowerPrice] = useState('62000');
  const [upperPrice, setUpperPrice] = useState('74000');
  const [gridCount, setGridCount] = useState('12');
  const [investment, setInvestment] = useState('1000');
  const [stopLoss, setStopLoss] = useState('59000');
  const [takeProfit, setTakeProfit] = useState('76000');
  const [maxDailyLoss, setMaxDailyLoss] = useState('100');
  const [simPrice, setSimPrice] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [st, list] = await Promise.all([
        tradingBotService.getStatus(),
        tradingBotService.listBots().catch(() => []),
      ]);
      setStatus(st);
      setBots(list);
      if (list.length > 0 && !selectedBotId) {
        setSelectedBotId(list[0].id);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach OENEXA Bitget Trading Bot Engine (/api/v1/bots/status).'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedBotId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handlePairChange = (nextPair: string) => {
    setSymbol(nextPair);
    const preset = PAIR_PRESETS[nextPair];
    if (preset) {
      setName(`${nextPair.split('-')[0]} Spot Grid`);
      setLowerPrice(preset.lower);
      setUpperPrice(preset.upper);
      setGridCount(preset.grids);
      setInvestment(preset.invest);
      setStopLoss(preset.sl);
      setTakeProfit(preset.tp);
    }
  };

  const gridPreview = useMemo(() => {
    const low = Number(lowerPrice);
    const high = Number(upperPrice);
    const count = Number(gridCount);
    const inv = Number(investment);
    if (!Number.isFinite(low) || !Number.isFinite(high) || high <= low || count < 2 || inv <= 0) {
      return null;
    }
    const step = (high - low) / (count - 1);
    const pctPerGrid = (step / ((low + high) / 2)) * 100;
    const perGridUsdt = inv / count;
    return {
      step: step.toFixed(4),
      pctPerGrid: pctPerGrid.toFixed(2),
      perGridUsdt: perGridUsdt.toFixed(2),
    };
  }, [lowerPrice, upperPrice, gridCount, investment]);

  const selectedBot = useMemo(
    () => bots.find((b) => b.id === selectedBotId) ?? bots[0] ?? null,
    [bots, selectedBotId]
  );

  const handleCreateBot = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const created = await tradingBotService.createBot({
        name: name.trim() || undefined,
        symbol,
        lowerPrice: Number(lowerPrice),
        upperPrice: Number(upperPrice),
        gridCount: Number(gridCount),
        totalInvestmentUsdt: Number(investment),
        stopLossPrice: stopLoss.trim() ? Number(stopLoss) : null,
        takeProfitPrice: takeProfit.trim() ? Number(takeProfit) : null,
        maxDailyLossUsdt: maxDailyLoss.trim() ? Number(maxDailyLoss) : null,
        mode,
      });
      setBots((prev) => [created, ...prev]);
      setSelectedBotId(created.id);
      setNotice(`Created ${created.name} (${created.mode}) with ${created.gridCount} Spot Grid levels.`);
      void loadAll();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Failed to create trading bot.');
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const runBotAction = async (action: () => Promise<GridBotSnapshot>, label: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await action();
      setBots((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setNotice(`${label}: ${updated.name} is now ${updated.status}.`);
      void loadAll();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : `${label} failed.`);
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleKillSwitch = async () => {
    const nextActive = !(status?.killSwitchActive ?? false);
    setBusy(true);
    setError(null);
    try {
      const updatedStatus = await tradingBotService.setKillSwitch(nextActive);
      setStatus(updatedStatus);
      setNotice(
        nextActive
          ? 'EMERGENCY KILL SWITCH ACTIVATED — all Bitget trading bots halted.'
          : 'Kill Switch disarmed — bots can be started again.'
      );
      void loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to toggle Kill Switch.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#05060B] text-slate-100">
      <GlobalHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header & Kill Switch */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
              <Bot className="w-4 h-4" />
              <span>Bitget Spot v2 • Automated Grid Engine</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              OENEXA Trading Bots Console
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Spot Grid trading on Bitget with Demo/Paper safety by default, Stop-Loss / Take-Profit guards, and instant Kill Switch.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleToggleKillSwitch()}
              disabled={busy}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition ${
                status?.killSwitchActive
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-rose-600 text-white hover:bg-rose-500'
              }`}
            >
              <AlertOctagon className="w-4 h-4" />
              <span>{status?.killSwitchActive ? 'Disarm Kill Switch' : 'Emergency Kill Switch'}</span>
            </button>
          </div>
        </div>

        {/* Readiness Strip */}
        <section
          aria-label="Bitget Trading Engine Status"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bitget API Key (.env)</span>
            </div>
            <div className="mt-2 text-lg font-mono font-bold text-white">
              {status?.apiKeyConfigured ? 'CONFIGURED' : 'PAPER / DEMO ONLY'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              HMAC-SHA256 v2 signing • Withdrawals disabled
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">Live Execution Gate</div>
            <div className="mt-2 text-lg font-mono font-bold text-amber-300">
              {status?.liveTradingEnabled ? 'ARMED (LIVE)' : 'FAIL-CLOSED (PAPER)'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Requires BITGET_LIVE_TRADING_ENABLED=true
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Active Bots</span>
            </div>
            <div className="mt-2 text-lg font-mono font-bold text-white">
              {status?.runningBots ?? 0} / {status?.totalBots ?? 0} Running
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Kill Switch: {status?.killSwitchActive ? 'ACTIVE' : 'STANDBY'}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">Total Realized PnL</div>
            <div className="mt-2 text-lg font-mono font-bold text-emerald-400">
              {Number(status?.totalRealizedPnlUsdt ?? 0) >= 0 ? '+' : ''}
              {Number(status?.totalRealizedPnlUsdt ?? 0).toFixed(4)} USDT
            </div>
            <div className="text-xs text-slate-400 mt-1">Spot Grid completed cycles</div>
          </div>
        </section>

        {error && (
          <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Spot Grid Bot Builder */}
          <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" />
                <span>Create Spot Grid Bot</span>
              </h2>
              <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Bitget Spot
              </span>
            </div>

            <form onSubmit={(ev) => void handleCreateBot(ev)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bot-pair" className="block text-xs text-slate-400 mb-1">
                    Trading Pair
                  </label>
                  <select
                    id="bot-pair"
                    value={symbol}
                    onChange={(e) => handlePairChange(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white font-mono"
                  >
                    {Object.keys(PAIR_PRESETS).map((pair) => (
                      <option key={pair} value={pair}>
                        {pair}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="bot-mode" className="block text-xs text-slate-400 mb-1">
                    Execution Mode
                  </label>
                  <select
                    id="bot-mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as BotMode)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white font-mono"
                  >
                    <option value="PAPER">PAPER / DEMO (Safe)</option>
                    <option value="LIVE">LIVE (Real Bitget Funds)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="bot-name" className="block text-xs text-slate-400 mb-1">
                  Bot Label
                </label>
                <input
                  id="bot-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bot-lower" className="block text-xs text-slate-400 mb-1">
                    Lower Price (USDT)
                  </label>
                  <input
                    id="bot-lower"
                    type="number"
                    step="any"
                    value={lowerPrice}
                    onChange={(e) => setLowerPrice(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="bot-upper" className="block text-xs text-slate-400 mb-1">
                    Upper Price (USDT)
                  </label>
                  <input
                    id="bot-upper"
                    type="number"
                    step="any"
                    value={upperPrice}
                    onChange={(e) => setUpperPrice(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bot-grids" className="block text-xs text-slate-400 mb-1">
                    Grid Count (2–100)
                  </label>
                  <input
                    id="bot-grids"
                    type="number"
                    min={2}
                    max={100}
                    value={gridCount}
                    onChange={(e) => setGridCount(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="bot-invest" className="block text-xs text-slate-400 mb-1">
                    Total Investment (USDT)
                  </label>
                  <input
                    id="bot-invest"
                    type="number"
                    min={10}
                    step="any"
                    value={investment}
                    onChange={(e) => setInvestment(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white font-mono"
                  />
                </div>
              </div>

              {gridPreview && (
                <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3 grid grid-cols-3 gap-2 text-xs font-mono">
                  <div>
                    <div className="text-slate-400">Grid Step</div>
                    <div className="text-white font-semibold">${gridPreview.step}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Profit / Grid</div>
                    <div className="text-emerald-400 font-semibold">~{gridPreview.pctPerGrid}%</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Size / Grid</div>
                    <div className="text-white font-semibold">${gridPreview.perGridUsdt}</div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="bot-sl" className="block text-xs text-slate-400 mb-1">
                    Stop-Loss
                  </label>
                  <input
                    id="bot-sl"
                    type="number"
                    step="any"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-2.5 py-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="bot-tp" className="block text-xs text-slate-400 mb-1">
                    Take-Profit
                  </label>
                  <input
                    id="bot-tp"
                    type="number"
                    step="any"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-2.5 py-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="bot-max-loss" className="block text-xs text-slate-400 mb-1">
                    Max Loss ($)
                  </label>
                  <input
                    id="bot-max-loss"
                    type="number"
                    step="any"
                    value={maxDailyLoss}
                    onChange={(e) => setMaxDailyLoss(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-2.5 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-sm transition disabled:opacity-50"
              >
                {busy ? 'Creating Spot Grid Bot...' : `Create ${mode} Spot Grid Bot`}
              </button>
            </form>
          </section>

          {/* Right: Active Bots Fleet & Grid Inspector */}
          <section className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h2 className="text-lg font-semibold text-white mb-3">
                Trading Bots Fleet ({bots.length})
              </h2>

              {bots.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">
                  No Spot Grid bots created yet. Configure a price range on the left and start in Paper/Demo mode.
                </p>
              ) : (
                <div className="space-y-3">
                  {bots.map((bot) => (
                    <div
                      key={bot.id}
                      onClick={() => setSelectedBotId(bot.id)}
                      className={`rounded-xl border p-4 cursor-pointer transition ${
                        selectedBot?.id === bot.id
                          ? 'border-emerald-400/50 bg-emerald-500/5'
                          : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-white flex items-center gap-2">
                            <span>{bot.name}</span>
                            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                              {bot.symbol}
                            </span>
                            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200">
                              {bot.mode}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-400 mt-1">
                            Range ${bot.lowerPrice} – ${bot.upperPrice} • {bot.gridCount} grids • Fills: {bot.totalFills}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs font-mono uppercase text-emerald-300">{bot.status}</div>
                          <div className="text-sm font-mono font-bold text-emerald-400">
                            {bot.realizedPnlUsdt >= 0 ? '+' : ''}
                            {bot.realizedPnlUsdt.toFixed(4)} USDT
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                        {bot.status !== 'RUNNING' && (
                          <button
                            type="button"
                            onClick={() => void runBotAction(() => tradingBotService.startBot(bot.id), 'Started')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-xs font-medium"
                          >
                            <Play className="w-3.5 h-3.5" /> Start
                          </button>
                        )}
                        {bot.status === 'RUNNING' && (
                          <button
                            type="button"
                            onClick={() => void runBotAction(() => tradingBotService.pauseBot(bot.id), 'Paused')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-xs font-medium"
                          >
                            <Pause className="w-3.5 h-3.5" /> Pause
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void runBotAction(() => tradingBotService.stopBot(bot.id), 'Stopped')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 text-slate-200 hover:bg-white/20 text-xs font-medium"
                        >
                          <Square className="w-3.5 h-3.5" /> Stop
                        </button>
                        {bot.status !== 'RUNNING' && (
                          <button
                            type="button"
                            onClick={() => {
                              setBusy(true);
                              void tradingBotService
                                .deleteBot(bot.id)
                                .then(() => {
                                  setBots((prev) => prev.filter((item) => item.id !== bot.id));
                                  setNotice(`Deleted ${bot.name}.`);
                                })
                                .finally(() => setBusy(false));
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 text-xs font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedBot && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">
                    Grid Ladder &amp; Fills — {selectedBot.name}
                  </h3>
                  {selectedBot.mode === 'PAPER' && selectedBot.status === 'RUNNING' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        placeholder="Sim price (opt)"
                        value={simPrice}
                        onChange={(e) => setSimPrice(e.target.value)}
                        className="w-32 rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1 text-xs font-mono text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void runBotAction(
                            () =>
                              tradingBotService.tickBot(
                                selectedBot.id,
                                simPrice.trim() ? Number(simPrice) : undefined
                              ),
                            'Tick evaluated'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-violet-500/25 text-violet-200 hover:bg-violet-500/35 text-xs font-medium"
                      >
                        <Zap className="w-3.5 h-3.5" /> Run Tick
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="rounded-lg bg-white/[0.03] p-2.5">
                    <div className="text-slate-400">Last Price</div>
                    <div className="text-white font-semibold">${selectedBot.lastPrice}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2.5">
                    <div className="text-slate-400">Base Held</div>
                    <div className="text-white font-semibold">{selectedBot.baseHeld}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2.5">
                    <div className="text-slate-400">Quote Avail</div>
                    <div className="text-white font-semibold">${selectedBot.quoteAvailable}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2.5">
                    <div className="text-slate-400">Unrealized PnL</div>
                    <div className="text-emerald-300 font-semibold">{selectedBot.unrealizedPnlUsdt} USDT</div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="py-2 pr-3">Grid</th>
                        <th className="py-2 pr-3">Side</th>
                        <th className="py-2 pr-3">Target Price</th>
                        <th className="py-2 pr-3">Qty</th>
                        <th className="py-2">Last Order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {selectedBot.levels.map((lvl) => (
                        <tr key={lvl.index}>
                          <td className="py-1.5 pr-3 text-slate-400">#{lvl.index + 1}</td>
                          <td className={`py-1.5 pr-3 font-semibold ${lvl.side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {lvl.side}
                          </td>
                          <td className="py-1.5 pr-3 text-white">${lvl.price}</td>
                          <td className="py-1.5 pr-3 text-slate-300">{lvl.quantity}</td>
                          <td className="py-1.5 text-slate-400">{lvl.lastOrderId ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <EnterpriseFooter />
      <BottomNav />
    </div>
  );
};

export default TradingBotsPage;
