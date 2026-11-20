import React from 'react';

interface CalendarEvent {
  id: string;
  country: string;
  flag: string;
  event: string;
  date: string;
  time: string;
  impact: 'High' | 'Medium' | 'Low';
  consensus: string;
  previous: string;
}

export const MacroEconomicCalendar: React.FC = () => {
  const events: CalendarEvent[] = [
    {
      id: 'cpi-us',
      country: 'USA',
      flag: '🇺🇸',
      event: 'US Consumer Price Index (CPI YoY)',
      date: 'Dec 11',
      time: '13:30 UTC',
      impact: 'High',
      consensus: '2.6%',
      previous: '2.4%',
    },
    {
      id: 'fomc-us',
      country: 'USA',
      flag: '🇺🇸',
      event: 'FOMC Federal Funds Rate Decision',
      date: 'Dec 18',
      time: '19:00 UTC',
      impact: 'High',
      consensus: '4.50%',
      previous: '4.75%',
    },
    {
      id: 'ecb-eu',
      country: 'EUR',
      flag: '🇪🇺',
      event: 'ECB Deposit Facility Rate Decision',
      date: 'Dec 12',
      time: '13:15 UTC',
      impact: 'Medium',
      consensus: '3.00%',
      previous: '3.25%',
    },
  ];

  return (
    <div className="w-full bg-[#0D1015] border border-[#1F242D] rounded-2xl p-4 sm:p-5 select-none">
      <div className="flex items-center justify-between mb-3 border-b border-[#1F242D] pb-2.5">
        <div className="flex items-center space-x-2">
          <span className="text-sm">📅</span>
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Macroeconomic Calendar & Volatility Triggers
          </span>
        </div>
        <span className="text-[10px] text-[#848E9C] font-mono">
          Crypto Asset Sensitivity Filtered
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="p-3 rounded-xl bg-[#11141A] border border-[#1F242D] flex flex-col justify-between space-y-2 hover:border-[#00F0FF]/40 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-base">{evt.flag}</span>
                <span className="text-xs font-bold text-white">{evt.country}</span>
              </div>
              <span
                className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  evt.impact === 'High'
                    ? 'bg-[#F6465D]/15 text-[#F6465D]'
                    : 'bg-amber-400/15 text-amber-400'
                }`}
              >
                {evt.impact} Impact
              </span>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-200 line-clamp-1">
                {evt.event}
              </div>
              <div className="text-[11px] font-mono text-[#848E9C] mt-0.5">
                {evt.date} • {evt.time}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#1F242D]/60 text-[10px] font-mono">
              <span className="text-[#848E9C]">Consensus: <span className="text-white">{evt.consensus}</span></span>
              <span className="text-[#848E9C]">Prev: <span className="text-slate-400">{evt.previous}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
