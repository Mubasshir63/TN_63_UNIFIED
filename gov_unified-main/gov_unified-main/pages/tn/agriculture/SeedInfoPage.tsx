import React, { useState } from 'react';

const SEED_DATA = [
  { name: 'ADT 43', crop: 'Paddy', type: 'High Yielding Variety', duration: '130-135 days', yield: '35-40 bags/acre', suitability: 'All paddy growing areas of Tamil Nadu', season: 'Kuruvai, Samba, Navarai', source: 'TNAU, Coimbatore', price: 45, unit: 'kg', subsidy: 50 },
  { name: 'CO 51', crop: 'Paddy', type: 'Blast Resistant Variety', duration: '120-125 days', yield: '32-38 bags/acre', suitability: 'Blast prone areas', season: 'Kharif', source: 'Paddy Breeding Station, Aduthurai', price: 45, unit: 'kg', subsidy: 50 },
  { name: 'CO 92005', crop: 'Sugarcane', type: 'Early Maturing', duration: '10-11 months', yield: '40-45 tonnes/acre', suitability: 'Irrigated areas', season: 'January - March planting', source: 'Sugarcane Research Station, Cuddalore', price: 2.5, unit: 'sett', subsidy: 40 },
  { name: 'VRI 3', crop: 'Groundnut', type: 'Short Duration', duration: '95-100 days', yield: '8-10 bags/acre', suitability: 'Red soil tracts', season: 'Kharif, Rabi', source: 'Research Station, Vridhachalam', price: 120, unit: 'kg', subsidy: 50 },
  { name: 'PKM 1', crop: 'Tomato', type: 'Hybrid', duration: '90-100 days', yield: '12-15 tonnes/acre', suitability: 'All zones', season: 'July-Sept, Oct-Dec', source: 'Vegetable Research Station, Palur', price: 850, unit: '10g packet', subsidy: 30 },
  { name: 'CO 1', crop: 'Banana', type: 'Grand Naine variety', duration: '11-12 months', yield: '18-22 tonnes/acre', suitability: 'Well drained soil', season: 'Year round', source: 'National Research Centre for Banana', price: 15, unit: 'sucker', subsidy: 35 },
];

const SeedInfoPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [selectedCrop, setSelectedCrop] = useState('All');
  const crops = ['All', ...new Set(SEED_DATA.map(s => s.crop))];
  const filtered = selectedCrop === 'All' ? SEED_DATA : SEED_DATA.filter(s => s.crop === selectedCrop);

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-crimson-700 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Seed Information</h1>
              <p className="text-amber-400 text-xs font-semibold">TNAU certified varieties • Yield data</p>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {crops.map(c => (
              <button key={c} onClick={() => setSelectedCrop(c)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${selectedCrop === c ? 'bg-white text-crimson-800' : 'bg-white/15 text-white/80'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {filtered.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-stone-800 font-bold text-lg">{s.name}</p>
                <p className="text-crimson-700 text-sm">{s.crop} — {s.type}</p>
              </div>
              <div className="text-right">
                <p className="text-stone-800 font-black">₹{s.price}/{s.unit}</p>
                {s.subsidy > 0 && <p className="text-amber-700 text-xs font-bold">{s.subsidy}% subsidy</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: 'Duration', value: s.duration, icon: '⏱️' },
                { label: 'Yield', value: s.yield, icon: '📦' },
                { label: 'Season', value: s.season, icon: '🗓️' },
                { label: 'Source', value: s.source, icon: '🏛️' },
              ].map(d => (
                <div key={d.label} className="bg-stone-50 border border-stone-100 rounded-xl p-2">
                  <p className="text-stone-400 text-xs">{d.icon} {d.label}</p>
                  <p className="text-stone-700 text-xs font-bold">{d.value}</p>
                </div>
              ))}
            </div>
            <p className="text-stone-500 text-xs mb-3"><span className="text-stone-700 font-bold">Suitability:</span> {s.suitability}</p>
            <button className="w-full bg-primary-700 hover:bg-primary-800 text-white text-xs font-bold py-2.5 rounded-xl active:scale-95 transition-all">
              Find Nearest Seed Centre →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SeedInfoPage;
