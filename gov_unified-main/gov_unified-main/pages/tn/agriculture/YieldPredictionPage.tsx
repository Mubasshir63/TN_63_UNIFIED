import React, { useState } from 'react';

const selectClass = "w-full bg-gray-50 text-gray-800 rounded-2xl px-3 py-3 text-sm border-2 border-gray-200 focus:outline-none focus:border-primary-500 transition-colors";
const inputClass = "w-full bg-gray-50 text-gray-800 rounded-2xl px-4 py-3 text-sm border-2 border-gray-200 focus:outline-none focus:border-primary-500 transition-colors";

const YieldPredictionPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [form, setForm] = useState({ crop: '', area: '', soil: '', irrigation: '', rainfall: '', district: '' });
  const [prediction, setPrediction] = useState<null | { yield: number; grade: string; factors: string[]; tips: string[] }>(null);

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const CROP_BASE_YIELDS: Record<string, number> = {
    Paddy: 35, Sugarcane: 40, Cotton: 5, Groundnut: 8, Tomato: 10000, Banana: 18, Coconut: 4000, Maize: 15,
  };

  const predict = () => {
    const base = CROP_BASE_YIELDS[form.crop] || 20;
    let multiplier = 1.0;
    if (form.soil === 'Black Cotton Soil') multiplier += 0.15;
    if (form.soil === 'Alluvial Soil') multiplier += 0.1;
    if (form.irrigation === 'Drip') multiplier += 0.2;
    if (form.irrigation === 'Canal') multiplier += 0.1;
    const rainfall = parseFloat(form.rainfall) || 600;
    if (rainfall >= 600 && rainfall <= 900) multiplier += 0.05;
    const predictedYield = base * multiplier;
    const totalYield = predictedYield * parseFloat(form.area || '1');

    let grade = 'Good';
    if (multiplier >= 1.3) grade = 'Excellent';
    else if (multiplier <= 0.9) grade = 'Below Average';

    setPrediction({
      yield: parseFloat(totalYield.toFixed(1)),
      grade,
      factors: [
        `Soil type (${form.soil || 'Not specified'}): ${form.soil === 'Black Cotton Soil' ? '+15%' : form.soil === 'Alluvial Soil' ? '+10%' : '±0%'}`,
        `Irrigation (${form.irrigation || 'Not specified'}): ${form.irrigation === 'Drip' ? '+20%' : form.irrigation === 'Canal' ? '+10%' : '±0%'}`,
        `Rainfall (${rainfall}mm): ${rainfall >= 600 && rainfall <= 900 ? '+5% (optimal)' : 'Suboptimal'}`,
      ],
      tips: [
        'Apply recommended doses of fertilizer at right growth stages',
        'Monitor and control pests using IPM techniques',
        'Ensure timely irrigation — avoid water stress during flowering',
        'Use certified high-yielding variety seeds from TNAU',
      ],
    });
  };

  const gradeColors = {
    'Excellent': { bg: 'bg-brand-50 border-brand-200', badge: 'bg-primary-600 text-white', text: 'text-crimson-700' },
    'Good': { bg: 'bg-blue-50 border-blue-200', badge: 'bg-blue-600 text-white', text: 'text-blue-700' },
    'Below Average': { bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-500 text-white', text: 'text-amber-700' },
  };

  return (
    <div className="min-h-full bg-gray-50 pb-6 animate-page-enter">
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Smart Yield Prediction</h1>
            <p className="text-crimson-700 text-xs font-medium">AI-powered crop yield forecasting</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-gray-600 text-xs font-bold block mb-1">Crop</label>
            <select value={form.crop} onChange={e => update('crop', e.target.value)} className={selectClass}>
              <option value="">Select</option>
              {['Paddy', 'Sugarcane', 'Cotton', 'Groundnut', 'Tomato', 'Banana', 'Coconut', 'Maize'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-600 text-xs font-bold block mb-1">Area (Acres)</label>
            <input type="number" placeholder="e.g., 2.5" value={form.area} onChange={e => update('area', e.target.value)} className={selectClass} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-gray-600 text-xs font-bold block mb-1">Soil Type</label>
            <select value={form.soil} onChange={e => update('soil', e.target.value)} className={selectClass}>
              <option value="">Select</option>
              {['Red Soil', 'Black Cotton Soil', 'Alluvial Soil', 'Sandy Soil', 'Laterite Soil'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-600 text-xs font-bold block mb-1">Irrigation</label>
            <select value={form.irrigation} onChange={e => update('irrigation', e.target.value)} className={selectClass}>
              <option value="">Select</option>
              {['Canal', 'Borewell', 'Drip', 'Rainfed', 'Tank'].map(i => <option key={i}>{i}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-gray-600 text-xs font-bold block mb-1">Expected Rainfall (mm)</label>
          <input type="number" placeholder="e.g., 650" value={form.rainfall} onChange={e => update('rainfall', e.target.value)} className={inputClass} />
        </div>
        <button onClick={predict} disabled={!form.crop || !form.area}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-2xl active:scale-95 transition-all disabled:opacity-50 text-lg shadow-sm">
          🔮 Predict Yield
        </button>

        {prediction && (
          <div className="space-y-3">
            <div className={`rounded-2xl p-5 text-center border ${gradeColors[prediction.grade as keyof typeof gradeColors]?.bg || 'bg-gray-50 border-gray-200'}`}>
              <p className="text-gray-500 text-xs mb-1">Predicted Total Yield</p>
              <p className={`font-black text-4xl ${gradeColors[prediction.grade as keyof typeof gradeColors]?.text || 'text-gray-800'}`}>
                {prediction.yield.toLocaleString('en-IN')}
              </p>
              <p className="text-gray-500 text-sm">
                {form.crop === 'Paddy' ? 'bags' : form.crop === 'Tomato' ? 'kg' : form.crop === 'Coconut' ? 'nuts' : form.crop === 'Sugarcane' ? 'tonnes' : 'bags'} from {form.area} acres
              </p>
              <span className={`mt-2 inline-block text-sm font-black px-4 py-1 rounded-full ${gradeColors[prediction.grade as keyof typeof gradeColors]?.badge || 'bg-gray-500 text-white'}`}>
                {prediction.grade}
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <h3 className="text-gray-800 font-bold mb-3">📊 Yield Factors</h3>
              <ul className="space-y-1">
                {prediction.factors.map((f, i) => <li key={i} className="text-gray-600 text-xs">• {f}</li>)}
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <h3 className="text-crimson-600 font-bold mb-3">💡 To Maximize Yield</h3>
              <ul className="space-y-1">
                {prediction.tips.map((t, i) => (
                  <li key={i} className="text-gray-600 text-xs flex gap-2">
                    <span className="text-crimson-600">✓</span>{t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default YieldPredictionPage;
