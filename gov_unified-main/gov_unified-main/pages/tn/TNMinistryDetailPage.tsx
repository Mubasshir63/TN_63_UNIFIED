import { EmojiIcon } from '../../components/icons/EmojiIcon';
import React, { useState } from 'react';
import { TN_MINISTRIES, TN_FEATURED_SCHEMES } from '../../data/tnMinistriesData';

interface TNMinistryDetailPageProps {
  ministryId: string;
  onBack: () => void;
  onApplyScheme: (schemeId: string) => void;
}

const TNMinistryDetailPage: React.FC<TNMinistryDetailPageProps> = ({ ministryId, onBack, onApplyScheme }) => {
  const [activeTab, setActiveTab] = useState<'services' | 'schemes' | 'about'>('services');
  const ministry = TN_MINISTRIES.find(m => m.id === ministryId);
  const schemes = TN_FEATURED_SCHEMES.filter(s => s.ministryId === ministryId);

  if (!ministry) return (
    <div className="min-h-full w-full bg-stone-50 flex items-center justify-center p-8">
      <div className="text-center bg-white rounded-3xl p-8 border border-stone-200 shadow-sm max-w-md">
        <p className="text-5xl mb-4">🏛️</p>
        <p className="text-stone-700 font-bold text-lg">Ministry Record Not Found</p>
        <button onClick={onBack} className="mt-4 text-crimson-800 font-bold text-sm hover:underline">← Return to Departments</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-full w-full bg-stone-50 pb-16 animate-page-enter">
      {/* Full-Screen Hero Header */}
      <div className={`bg-gradient-to-br ${ministry.color} text-white px-4 md:px-8 lg:px-12 pt-8 pb-16 relative overflow-hidden shadow-md`}>
        <div className="w-full max-w-7xl mx-auto relative z-10">
          <button onClick={onBack}
            className="w-12 h-12 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 active:scale-95 transition-all shadow-sm mb-6">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="w-20 h-20 bg-white/15 backdrop-blur-md rounded-3xl flex items-center justify-center text-4xl shadow-inner border border-white/20 flex-shrink-0">
                <EmojiIcon emoji={ministry.icon} className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-white font-black text-2xl md:text-4xl tracking-tight leading-tight">{ministry.name}</h1>
                <p className="text-amber-300 text-base font-semibold mt-1">{ministry.nameTA}</p>
                <p className="text-white/70 text-xs mt-1">Government of Tamil Nadu Department</p>
              </div>
            </div>

            <div className="flex gap-4 bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-3xl">
              <div className="text-center px-4">
                <p className="text-white font-black text-2xl md:text-3xl">{ministry.activeSchemesCount}</p>
                <p className="text-white/70 text-xs mt-0.5">Active Schemes</p>
              </div>
              <div className="w-px bg-white/20" />
              <div className="text-center px-4">
                <p className="text-white font-black text-2xl md:text-3xl">{ministry.services.length}</p>
                <p className="text-white/70 text-xs mt-0.5">Online Services</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Full-Screen Layout */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 -mt-8 relative z-20 space-y-6">

        {/* Tab Controls */}
        <div className="bg-white rounded-3xl p-2 border border-stone-200/80 shadow-sm flex gap-2">
          {(['services', 'schemes', 'about'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 rounded-2xl text-xs sm:text-sm font-bold capitalize transition-all ${
                activeTab === tab ? 'bg-primary-800 text-white shadow-md' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}>
              {tab === 'services' ? `Services (${ministry.services.length})` : tab === 'schemes' ? `Welfare Schemes (${schemes.length})` : 'Department Info'}
            </button>
          ))}
        </div>

        {/* SERVICES TAB */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ministry.services.map(service => (
              <div key={service.id} className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-4 mb-3">
                    <div className={`w-14 h-14 bg-gradient-to-br ${ministry.color} text-white rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm`}>
                      <EmojiIcon emoji={service.icon} className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-bold text-stone-900 text-base">{service.name}</h3>
                      <p className="text-stone-500 text-xs mt-1 leading-relaxed">{service.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-stone-500 my-3">
                    {service.processingDays && <span className="bg-stone-100 px-3 py-1 rounded-lg">⏱️ Processing: {service.processingDays} Days</span>}
                    {service.fee !== undefined && <span className="bg-stone-100 px-3 py-1 rounded-lg">💰 Fee: {service.fee === 0 ? 'Free' : `₹${service.fee}`}</span>}
                    {service.applyOnline && <span className="bg-brand-100 text-crimson-800 px-3 py-1 rounded-lg font-bold">✅ Online Application Available</span>}
                  </div>

                  {service.documents && service.documents.length > 0 && (
                    <div className="mt-2">
                      <p className="text-[11px] font-bold text-stone-400 uppercase mb-1">Required Documents</p>
                      <div className="flex flex-wrap gap-1">
                        {service.documents.map((doc, i) => (
                          <span key={i} className="text-xs bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-md font-medium">{doc}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {service.applyOnline && (
                  <button className="w-full mt-4 bg-primary-800 hover:bg-crimson-900 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs shadow-sm">
                    Apply Online Now →
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* SCHEMES TAB */}
        {activeTab === 'schemes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemes.length === 0 && (
              <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-stone-200">
                <p className="text-stone-500 text-base">Scheme listings for this department will be published shortly.</p>
              </div>
            )}
            {schemes.map(scheme => (
              <div key={scheme.id} className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-base">{scheme.title}</h3>
                  {scheme.titleTA && <p className="text-amber-700 text-xs font-semibold mt-0.5">{scheme.titleTA}</p>}
                  <p className="text-stone-600 text-xs mt-2 leading-relaxed">{scheme.description}</p>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {scheme.benefits.map((b, i) => (
                      <span key={i} className="text-xs bg-brand-100 text-crimson-800 px-2.5 py-1 rounded-lg font-medium">{b}</span>
                    ))}
                  </div>
                </div>

                <button onClick={() => onApplyScheme(scheme.id)}
                  className="w-full mt-5 bg-primary-800 hover:bg-crimson-900 text-white font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs shadow-sm">
                  Apply for Scheme →
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ABOUT TAB */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm">
              <h3 className="font-bold text-stone-900 text-base mb-3">About Department</h3>
              <p className="text-stone-600 text-sm leading-relaxed">{ministry.description}</p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm space-y-4">
              <h3 className="font-bold text-stone-900 text-base">Contact Information</h3>
              <div className="space-y-3 text-sm">
                {ministry.contactPhone && <div className="flex items-center gap-3"><span className="text-xl">📞</span><span className="text-stone-700 font-medium">{ministry.contactPhone}</span></div>}
                {ministry.contactEmail && <div className="flex items-center gap-3"><span className="text-xl">📧</span><span className="text-stone-700 font-medium">{ministry.contactEmail}</span></div>}
                {ministry.website && <div className="flex items-center gap-3"><span className="text-xl">🌐</span><span className="text-crimson-800 font-bold">{ministry.website}</span></div>}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default TNMinistryDetailPage;
