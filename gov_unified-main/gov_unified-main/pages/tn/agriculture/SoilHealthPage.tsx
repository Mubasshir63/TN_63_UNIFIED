import React, { useState } from 'react';

const SoilHealthPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [showApply, setShowApply] = useState(false);

  const MOCK_SOIL_RECORDS = [
    {
      id: '1', surveyNumber: 'TN-TVM-045/A', district: 'Tiruvannamalai', sampleDate: '2025-02-15',
      pH: 6.8, nitrogen: 'Medium' as const, phosphorus: 'Low' as const, potassium: 'High' as const,
      organicCarbon: 0.58,
      recommendation: 'Apply 25 kg/acre of Single Super Phosphate to correct phosphorus deficiency. Maintain current nitrogen levels. Organic carbon is slightly low — apply FYM at 5 tonnes/acre.',
      nextTestDate: '2026-02-15',
    },
  ];

  const NUTRIENT_STYLE = {
    Low: { bg: 'bg-red-50 border-red-100', text: 'text-red-600' },
    Medium: { bg: 'bg-amber-50 border-amber-100', text: 'text-amber-700' },
    High: { bg: 'bg-brand-50 border-brand-100', text: 'text-crimson-700' },
  };

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-amber-800 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative flex items-center gap-3">
          <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="text-white font-black text-xl">Soil Health Records</h1>
            <p className="text-amber-300 text-xs font-semibold">TN Soil Testing Network • TNAU</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {MOCK_SOIL_RECORDS.map(record => (
          <div key={record.id} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-stone-800 font-bold">{record.surveyNumber}</p>
                <p className="text-stone-500 text-xs">{record.district} • Tested: {new Date(record.sampleDate).toLocaleDateString('en-IN')}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-bold ${record.pH >= 6.5 && record.pH <= 7.5 ? 'bg-brand-100 text-crimson-800' : 'bg-amber-100 text-amber-800'}`}>
                pH: {record.pH}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Nitrogen (N)', value: record.nitrogen, icon: '🌱' },
                { label: 'Phosphorus (P)', value: record.phosphorus, icon: '🔵' },
                { label: 'Potassium (K)', value: record.potassium, icon: '🟡' },
              ].map(n => (
                <div key={n.label} className={`${NUTRIENT_STYLE[n.value].bg} border rounded-xl p-3 text-center`}>
                  <span className="text-lg block mb-1">{n.icon}</span>
                  <p className={`font-black text-sm ${NUTRIENT_STYLE[n.value].text}`}>{n.value}</p>
                  <p className="text-stone-400 text-xs leading-tight">{n.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-stone-50 border border-stone-100 rounded-xl p-3 mb-3">
              <p className="text-stone-500 text-xs mb-2">Organic Carbon</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2.5 bg-stone-200 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all" style={{ width: `${(record.organicCarbon / 1.0) * 100}%` }} />
                </div>
                <span className="text-amber-700 font-bold text-sm">{record.organicCarbon}%</span>
              </div>
              <p className="text-stone-400 text-xs mt-1">{record.organicCarbon < 0.75 ? 'Below optimal (target: 0.75%+)' : 'Adequate'}</p>
            </div>

            <div className="bg-brand-50 border border-brand-200 rounded-xl p-3">
              <p className="text-crimson-800 font-bold text-xs mb-1">📋 Recommendation</p>
              <p className="text-stone-600 text-xs">{record.recommendation}</p>
            </div>
            <p className="text-stone-400 text-xs mt-3">Next test: {record.nextTestDate}</p>
          </div>
        ))}

        {!showApply ? (
          <button onClick={() => setShowApply(true)}
            className="w-full bg-primary-700 hover:bg-primary-800 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all shadow-sm">
            + Apply for New Soil Test
          </button>
        ) : (
          <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm space-y-3">
            <h3 className="text-stone-800 font-bold">Apply for Soil Health Card</h3>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
              ℹ️ Free soil testing at district agriculture offices. Take a 500g sample from 0-20cm depth.
            </div>
            <input type="text" placeholder="Survey / Patta Number"
              className="w-full bg-stone-50 text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors" />
            <input type="text" placeholder="District"
              className="w-full bg-stone-50 text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors" />
            <button onClick={() => setShowApply(false)}
              className="w-full bg-primary-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all">
              Submit Application
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoilHealthPage;
