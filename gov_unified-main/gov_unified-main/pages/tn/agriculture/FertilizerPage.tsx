import React, { useState } from 'react';

const FERTILIZER_DATA = [
  { name: 'Urea', formula: '46-0-0', type: 'Nitrogenous', dose: '50-100 kg/acre', timing: 'Split application: Basal + topdressing', benefits: 'Promotes vegetative growth, dark green foliage', crops: ['Paddy', 'Sugarcane', 'Cotton', 'Vegetables'], price: 242, unit: '50kg bag', subsidy: 75 },
  { name: 'DAP (Di-Ammonium Phosphate)', formula: '18-46-0', type: 'Phosphatic', dose: '25-50 kg/acre', timing: 'Basal application before sowing', benefits: 'Root development, early crop establishment', crops: ['Paddy', 'Groundnut', 'Vegetables', 'Pulses'], price: 1350, unit: '50kg bag', subsidy: 45 },
  { name: 'MOP (Muriate of Potash)', formula: '0-0-60', type: 'Potassic', dose: '25-50 kg/acre', timing: 'Basal + topdressing', benefits: 'Disease resistance, fruit quality, drought tolerance', crops: ['Banana', 'Sugarcane', 'Coconut', 'Vegetables'], price: 850, unit: '50kg bag', subsidy: 30 },
  { name: '10:26:26 Complex', formula: '10-26-26', type: 'Complex', dose: '50-75 kg/acre', timing: 'Basal application', benefits: 'Balanced NPK, suitable for all crops', crops: ['All crops'], price: 1500, unit: '50kg bag', subsidy: 40 },
  { name: 'Zinc Sulphate', formula: 'ZnSO4', type: 'Micronutrient', dose: '10-15 kg/acre', timing: 'Basal or foliar spray at 0.5%', benefits: 'Corrects zinc deficiency, improves grain filling', crops: ['Paddy', 'Wheat', 'Maize'], price: 120, unit: '10kg', subsidy: 0 },
  { name: 'Neem Coated Urea', formula: '46-0-0 + Neem', type: 'Slow Release', dose: '40-80 kg/acre', timing: 'Basal + one topdressing', benefits: 'Slow nitrogen release, prevents leaching, eco-friendly', crops: ['Paddy', 'Sugarcane', 'Vegetables'], price: 295, unit: '45kg bag', subsidy: 75 },
];

const FertilizerPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [selectedType, setSelectedType] = useState('All');
  const types = ['All', ...new Set(FERTILIZER_DATA.map(f => f.type))];
  const filtered = selectedType === 'All' ? FERTILIZER_DATA : FERTILIZER_DATA.filter(f => f.type === selectedType);

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-teal-800 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Fertilizer Information</h1>
              <p className="text-amber-400 text-xs font-semibold">Nutrient guide • Dosage • Subsidy rates</p>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {types.map(t => (
              <button key={t} onClick={() => setSelectedType(t)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${selectedType === t ? 'bg-white text-crimson-800' : 'bg-white/15 text-white/80'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {filtered.map((f, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-stone-800 font-bold">{f.name}</p>
                <p className="text-teal-700 text-xs font-mono">{f.formula}</p>
              </div>
              <span className="text-xs bg-stone-100 text-stone-600 px-2 py-1 rounded-full">{f.type}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-stone-50 border border-stone-100 rounded-xl p-2">
                <p className="text-stone-400 text-xs">Dose/Acre</p>
                <p className="text-stone-800 text-sm font-bold">{f.dose}</p>
              </div>
              <div className="bg-stone-50 border border-stone-100 rounded-xl p-2">
                <p className="text-stone-400 text-xs">Price</p>
                <p className="text-stone-800 text-sm font-bold">₹{f.price}/{f.unit}</p>
              </div>
            </div>
            {f.subsidy > 0 && (
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-2 mb-2 text-xs text-amber-800">
                🎁 {f.subsidy}% Government Subsidy Available
              </div>
            )}
            <p className="text-stone-500 text-xs"><span className="text-stone-700 font-bold">Benefits:</span> {f.benefits}</p>
            <p className="text-stone-500 text-xs mt-1"><span className="text-stone-700 font-bold">Timing:</span> {f.timing}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {f.crops.map(c => <span key={c} className="text-xs bg-brand-50 text-crimson-800 px-2 py-0.5 rounded-full">{c}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FertilizerPage;
