import React, { useState } from 'react';

const IrrigationPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeSource, setActiveSource] = useState('Canal');
  const SOURCES = ['Canal', 'Borewell', 'Drip', 'Sprinkler', 'Tank'];

  const DATA: Record<string, { coverage: string; efficiency: string; crops: string[]; tips: string[]; subsidy: string }> = {
    Canal:     { coverage: '34,756 km network', efficiency: '55-65%', crops: ['Paddy', 'Sugarcane', 'Cotton', 'Vegetables'], tips: ['Check channel schedules at district office', 'Report breaches to WRD helpline: 1800-425-5555', 'Clean field channels before irrigation season', 'Use tail-end water efficiently with leveling'], subsidy: 'Free for registered farmers' },
    Borewell:  { coverage: '2.3M+ borewells in TN', efficiency: '70-80%', crops: ['Vegetables', 'Flowers', 'Banana', 'Groundnut'], tips: ['Get groundwater depth analysis from CGWB', 'Use energy-efficient pumps for subsidized rates', 'Apply for borewell permit from district collector', 'Monitor groundwater table quarterly'], subsidy: '50% subsidy on pump sets under PMKSY' },
    Drip:      { coverage: 'Expanding under PMKSY', efficiency: '85-95%', crops: ['Banana', 'Vegetables', 'Grapes', 'Coconut'], tips: ['Clean drippers every 15 days to prevent clogging', 'Add venturi injector for fertigation', 'Use pressure compensating drippers on slopes', 'Monitor flow rate monthly'], subsidy: '55-90% subsidy under PMKSY' },
    Sprinkler: { coverage: 'PMKSY covered areas', efficiency: '75-85%', crops: ['Groundnut', 'Cotton', 'Vegetables', 'Pulses'], tips: ['Operate in early morning to minimize evaporation', 'Check nozzle pressure (1.5-2.5 kg/cm²)', 'Avoid operation during high winds', 'Flush system after every 3 uses'], subsidy: '55-90% subsidy for small farmers' },
    Tank:      { coverage: '39,000+ tanks in TN', efficiency: '45-55%', crops: ['Paddy', 'Traditional crops'], tips: ['Participate in WUA (Water User Association) meetings', 'Support tank desilting programs', 'Report tank breach to WRD immediately', 'Traditional sluice management through Neerkattis'], subsidy: 'Free for ayacut farmers' },
  };

  const current = DATA[activeSource];

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-blue-800 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Irrigation Monitoring</h1>
              <p className="text-amber-400 text-xs font-semibold">Smart water management • Tamil Nadu</p>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {SOURCES.map(s => (
              <button key={s} onClick={() => setActiveSource(s)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${activeSource === s ? 'bg-white text-crimson-800' : 'bg-white/15 text-white/80'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <p className="text-stone-500 text-xs mb-1">Coverage</p>
            <p className="text-stone-800 font-bold text-sm">{current.coverage}</p>
          </div>
          <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4">
            <p className="text-stone-500 text-xs mb-1">Efficiency</p>
            <p className="text-crimson-800 font-black text-xl">{current.efficiency}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
          <p className="text-stone-500 text-xs font-bold mb-2">🌱 Best for Crops</p>
          <div className="flex flex-wrap gap-1">
            {current.crops.map(c => <span key={c} className="text-xs bg-brand-50 text-crimson-800 border border-brand-100 px-2 py-0.5 rounded-full">{c}</span>)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
          <p className="text-stone-500 text-xs font-bold mb-2">💡 Management Tips</p>
          <ul className="space-y-2">
            {current.tips.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-stone-600">
                <span className="text-crimson-700 font-bold">{i + 1}.</span>{t}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4">
          <p className="text-crimson-800 font-bold text-xs mb-1">🎁 Government Support</p>
          <p className="text-stone-700 text-sm">{current.subsidy}</p>
        </div>
      </div>
    </div>
  );
};

export default IrrigationPage;
