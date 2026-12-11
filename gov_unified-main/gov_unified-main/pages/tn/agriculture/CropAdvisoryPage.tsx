import React, { useState } from 'react';
import { CROP_ADVISORIES } from '../../../data/tnMinistriesData';

interface CropAdvisoryPageProps { onBack: () => void; }

const CropAdvisoryPage: React.FC<CropAdvisoryPageProps> = ({ onBack }) => {
  const [selectedCrop, setSelectedCrop] = useState<string>('All');
  const crops = ['All', ...new Set(CROP_ADVISORIES.map(a => a.crop))];
  const filtered = selectedCrop === 'All' ? CROP_ADVISORIES : CROP_ADVISORIES.filter(a => a.crop === selectedCrop);

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      {/* Premium Hero */}
      <div className="bg-gradient-to-br from-crimson-900 to-crimson-700 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Crop Advisory</h1>
              <p className="text-amber-400 text-xs font-semibold">TNAU Expert Recommendations • Updated Daily</p>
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

      <div className="px-4 mt-4 space-y-4">
        {filtered.map(adv => (
          <div key={adv.id} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-crimson-700 font-black text-lg">{adv.crop}</span>
                <span className="text-stone-400 text-xs ml-2">• {adv.season} Season</span>
              </div>
              <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-bold">{adv.month}</span>
            </div>
            <p className="text-stone-800 text-sm font-medium mb-2">{adv.advisory}</p>
            {adv.advisoryTA && <p className="text-amber-600 text-xs italic mb-3">{adv.advisoryTA}</p>}
            <div className="bg-stone-50 rounded-xl p-3 border border-stone-100">
              <p className="text-stone-500 text-xs font-bold mb-2">📋 Action Items:</p>
              <ul className="space-y-1">
                {adv.actionItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-stone-600">
                    <span className="text-crimson-700 font-bold">{i + 1}.</span> {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-stone-400 text-xs mt-3">Source: {adv.source}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CropAdvisoryPage;
