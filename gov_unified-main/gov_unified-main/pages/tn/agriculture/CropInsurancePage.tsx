import React, { useState } from 'react';

const inputClass = "w-full bg-white text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors";

const CropInsurancePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [step, setStep] = useState<'info' | 'apply' | 'success'>('info');

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-cyan-800 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative flex items-center gap-3">
          <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="text-white font-black text-xl">Crop Insurance (PMFBY)</h1>
            <p className="text-amber-400 text-xs font-semibold">PM Fasal Bima Yojana • Tamil Nadu</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {step === 'info' && (
          <>
            <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
              <h2 className="text-stone-800 font-black text-lg mb-1">PM Fasal Bima Yojana</h2>
              <p className="text-stone-500 text-sm mb-4">Comprehensive crop insurance covering natural calamities, pests, and diseases</p>
              <div className="flex gap-0 border border-stone-100 rounded-2xl overflow-hidden">
                {[{ value: '2%', label: 'Kharif Premium' }, { value: '1.5%', label: 'Rabi Premium' }, { value: '5%', label: 'Hortic Premium' }].map((s, i) => (
                  <div key={s.label} className={`flex-1 py-3 text-center ${i < 2 ? 'border-r border-stone-100' : ''}`}>
                    <p className="text-crimson-800 font-black text-xl">{s.value}</p>
                    <p className="text-stone-400 text-xs">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
              {[
                { risk: 'Drought & Flood', icon: '🌧️' },
                { risk: 'Cyclone & Hailstorm', icon: '🌀' },
                { risk: 'Pest Attack', icon: '🦗' },
                { risk: 'Disease Outbreak', icon: '🦠' },
                { risk: 'Post-harvest Losses', icon: '🌾' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 border-b border-stone-50 last:border-0">
                  <span className="text-xl">{item.icon}</span>
                  <div className="flex-1">
                    <p className="text-stone-800 text-sm font-bold">{item.risk}</p>
                  </div>
                  <span className="text-crimson-700 text-xs font-bold bg-brand-100 px-2 py-0.5 rounded-full">✅ Covered</span>
                </div>
              ))}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <h3 className="text-amber-800 font-bold mb-2">📋 Documents Required</h3>
              {['Aadhaar Card', 'Land Records / Patta', 'Sowing Certificate (from VAS)', 'Bank Account Passbook', 'Previous crop details'].map((doc, i) => (
                <p key={i} className="text-stone-600 text-xs py-1.5 border-b border-amber-100 last:border-0">• {doc}</p>
              ))}
            </div>

            <div className="bg-brand-50 border border-brand-200 rounded-2xl p-3 text-sm text-stone-600">
              📞 Insurance Helpline: <span className="font-bold text-crimson-700">1800-180-1551</span> (Toll Free)
            </div>

            <button onClick={() => setStep('apply')} className="w-full bg-primary-700 hover:bg-primary-800 text-white font-bold py-3.5 rounded-2xl active:scale-95 transition-all shadow-sm">
              Enroll Now (Kharif 2025) →
            </button>
          </>
        )}

        {step === 'apply' && (
          <>
            <h2 className="text-stone-800 font-bold">PMFBY Enrollment Form</h2>
            {['Farmer Name', 'Aadhaar Number', 'Land Survey Number', 'Crop Name', 'Sown Area (Acres)', 'Bank Account Number'].map(field => (
              <div key={field}>
                <label className="text-stone-600 text-xs font-bold block mb-1">{field}</label>
                <input type="text" placeholder={`Enter ${field.toLowerCase()}`} className={inputClass} />
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={() => setStep('info')} className="flex-1 bg-stone-200 text-stone-700 font-bold py-3 rounded-2xl active:scale-95 transition-all">← Back</button>
              <button onClick={() => setStep('success')} className="flex-1 bg-primary-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all">Submit ✅</button>
            </div>
          </>
        )}

        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl shadow-sm">🛡️</div>
            <h2 className="text-stone-800 font-black text-2xl mb-2">Enrolled Successfully!</h2>
            <p className="text-stone-500 text-sm mb-4">Your crop insurance enrollment has been submitted</p>
            <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 mb-6">
              <p className="text-stone-500 text-xs">Policy Reference</p>
              <p className="text-crimson-700 font-mono font-black">TN-PMFBY-2025-{Date.now().toString().slice(-7)}</p>
            </div>
            <button onClick={() => { setStep('info'); onBack(); }} className="w-full bg-primary-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all">Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CropInsurancePage;
