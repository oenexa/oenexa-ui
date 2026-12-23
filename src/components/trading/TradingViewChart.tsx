import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';
import { realMarketService } from '../../services/realMarketService';
import type { KlineCandle } from '../../services/marketTypes';

interface ChartProps {
  pair: string;
}

const TIMEFRAMES = ['15m', '1H', '4H', '1D', '1W'];

export const TradingViewChart: React.FC<ChartProps> = ({ pair }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<IChartApi | null>(null);
  const candlestickSeries = useRef<ISeriesApi<any> | null>(null);
  const [activeInterval, setActiveInterval] = useState('1H');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Initialize TradingView Chart with ResizeObserver
  useEffect(() => {
    if (!chartContainerRef.current) return;

    chartInstance.current = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0D1015' },
        textColor: '#848E9C',
      },
      grid: {
        vertLines: { color: '#161A22' },
        horzLines: { color: '#161A22' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#1F242D',
      },
      timeScale: {
        borderColor: '#1F242D',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    if (chartInstance.current) {
      if (typeof (chartInstance.current as any).addSeries === 'function') {
        candlestickSeries.current = (chartInstance.current as any).addSeries(CandlestickSeries, {
          upColor: '#0ECB81',
          downColor: '#F6465D',
          borderVisible: false,
          wickUpColor: '#0ECB81',
          wickDownColor: '#F6465D',
        });
      } else if (typeof (chartInstance.current as any).addCandlestickSeries === 'function') {
        candlestickSeries.current = (chartInstance.current as any).addCandlestickSeries({
          upColor: '#0ECB81',
          downColor: '#F6465D',
          borderVisible: false,
          wickUpColor: '#0ECB81',
          wickDownColor: '#F6465D',
        });
      }
    }

    // Auto-fit dimensions via ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      if (!chartInstance.current) return;
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          chartInstance.current.applyOptions({ width, height });
        }
      }
    });

    resizeObserver.observe(chartContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      if (chartInstance.current) {
        chartInstance.current.remove();
        chartInstance.current = null;
      }
    };
  }, []);

  // Fetch Kline data when pair or timeframe changes
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    const [base] = pair.split(/[_/]/);

    const loadCandles = async () => {
      try {
        const data: KlineCandle[] = await realMarketService.getKlines(base, activeInterval);
        if (!active) return;
        if (candlestickSeries.current && data.length > 0) {
          candlestickSeries.current.setData(
            data.map((d) => ({
              time: d.time as any,
              open: d.open,
              high: d.high,
              low: d.low,
              close: d.close,
            }))
          );
          chartInstance.current?.timeScale().fitContent();
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCandles();
    return () => {
      active = false;
    };
  }, [pair, activeInterval]);

  return (
    <div className="flex flex-col h-full bg-[#0D1015] border-r border-[#1F242D] relative select-none">
      {/* Timeframe Switcher Bar */}
      <div className="h-9 px-3 sm:px-4 border-b border-[#1F242D] flex items-center justify-between bg-[#090B0E] text-xs font-mono">
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setActiveInterval(tf)}
              className={`px-2 py-0.5 rounded text-[11px] sm:text-xs transition-colors ${
                activeInterval === tf
                  ? 'bg-[#1F242D] text-[#00F0FF] font-bold'
                  : 'text-[#848E9C] hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
        <div className="text-[10px] text-[#848E9C] hidden sm:block">
          TradingView Lightweight Engine · Live OHLCV
        </div>
      </div>

      {/* Candlestick Canvas Container */}
      <div className="flex-1 w-full relative min-h-[260px] sm:min-h-[340px] touch-pan-y">
        {loading && (
          <div className="absolute inset-0 bg-[#0D1015]/60 backdrop-blur-xs flex items-center justify-center z-10 text-xs text-[#00F0FF] font-mono">
            Loading real OHLCV klines...
          </div>
        )}
        {loadError && (
          <div role="alert" className="absolute inset-0 z-10 flex items-center justify-center bg-[#0D1015]/80 text-xs text-slate-300">
            Chart data could not be displayed.
          </div>
        )}
        <div ref={chartContainerRef} className="w-full h-full absolute inset-0" />
      </div>
    </div>
  );
};

export default TradingViewChart;
