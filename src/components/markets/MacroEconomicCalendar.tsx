import React from 'react';

interface MacroEvent {
  dateTime: string;
  title: string;
  region: string;
  actual: string;
  forecast: string;
  previous: string;
  impact: 'HIGH' | 'MEDIUM';
}

const MACRO_EVENTS: MacroEvent[] = [
  {
    dateTime: '11-26 14:30',
    title: 'Initial jobless claims',
    region: 'United States',
    actual: '213K',
    forecast: '215K',
    previous: '217K',
    impact: 'HIGH',
  },
  {
    dateTime: '11-26 16:00',
    title: 'Eurozone CPI Flash Estimate',
    region: 'European Union',
    actual: '2.0%',
    forecast: '2.1%',
    previous: '2.2%',
    impact: 'HIGH',
  },
  {
    dateTime: '11-28 14:30',
    title: 'Michigan Consumer Sentiment Index',
    region: 'United States',
    actual: '71.8',
    forecast: '71.0',
    previous: '70.5',
    impact: 'MEDIUM',
  },
];

export const MacroEconomicCalendar: React.FC = () => {
  return (
    <div className="w-full bg-[#0D1015] border border-[#1F242D] rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#1F242D]">
        <div className="flex items-center space-x-2">
          <span className="font-extrabold text-sm text-white uppercase tracking-wider">
            Calendar
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-[#161A22] text-[#848E9C] border border-[#1F242D] font-mono">
            Macro & TradFi Catalysts
          </span>
        </div>
        <span className="text-[11px] text-[#848E9C]">Real-Time Bureau Feed</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MACRO_EVENTS.map((ev) => (
          <div
            key={ev.title}
            className="p-4 rounded-xl bg-[#11141A] border border-[#1F242D] hover:border-[#00F0FF]/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-[#00F0FF]">
                  {ev.dateTime}
                </span>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    ev.impact === 'HIGH' ? 'bg-rose-500/15 text-rose-400' : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  {ev.impact} IMPACT
                </span>
              </div>
              <h4 className="font-bold text-xs text-white leading-snug">
                {ev.title}
              </h4>
              <p className="text-[10px] text-[#848E9C] mt-0.5">{ev.region}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 mt-3 border-t border-[#1F242D] text-center text-[10px] font-mono">
              <div>
                <span className="text-[#848E9C] block text-[9px]">Actual</span>
                <span className="text-emerald-400 font-bold">{ev.actual}</span>
              </div>
              <div>
                <span className="text-[#848E9C] block text-[9px]">Consensus</span>
                <span className="text-white">{ev.forecast}</span>
              </div>
              <div>
                <span className="text-[#848E9C] block text-[9px]">Prior</span>
                <span className="text-[#848E9C]">{ev.previous}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MacroEconomicCalendar;
