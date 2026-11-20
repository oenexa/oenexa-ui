import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GlobalHeader from '../components/navigation/GlobalHeader';
import BottomNav from '../components/navigation/BottomNav';
import TerminalHeader from '../components/trading/TerminalHeader';
import TradingViewChart from '../components/trading/TradingViewChart';
import LiveOrderBook from '../components/trading/LiveOrderBook';
import RecentTrades from '../components/trading/RecentTrades';
import OrderExecutionPanel from '../components/trading/OrderExecutionPanel';
import TradingHistoryTabs from '../components/trading/TradingHistoryTabs';
import QuickSearchModal from '../components/common/QuickSearchModal';
import { useRealMarketData } from '../hooks/useRealMarketData';
import { binanceWsService } from '../services/binanceWsService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { OrderBookLevel, RecentTradeItem, ChartPosition } from '../services/marketTypes';

const STORAGE_CHART_POS = 'oenexa_trade_chart_pos';

export const TradingTerminalPage: React.FC = () => {
  const { symbol = 'BTC_USDT' } = useParams<{ symbol: string }>();
  const formattedPair = symbol.toUpperCase().replace('-', '_');
  useDocumentTitle(`${formattedPair} · OENEXA Spot Terminal`);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { coins } = useRealMarketData();

  // Dynamic Chart Placement State: 'top' | 'bottom' | 'hidden'
  const [chartPos, setChartPos] = useState<ChartPosition>(() => {
    const saved = localStorage.getItem(STORAGE_CHART_POS) as ChartPosition | null;
    if (saved === 'top' || saved === 'bottom' || saved === 'hidden') return saved;
    return typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'top' : 'bottom';
  });

  const handleChartPosChange = (pos: ChartPosition) => {
    setChartPos(pos);
    localStorage.setItem(STORAGE_CHART_POS, pos);
  };

  const [livePrice, setLivePrice] = useState(62500);
  const [change24h, setChange24h] = useState(2.45);
  const [high24h, setHigh24h] = useState(64000);
  const [low24h, setLow24h] = useState(61200);
  const [volume24h, setVolume24h] = useState(1450000000);

  const [bids, setBids] = useState<OrderBookLevel[]>([]);
  const [asks, setAsks] = useState<OrderBookLevel[]>([]);
  const [recentTrades, setRecentTrades] = useState<RecentTradeItem[]>([]);
  const [selectedOrderPrice, setSelectedOrderPrice] = useState<number | undefined>();

  // Extract base ticker
  const [base] = formattedPair.split('_');

  // Match coin from API
  useEffect(() => {
    const matched = coins.find((c) => c.symbol.toUpperCase() === base);
    if (matched) {
      setLivePrice(matched.current_price);
      setChange24h(matched.price_change_percentage_24h);
      setHigh24h(matched.high_24h || 0);
      setLow24h(matched.low_24h || 0);
      setVolume24h(matched.total_volume);
    }
  }, [coins, base]);

  // Subscribe to live WebSocket feeds for current pair
  useEffect(() => {
    const unsub = binanceWsService.subscribePair(
      `${base}USDT`,
      (depth) => {
        setBids(depth.bids);
        setAsks(depth.asks);
      },
      (trade) => {
        setLivePrice(trade.price);
        setRecentTrades((prev) => [trade, ...prev.slice(0, 30)]);
      }
    );

    return () => unsub();
  }, [base]);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#000000] text-white font-sans overflow-x-hidden lg:overflow-hidden select-none selection:bg-[#00F0FF] selection:text-black pb-[60px] md:pb-0">
      {/* Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        coins={coins}
      />

      {/* Global Minimal Header */}
      <GlobalHeader onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Terminal Sub-Header with Pair Metrics & Chart Position Switcher */}
      <TerminalHeader
        currentPair={formattedPair}
        coins={coins}
        livePrice={livePrice}
        change24h={change24h}
        high24h={high24h}
        low24h={low24h}
        volume24h={volume24h}
        chartPos={chartPos}
        onChartPosChange={handleChartPosChange}
      />

      {/* DESKTOP LAYOUT (>= 1024px) */}
      <div className="hidden lg:flex flex-1 overflow-hidden">
        {/* Left Column: Dynamic Chart & History */}
        <div className="flex-1 flex flex-col min-w-0">
          {chartPos === 'top' && (
            <>
              <div className="flex-1 min-h-[360px]">
                <TradingViewChart pair={formattedPair} />
              </div>
              <TradingHistoryTabs />
            </>
          )}

          {chartPos === 'bottom' && (
            <>
              <TradingHistoryTabs />
              <div className="flex-1 min-h-[360px]">
                <TradingViewChart pair={formattedPair} />
              </div>
            </>
          )}

          {chartPos === 'hidden' && (
            <>
              <div className="p-3 bg-[#0D1015] border-b border-[#1F242D] flex items-center justify-between text-xs font-mono text-[#848E9C]">
                <span>Candlestick chart collapsed (Fast execution mode active).</span>
                <button
                  type="button"
                  onClick={() => handleChartPosChange('top')}
                  className="px-2.5 py-1 rounded bg-[#141820] text-[#00F0FF] hover:bg-[#1F242D]"
                >
                  Show Chart ↑
                </button>
              </div>
              <div className="flex-1">
                <TradingHistoryTabs />
              </div>
            </>
          )}
        </div>

        {/* Middle Column: Order Book & Recent Trades */}
        <div className="shrink-0 flex">
          <LiveOrderBook
            bids={bids}
            asks={asks}
            onSelectPrice={(p) => setSelectedOrderPrice(p)}
            livePrice={livePrice}
          />
          <RecentTrades trades={recentTrades} />
        </div>

        {/* Right Column: Order Execution Form */}
        <div className="shrink-0">
          <OrderExecutionPanel
            pair={formattedPair}
            selectedPrice={selectedOrderPrice}
            livePrice={livePrice}
          />
        </div>
      </div>

      {/* MOBILE & TABLET LAYOUT (< 1024px) */}
      <div className="lg:hidden flex-1 flex flex-col">
        {/* Chart Up: Top Placement */}
        {chartPos === 'top' && (
          <div className="h-[280px] sm:h-[340px] border-b border-[#1F242D] shrink-0">
            <TradingViewChart pair={formattedPair} />
          </div>
        )}

        {/* Pro Mobile Split Grid: 58% Execution (Left) / 42% Order Book (Right) */}
        <div className="grid grid-cols-12 border-b border-[#1F242D] bg-[#0D1015] shrink-0">
          <div className="col-span-7 border-r border-[#1F242D]">
            <OrderExecutionPanel
              pair={formattedPair}
              selectedPrice={selectedOrderPrice}
              livePrice={livePrice}
              compact={true}
            />
          </div>
          <div className="col-span-5">
            <LiveOrderBook
              bids={bids}
              asks={asks}
              onSelectPrice={(p) => setSelectedOrderPrice(p)}
              livePrice={livePrice}
              compact={true}
            />
          </div>
        </div>

        {/* Chart Below: Bottom Placement */}
        {chartPos === 'bottom' && (
          <div className="h-[280px] sm:h-[340px] border-b border-[#1F242D] shrink-0">
            <TradingViewChart pair={formattedPair} />
          </div>
        )}

        {/* Chart Hidden Bar */}
        {chartPos === 'hidden' && (
          <div className="p-2.5 bg-[#090B0E] border-b border-[#1F242D] flex items-center justify-between text-[11px] font-mono text-[#848E9C]">
            <span>Chart collapsed</span>
            <button
              type="button"
              onClick={() => handleChartPosChange('top')}
              className="text-[#00F0FF] hover:underline"
            >
              Open Chart ↑
            </button>
          </div>
        )}

        {/* Account Activity Tabs */}
        <div className="flex-1 min-h-[220px]">
          <TradingHistoryTabs />
        </div>
      </div>

      {/* Fixed Mobile Bottom Nav */}
      <BottomNav />
    </div>
  );
};

export default TradingTerminalPage;
