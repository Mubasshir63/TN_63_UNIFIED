import React, { useState } from 'react';

const LoanAssistancePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const LOANS = [
    { name: 'Kisan Credit Card (KCC)', provider: 'All Nationalized Banks / Cooperative Banks', rate: '4-7%', limit: 'Up to ₹3 Lakh', purpose: 'Working capital for crop cultivation', documents: ['Land Records', 'Aadhaar', 'Bank Account', '2 passport photos'], processingTime: '7-14 days' },
    { name: 'Short-Term Crop Loan', provider: 'Primary Agriculture Cooperative Societies', rate: '0% (subvented)', limit: 'Up to ₹3 Lakh', purpose: 'Seasonal crop loan at 0% interest with timely repayment', documents: ['Patta', 'Aadhaar', 'Farmer ID', 'Bank Account'], processingTime: '5-7 days' },
    { name: 'Agricultural Term Loan', provider: 'Nationalized Banks / NABARD', rate: '7-9%', limit: '₹3L – ₹50L', purpose: 'Land development, equipment, orchard development', documents: ['Land Documents', 'Income Certificate', 'Project Report', 'Aadhaar'], processingTime: '21-30 days' },
    { name: 'Farm Mechanization Loan', provider: 'All Scheduled Banks', rate: '7-8%', limit: 'Up to ₹25 Lakh', purpose: 'Tractors, harvesters, irrigation equipment', documents: ['Land Records', 'Quotation from dealer', 'Aadhaar', 'Income proof'], processingTime: '14-21 days' },
    { name: 'Horticulture Loan (NHM)', provider: 'Commercial Banks', rate: '6-8%', limit: 'Up to ₹10 Lakh', purpose: 'Plantation, greenhouse, drip irrigation', documents: ['Land ownership proof', 'Project plan', 'Aadhaar', 'Bank statement'], processingTime: '21 days' },
  ];
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-amber-800 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative flex items-center gap-3">
          <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="text-white font-black text-xl">Agricultural Loan Assistance</h1>
            <p className="text-amber-300 text-xs font-semibold">Credit & finance for farmers • Tamil Nadu</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-3 text-xs text-stone-700">
          💡 Repay crop loans before <span className="font-bold">March 31</span> to get <span className="font-bold text-crimson-700">0% interest</span> under interest subvention scheme
        </div>

        {LOANS.map((loan, i) => (
          <div key={i} className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <button onClick={() => setSelected(selected === i ? null : i)} className="w-full p-4 text-left">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-stone-800 font-bold text-sm">{loan.name}</p>
                  <p className="text-stone-500 text-xs mt-0.5">{loan.provider}</p>
                </div>
                <div className="text-right ml-3">
                  <p className="text-crimson-700 font-black">{loan.rate}</p>
                  <p className="text-stone-400 text-xs">interest</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">{loan.limit}</span>
                <span className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">{loan.processingTime}</span>
              </div>
            </button>
            {selected === i && (
              <div className="px-4 pb-4 space-y-3 border-t border-stone-100">
                <p className="text-stone-600 text-sm mt-3"><span className="text-stone-700 font-bold">Purpose:</span> {loan.purpose}</p>
                <div>
                  <p className="text-stone-500 text-xs font-bold mb-2">📋 Documents Required</p>
                  <div className="flex flex-wrap gap-1">
                    {loan.documents.map(d => <span key={d} className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">{d}</span>)}
                  </div>
                </div>
                <button className="w-full bg-primary-700 hover:bg-primary-800 text-white font-bold py-2.5 rounded-xl active:scale-95 transition-all text-sm">
                  Apply at Nearest Bank →
                </button>
              </div>
            )}
          </div>
        ))}

        <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm text-center">
          <p className="text-stone-800 font-bold mb-1">📞 NABARD Helpline</p>
          <p className="text-crimson-700 font-black text-xl">1800-22-2636</p>
          <p className="text-stone-400 text-xs">For loan guidance and farmer finance queries</p>
        </div>
      </div>
    </div>
  );
};

export default LoanAssistancePage;
