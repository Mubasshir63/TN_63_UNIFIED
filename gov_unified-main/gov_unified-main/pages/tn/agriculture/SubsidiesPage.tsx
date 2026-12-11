import React, { useState } from 'react';
import { AGRI_SUBSIDIES } from '../../../data/tnMinistriesData';
import type { AgriSubsidy } from '../../../types';

interface SubsidiesPageProps { onBack: () => void; }

const SubsidiesPage: React.FC<SubsidiesPageProps> = ({ onBack }) => {
  const [activeFilter, setActiveFilter] = useState<AgriSubsidy['category'] | 'All'>('All');
  const categories: Array<AgriSubsidy['category'] | 'All'> = ['All', 'Seed', 'Fertilizer', 'Equipment', 'Insurance', 'Loan'];
  const filtered = activeFilter === 'All' ? AGRI_SUBSIDIES : AGRI_SUBSIDIES.filter(s => s.category === activeFilter);

  const statusColors = {
    Open: 'bg-brand-100 text-crimson-800',
    Closed: 'bg-red-100 text-red-700',
    Upcoming: 'bg-amber-100 text-amber-800'
  };

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-crimson-700 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Government Subsidies</h1>
              <p className="text-amber-400 text-xs font-semibold">Agricultural input subsidies • Tamil Nadu</p>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveFilter(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${activeFilter === cat ? 'bg-white text-crimson-800' : 'bg-white/15 text-white/80'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {filtered.map(subsidy => (
          <div key={subsidy.id} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <p className="text-stone-800 font-bold text-sm">{subsidy.name}</p>
                {subsidy.nameTA && <p className="text-amber-600 text-xs">{subsidy.nameTA}</p>}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-bold ml-2 ${statusColors[subsidy.status]}`}>{subsidy.status}</span>
            </div>

            <div className="bg-brand-50 border border-brand-100 rounded-xl p-3 my-3">
              {subsidy.percentSubsidy !== undefined && (
                <p className="text-crimson-800 font-black text-2xl">{subsidy.percentSubsidy}% <span className="text-sm font-normal text-stone-500">subsidy</span></p>
              )}
              {subsidy.amount !== undefined && (
                <p className="text-crimson-800 font-black text-2xl">₹{subsidy.amount.toLocaleString('en-IN')} <span className="text-sm font-normal text-stone-500">assistance</span></p>
              )}
            </div>

            <p className="text-stone-500 text-xs mb-2"><span className="text-stone-700 font-bold">Eligibility:</span> {subsidy.eligibility}</p>
            <p className="text-stone-500 text-xs mb-3"><span className="text-stone-700 font-bold">Application Period:</span> {subsidy.applicationPeriod}</p>
            <div>
              <p className="text-stone-500 text-xs font-bold mb-2">📋 Documents Required:</p>
              <div className="flex flex-wrap gap-1">
                {subsidy.documentsRequired.map((doc, i) => (
                  <span key={i} className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">{doc}</span>
                ))}
              </div>
            </div>
            {subsidy.status === 'Open' && (
              <button className="w-full mt-4 bg-primary-700 hover:bg-primary-800 text-white font-bold py-2.5 rounded-xl active:scale-95 transition-all text-sm">
                Apply for Subsidy →
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubsidiesPage;
