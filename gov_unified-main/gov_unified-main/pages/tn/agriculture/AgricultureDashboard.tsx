import React from 'react';
import { MARKET_PRICES, CROP_ADVISORIES } from '../../../data/tnMinistriesData';

interface AgricultureDashboardProps {
  onBack: () => void;
  onNavigate: (section: string) => void;
}

const AGRI_MODULES = [
  { id: 'advisory', icon: '📋', label: 'Crop Advisory', color: 'from-crimson-700 to-crimson-900', desc: 'Daily TNAU expert advice' },
  { id: 'disease', icon: '🔬', label: 'AI Disease Detection', color: 'from-red-700 to-rose-900', desc: 'Scan leaf with camera' },
  { id: 'soil', icon: '🌍', label: 'Soil Health Card', color: 'from-amber-700 to-amber-900', desc: 'Testing & nutrients' },
  { id: 'weather', icon: '🌤️', label: 'Weather Forecast', color: 'from-sky-700 to-blue-900', desc: 'District predictions' },
  { id: 'irrigation', icon: '💧', label: 'Smart Irrigation', color: 'from-blue-700 to-cyan-900', desc: 'Water management' },
  { id: 'subsidies', icon: '🎁', label: 'Government Subsidies', color: 'from-purple-700 to-indigo-900', desc: 'Input & scheme aid' },
  { id: 'fertilizer', icon: '🧪', label: 'Fertilizer Guide', color: 'from-teal-700 to-crimson-900', desc: 'Dosage & prices' },
  { id: 'seeds', icon: '🌱', label: 'Certified Seeds', color: 'from-crimson-700 to-crimson-900', desc: 'High-yield varieties' },
  { id: 'market', icon: '📈', label: 'APMC Market Prices', color: 'from-orange-700 to-amber-900', desc: 'Live mandi rates' },
  { id: 'farmer-reg', icon: '👨‍🌾', label: 'Farmer Register', color: 'from-indigo-700 to-purple-900', desc: 'Farmer ID & profile' },
  { id: 'insurance', icon: '🛡️', label: 'PMFBY Crop Insurance', color: 'from-cyan-700 to-blue-900', desc: 'Enrollment & claims' },
  { id: 'loan', icon: '🏦', label: 'Loan & Credit Aid', color: 'from-yellow-700 to-amber-900', desc: 'KCC & zero-interest' },
  { id: 'forum', icon: '💬', label: 'Farmer Community', color: 'from-rose-700 to-pink-900', desc: 'Ask & discuss' },
  { id: 'yield', icon: '📊', label: 'Yield Predictor', color: 'from-violet-700 to-purple-900', desc: 'AI forecast model' },
  { id: 'ai-assistant', icon: '🤖', label: 'Agri AI Assistant', color: 'from-crimson-700 to-teal-900', desc: 'Ask in Tamil or English' },
];

const AgricultureDashboard: React.FC<AgricultureDashboardProps> = ({ onBack, onNavigate }) => {
  const topPrices = MARKET_PRICES.slice(0, 4);
  const todayAdvisory = CROP_ADVISORIES[0];

  return (
    <div className="min-h-full w-full bg-stone-50 pb-16 animate-page-enter">
      {/* Full-Screen Hero Header */}
      <div className="w-full bg-gradient-to-br from-crimson-950 via-crimson-900 to-crimson-900 px-4 md:px-8 lg:px-12 pt-8 pb-16 relative overflow-hidden shadow-md">
        <div className="w-full max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <button onClick={onBack}
              className="w-12 h-12 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 active:scale-95 transition-all shadow-sm">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-white font-black text-2xl md:text-3xl tracking-tight">Agriculture & Farmer Welfare Hub</h1>
              <p className="text-amber-400 text-sm font-semibold">வேளாண்மை மற்றும் விவசாயிகள் நலத் துறை • Tamil Nadu</p>
            </div>
          </div>

          {/* Key Agriculture Numbers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl">
            {[
              { num: '52 Lakh+', label: 'Registered Farmers' },
              { num: '25+', label: 'Agri Schemes' },
              { num: '38', label: 'Districts Covered' },
              { num: '100%', label: 'Direct Benefit Transfer' },
            ].map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 text-center">
                <p className="font-black text-xl md:text-2xl text-white leading-none">{stat.num}</p>
                <p className="text-xs text-stone-300 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Full-Screen Layout */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 -mt-8 relative z-20 space-y-8">

        {/* Today's Advisory Banner */}
        {todayAdvisory && (
          <div className="bg-white border border-amber-300/80 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
                <span className="text-amber-800 font-bold text-xs uppercase tracking-wider bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Today's TNAU Advisory — {todayAdvisory.crop}
                </span>
              </div>
              <p className="text-stone-900 text-base font-medium leading-relaxed">{todayAdvisory.advisory}</p>
              {todayAdvisory.advisoryTA && (
                <p className="text-amber-700 text-xs font-semibold mt-1">{todayAdvisory.advisoryTA}</p>
              )}
            </div>

            <button
              onClick={() => onNavigate('advisory')}
              className="bg-primary-800 hover:bg-crimson-900 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all shadow-sm flex items-center justify-center gap-1.5 flex-shrink-0"
            >
              Read Advisory <span className="text-base">→</span>
            </button>
          </div>
        )}

        {/* Live Mandi Market Prices Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-black text-stone-900 text-xl tracking-tight">Today's APMC Mandi Prices</h2>
              <p className="text-stone-500 text-xs">Live commodity prices across Tamil Nadu markets</p>
            </div>
            <button onClick={() => onNavigate('market')} className="text-sm font-bold text-crimson-800 hover:underline">
              View All Commodity Rates →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {topPrices.map(price => (
              <div key={price.id} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm hover:shadow-md transition-all">
                <p className="font-bold text-stone-900 text-base">{price.commodity}</p>
                <p className="text-stone-400 text-xs mt-0.5">{price.market}, {price.district}</p>
                <p className="text-crimson-800 font-black text-2xl mt-3">₹{price.modalPrice}</p>
                <p className="text-stone-400 text-xs">per {price.unit}</p>
                <div className="flex items-center gap-1 mt-2">
                  <span>{price.trend === 'Up' ? '🔺' : price.trend === 'Down' ? '🔻' : '➡️'}</span>
                  <span className={`text-xs font-bold ${price.trend === 'Up' ? 'text-crimson-700' : price.trend === 'Down' ? 'text-red-600' : 'text-stone-400'}`}>
                    {price.changePercent !== undefined ? `${price.changePercent > 0 ? '+' : ''}${price.changePercent}%` : 'Stable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Agriculture Services Responsive Grid */}
        <div>
          <div className="mb-4">
            <h2 className="font-black text-stone-900 text-xl tracking-tight">Agriculture Digital Services</h2>
            <p className="text-stone-500 text-xs">Comprehensive toolset for Tamil Nadu farmers</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {AGRI_MODULES.map(module => (
              <button
                key={module.id}
                onClick={() => onNavigate(module.id)}
                className={`bg-gradient-to-br ${module.color} text-white rounded-3xl p-5 border border-white/10 shadow-md hover:shadow-xl hover:-translate-y-1 active:scale-95 transition-all duration-300 flex flex-col justify-between group text-left`}
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">
                  {module.icon}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm leading-tight group-hover:text-amber-200 transition-colors">{module.label}</h3>
                  <p className="text-white/70 text-[11px] mt-1 line-clamp-2">{module.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AgricultureDashboard;
