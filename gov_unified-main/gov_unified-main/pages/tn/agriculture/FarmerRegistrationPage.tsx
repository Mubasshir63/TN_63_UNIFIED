import React, { useState } from 'react';

const DISTRICTS = ['Ariyalur','Chengalpattu','Chennai','Coimbatore','Cuddalore','Dharmapuri','Dindigul','Erode','Kallakurichi','Kancheepuram','Kanyakumari','Karur','Krishnagiri','Madurai','Mayiladuthurai','Nagapattinam','Namakkal','Nilgiris','Perambalur','Pudukkottai','Ramanathapuram','Ranipet','Salem','Sivaganga','Tenkasi','Thanjavur','Theni','Thoothukudi','Tiruchirappalli','Tirunelveli','Tirupathur','Tiruppur','Tiruvallur','Tiruvannamalai','Tiruvarur','Vellore','Viluppuram','Virudhunagar'];
const SOIL_TYPES = ['Red Soil', 'Black Cotton Soil', 'Alluvial Soil', 'Sandy Soil', 'Clay Soil', 'Laterite Soil'];
const IRRIGATION_TYPES = ['Canal', 'Borewell', 'Rainfed', 'Tank'];
const COMMON_CROPS = ['Paddy', 'Sugarcane', 'Cotton', 'Groundnut', 'Tomato', 'Banana', 'Coconut', 'Maize', 'Turmeric', 'Jasmine'];

const inputClass = "w-full bg-white text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors";
const selectClass = "w-full bg-white text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors";

const FarmerRegistrationPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ name: '', phone: '', aadhaar: '', district: '', taluk: '', village: '', landHolding: '', soilType: '', irrigationType: '', crops: [] as string[], bankAccount: '', ifscCode: '' });
  const [submitted, setSubmitted] = useState(false);

  const update = (field: string, value: any) => setFormData(p => ({ ...p, [field]: value }));
  const toggleCrop = (crop: string) => setFormData(p => ({ ...p, crops: p.crops.includes(crop) ? p.crops.filter(c => c !== crop) : [...p.crops, crop] }));

  if (submitted) {
    const refNo = 'TN-FARMER-' + Date.now().toString().slice(-8);
    return (
      <div className="min-h-full bg-stone-50 flex items-center justify-center px-4 animate-page-enter">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl shadow-sm">✅</div>
          <h2 className="text-stone-800 font-black text-2xl mb-2">Registration Successful!</h2>
          <p className="text-stone-500 text-sm mb-4">Your farmer profile has been submitted for verification</p>
          <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 mb-6">
            <p className="text-stone-500 text-xs">Reference Number</p>
            <p className="text-crimson-700 font-mono font-black text-lg">{refNo}</p>
          </div>
          <p className="text-stone-400 text-xs mb-6">Farmer ID card issued within 21 working days at your district agriculture office</p>
          <button onClick={onBack} className="w-full bg-primary-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all">Back to Agriculture Hub</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-indigo-800 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-5">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Farmer Registration</h1>
              <p className="text-amber-400 text-xs font-semibold">TN Agriculture Department • Farmer ID Card</p>
            </div>
          </div>
          {/* Progress */}
          <div className="flex gap-1 mb-2">
            {[1, 2, 3].map(s => (
              <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${s <= step ? 'bg-white' : 'bg-white/25'}`} />
            ))}
          </div>
          <p className="text-white/60 text-xs">Step {step} of 3</p>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {step === 1 && (
          <>
            <h2 className="text-stone-800 font-bold">Personal Information</h2>
            {[{ label: 'Full Name', field: 'name', placeholder: 'As per Aadhaar', type: 'text' }, { label: 'Mobile Number', field: 'phone', placeholder: '10-digit mobile number', type: 'tel' }, { label: 'Aadhaar Number', field: 'aadhaar', placeholder: '12-digit Aadhaar', type: 'text' }].map(f => (
              <div key={f.field}>
                <label className="text-stone-600 text-xs font-bold block mb-1">{f.label}</label>
                <input type={f.type} placeholder={f.placeholder} value={(formData as any)[f.field]} onChange={e => update(f.field, e.target.value)} className={inputClass} />
              </div>
            ))}
            <div>
              <label className="text-stone-600 text-xs font-bold block mb-1">District</label>
              <select value={formData.district} onChange={e => update('district', e.target.value)} className={selectClass}>
                <option value="">Select District</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            {[{ label: 'Taluk', field: 'taluk', placeholder: 'Taluk name' }, { label: 'Village', field: 'village', placeholder: 'Village / Town name' }].map(f => (
              <div key={f.field}>
                <label className="text-stone-600 text-xs font-bold block mb-1">{f.label}</label>
                <input type="text" placeholder={f.placeholder} value={(formData as any)[f.field]} onChange={e => update(f.field, e.target.value)} className={inputClass} />
              </div>
            ))}
            <button onClick={() => setStep(2)} className="w-full bg-primary-700 hover:bg-primary-800 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all shadow-sm">Continue →</button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-stone-800 font-bold">Land & Farming Details</h2>
            <div>
              <label className="text-stone-600 text-xs font-bold block mb-1">Land Holding (in Acres)</label>
              <input type="number" placeholder="e.g., 2.5" value={formData.landHolding} onChange={e => update('landHolding', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-stone-600 text-xs font-bold block mb-2">Soil Type</label>
              <div className="flex flex-wrap gap-2">
                {SOIL_TYPES.map(s => (
                  <button key={s} onClick={() => update('soilType', s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${formData.soilType === s ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-600'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-stone-600 text-xs font-bold block mb-2">Irrigation Type</label>
              <div className="flex flex-wrap gap-2">
                {IRRIGATION_TYPES.map(t => (
                  <button key={t} onClick={() => update('irrigationType', t)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${formData.irrigationType === t ? 'bg-primary-700 text-white' : 'bg-stone-100 text-stone-600'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-stone-600 text-xs font-bold block mb-2">Crops Grown</label>
              <div className="flex flex-wrap gap-2">
                {COMMON_CROPS.map(c => (
                  <button key={c} onClick={() => toggleCrop(c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${formData.crops.includes(c) ? 'bg-primary-700 text-white' : 'bg-stone-100 text-stone-600'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 bg-stone-200 text-stone-700 font-bold py-3 rounded-2xl active:scale-95 transition-all">← Back</button>
              <button onClick={() => setStep(3)} className="flex-1 bg-primary-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all">Continue →</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-stone-800 font-bold">Bank Account Details</h2>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-800">
              ⚠️ Bank account required for direct benefit transfer of government subsidies and schemes
            </div>
            {[{ label: 'Bank Account Number', field: 'bankAccount', placeholder: 'Account number' }, { label: 'IFSC Code', field: 'ifscCode', placeholder: 'e.g., SBIN0001234' }].map(f => (
              <div key={f.field}>
                <label className="text-stone-600 text-xs font-bold block mb-1">{f.label}</label>
                <input type="text" placeholder={f.placeholder} value={(formData as any)[f.field]} onChange={e => update(f.field, e.target.value)} className={`${inputClass} font-mono`} />
              </div>
            ))}
            <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
              <h3 className="text-stone-800 font-bold text-sm mb-3">Registration Summary</h3>
              <div className="space-y-1.5 text-xs text-stone-500">
                <p>👤 Name: <span className="text-stone-800 font-medium">{formData.name || '—'}</span></p>
                <p>📱 Phone: <span className="text-stone-800 font-medium">{formData.phone || '—'}</span></p>
                <p>📍 Location: <span className="text-stone-800 font-medium">{[formData.village, formData.taluk, formData.district].filter(Boolean).join(', ') || '—'}</span></p>
                <p>🌾 Land: <span className="text-stone-800 font-medium">{formData.landHolding ? `${formData.landHolding} acres` : '—'}</span></p>
                <p>🌱 Crops: <span className="text-stone-800 font-medium">{formData.crops.join(', ') || '—'}</span></p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 bg-stone-200 text-stone-700 font-bold py-3 rounded-2xl active:scale-95 transition-all">← Back</button>
              <button onClick={() => setSubmitted(true)} className="flex-1 bg-primary-700 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all">✅ Submit</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FarmerRegistrationPage;
