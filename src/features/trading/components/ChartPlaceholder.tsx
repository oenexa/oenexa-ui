import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '../../../hooks/useTheme';
import { OenexaNativeChart } from './OenexaNativeChart';

export const ChartPlaceholder: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const rawSymbol = searchParams.get('symbol') || 'BTCUSDT';
  const activePair = rawSymbol.toUpperCase();
  const baseAsset = activePair.replace('USDT', '');

  // If the active asset is ONXC, render the Sovereign Native Post-Quantum Chart
  if (baseAsset === 'ONXC') {
    return <OenexaNativeChart />;
  }

  // Institutional TradingView embed URL with dynamic light/dark theme support for external crypto assets
  const toolbarBg = theme === 'light' ? 'ffffff' : '12161f';
  const chartUrl = `https://s.tradingview.com/widgetembed/?symbol=BINANCE%3A${baseAsset}USDT&interval=60&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=${toolbarBg}&studies=%5B%5D&theme=${theme}&style=1&timezone=Etc%2FUTC&locale=en`;

  return (
    <div className="bg-bg-panel border border-border/80 rounded-lg h-full flex flex-col overflow-hidden">
      {/* Chart Header Bar */}
      <div className="px-4 py-2 border-b border-border/60 bg-bg-base/70 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="text-xs font-bold text-amber-600 dark:text-brand-yellow border-b-2 border-amber-600 dark:border-brand-yellow pb-1">
            TradingView {baseAsset}/USDT
          </span>
          <span className="text-xs text-text-secondary">Binance Feed</span>
        </div>
        <div className="flex items-center space-x-2 text-[10px] text-text-secondary">
          <span className="px-2 py-0.5 rounded bg-bg-base border border-border/40">1H</span>
          <span className="px-2 py-0.5 rounded bg-bg-base border border-border/40">4H</span>
          <span className="px-2 py-0.5 rounded bg-bg-base border border-border/40">1D</span>
        </div>
      </div>

      {/* Embed Chart IFrame */}
      <div className="flex-1 w-full h-full relative bg-bg-base">
        <iframe
          key={`${activePair}-${theme}`}
          title={`Chart for ${activePair}`}
          src={chartUrl}
          className="w-full h-full border-0 absolute inset-0"
          loading="lazy"
          allow="clipboard-write"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      </div>
    </div>
  );
};

export default ChartPlaceholder;
