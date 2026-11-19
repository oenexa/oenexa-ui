import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GlobalHeader from '../components/navigation/GlobalHeader';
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
import type { OrderBookLevel, RecentTradeItem } from '../services/marketTypes';

export const TradingTerminalPage: React.FC = () => {
  const { symbol = 'BTC_USDT' } = useParams<{ symbol: string }>();
  const formattedPair = symbol.toUpperCase().replace('-', '_');
  useDocumentTitle(`${formattedPair} · OENEXA Spot Terminal`);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { coins } = useRealMarketData();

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
    <div className="h-screen flex flex-col bg-[#000000] text-white font-sans overflow-hidden select-none selection:bg-[#00F0FF] selection:text-black">
      {/* Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        coins={coins}
      />

      {/* Global Minimal Header */}
      <GlobalHeader onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Terminal Sub-Header with Pair Metrics */}
      <TerminalHeader
        currentPair={formattedPair}
        coins={coins}
        livePrice={livePrice}
        change24h={change24h}
        high24h={high24h}
        low24h={low24h}
        volume24h={volume24h}
      />

      {/* Main Terminal Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Area: Chart on top, Orders/History on bottom */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 min-h-[360px]">
            <TradingViewChart pair={formattedPair} />
          </div>
          <TradingHistoryTabs />
        </div>

        {/* Middle Area: Order Book & Recent Trades */}
        <div className="hidden lg:flex shrink-0">
          <LiveOrderBook
            bids={bids}
            asks={asks}
            onSelectPrice={(p) => setSelectedOrderPrice(p)}
            livePrice={livePrice}
          />
          <RecentTrades trades={recentTrades} />
        </div>

        {/* Right Area: Order Execution Form */}
        <div className="shrink-0">
          <OrderExecutionPanel
            pair={formattedPair}
            selectedPrice={selectedOrderPrice}
            livePrice={livePrice}
          />
        </div>
      </div>
    </div>
  );
};

export default TradingTerminalPage;
