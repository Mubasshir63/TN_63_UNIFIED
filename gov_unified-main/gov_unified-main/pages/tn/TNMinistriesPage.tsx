import { EmojiIcon } from '../../components/icons/EmojiIcon';
import React, { useState } from 'react';
import { TN_MINISTRIES } from '../../data/tnMinistriesData';
import type { TNMinistryCategory } from '../../types';

interface TNMinistriesPageProps {
  onBack: () => void;
  onSelectMinistry: (ministryId: string) => void;
}

const CATEGORIES: TNMinistryCategory[] = [
  'Governance', 'Infrastructure', 'Health & Welfare', 'Education',
  'Agriculture & Environment', 'Economy & Industry', 'Social Services', 'Law & Order',
  'Welfare', 'Employment',
];

const TNMinistriesPage: React.FC<TNMinistriesPageProps> = ({ onBack, onSelectMinistry }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<TNMinistryCategory | 'All'>('All');

  const filtered = TN_MINISTRIES.filter(m => {
    const matchSearch = !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.nameTA.includes(search);
    const matchCat = activeCategory === 'All' || m.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-full w-full bg-stone-50 pb-16 animate-page-enter">
      {/* Full-Screen Hero Header */}
      <div className="w-full bg-gradient-to-br from-crimson-950 via-crimson-900 to-crimson-900 px-4 md:px-8 lg:px-12 pt-8 pb-14 relative overflow-hidden shadow-md">
        <div className="w-full max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <button onClick={onBack}
              className="w-12 h-12 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 active:scale-95 transition-all shadow-sm">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-white font-black text-2xl md:text-3xl tracking-tight">Departments Directory</h1>
              <p className="text-amber-400 text-sm font-semibold">34 State Ministries • Government of Tamil Nadu</p>
            </div>
          </div>

          {/* Full-Width Search Input */}
          <div className="relative max-w-3xl">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search departments, Tamil names, or services..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/15 backdrop-blur-md text-white placeholder-white/50 text-base rounded-2xl pl-12 pr-4 py-4 border border-white/20 focus:outline-none focus:border-amber-400/80 transition-all shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* Main Responsive Layout */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 -mt-6 relative z-20 space-y-6">

        {/* Category Filter Pills */}
        <div className="bg-white rounded-3xl p-3 border border-stone-200/80 shadow-sm flex gap-2 overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveCategory('All')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              activeCategory === 'All' ? 'bg-primary-800 text-white shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}>
            All Categories ({TN_MINISTRIES.length})
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === cat ? 'bg-primary-800 text-white shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Departments Multi-Column Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(ministry => (
            <button
              key={ministry.id}
              onClick={() => onSelectMinistry(ministry.id)}
              className="w-full bg-white rounded-3xl p-5 text-left border border-stone-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${ministry.color} rounded-2xl flex items-center justify-center text-3xl shadow-md group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
                    <EmojiIcon emoji={ministry.icon} className="w-8 h-8" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-stone-100 group-hover:bg-primary-800 group-hover:text-white text-stone-400 flex items-center justify-center transition-all duration-300">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>

                <h3 className="font-bold text-stone-900 text-base leading-tight group-hover:text-crimson-800 transition-colors">{ministry.name}</h3>
                <p className="text-amber-700 text-xs font-semibold mt-0.5">{ministry.nameTA}</p>
                <p className="text-stone-500 text-xs mt-2.5 leading-relaxed line-clamp-3">{ministry.description}</p>
              </div>

              <div className="flex items-center gap-2 mt-5 pt-3 border-t border-stone-100">
                <span className="text-xs font-bold bg-brand-100 text-crimson-800 px-3 py-1 rounded-xl border border-brand-200">
                  {ministry.activeSchemesCount} Schemes
                </span>
                <span className="text-xs font-semibold bg-stone-100 text-stone-600 px-3 py-1 rounded-xl">
                  {ministry.services.length} Services
                </span>
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm">
            <p className="text-stone-500 text-base">No departments match your filter.</p>
            <button onClick={() => { setSearch(''); setActiveCategory('All'); }} className="mt-4 text-sm font-bold text-crimson-800 hover:underline">
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TNMinistriesPage;
