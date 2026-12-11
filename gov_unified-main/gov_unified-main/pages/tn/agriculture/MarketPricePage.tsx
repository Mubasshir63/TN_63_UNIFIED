import React, { useState } from 'react';
import { MARKET_PRICES } from '../../../data/tnMinistriesData';

interface MarketPricePageProps { onBack: () => void; }

const MarketPricePage: React.FC<MarketPricePageProps> = ({ onBack }) => {
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('All');
  const districts = ['All', ...new Set(MARKET_PRICES.map(p => p.district))];
  const filtered = MARKET_PRICES.filter(p => {
    const matchSearch = !search || p.commodity.toLowerCase().includes(search.toLowerCase());
    const matchDistrict = district === 'All' || p.district === district;
    return matchSearch && matchDistrict;
  });

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-crimson-700 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-white font-black text-xl">Mandi Market Prices</h1>
              <p className="text-amber-400 text-xs font-semibold">Live APMC rates • {new Date().toLocaleDateString('en-IN')}</p>
            </div>
          </div>
          {/* Search in hero */}
          <div className="relative mb-3">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search commodity..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/15 backdrop-blur-sm text-white placeholder-white/50 text-sm rounded-2xl pl-11 pr-4 py-3 border border-white/20 focus:outline-none focus:border-white/50" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {districts.map(d => (
              <button key={d} onClick={() => setDistrict(d)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${district === d ? 'bg-white text-crimson-800' : 'bg-white/15 text-white/80'}`}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {filtered.map(price => (
          <div key={price.id} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-stone-800 font-bold">{price.commodity}</p>
                {price.commodityTA && <p className="text-amber-600 text-xs">{price.commodityTA}</p>}
                <p className="text-stone-400 text-xs mt-0.5">{price.market}, {price.district}</p>
              </div>
              <div className="flex items-center gap-1">
                <span>{price.trend === 'Up' ? '🔺' : price.trend === 'Down' ? '🔻' : '➡️'}</span>
                <span className={`text-xs font-bold ${price.trend === 'Up' ? 'text-crimson-700' : price.trend === 'Down' ? 'text-red-600' : 'text-stone-400'}`}>
                  {price.changePercent !== undefined ? `${price.changePercent > 0 ? '+' : ''}${price.changePercent}%` : 'Stable'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-stone-50 border border-stone-100 rounded-xl p-2 text-center">
                <p className="text-crimson-700 font-black text-sm">₹{price.minPrice}</p>
                <p className="text-stone-400 text-xs">Min</p>
              </div>
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-2 text-center">
                <p className="text-crimson-800 font-black text-sm">₹{price.modalPrice}</p>
                <p className="text-stone-400 text-xs">Modal</p>
              </div>
              <div className="bg-stone-50 border border-stone-100 rounded-xl p-2 text-center">
                <p className="text-red-600 font-black text-sm">₹{price.maxPrice}</p>
                <p className="text-stone-400 text-xs">Max</p>
              </div>
            </div>
            <p className="text-stone-400 text-xs mt-2 text-right">per {price.unit}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketPricePage;
