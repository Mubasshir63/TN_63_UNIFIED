import { EmojiIcon } from '../../components/icons/EmojiIcon';
import React, { useState, useContext } from 'react';
import { TN_MINISTRIES, TN_FEATURED_SCHEMES } from '../../data/tnMinistriesData';
import type { TNMinistryCategory, TNApplication } from '../../types';
import { Page } from '../../types';
import { UserContext } from '../../contexts/UserContext';

interface TNDashboardPageProps {
  setCurrentPage: (page: Page) => void;
  navigateToTNSection: (section: string, ministryId?: string) => void;
  onOpenAIAssistant: () => void;
}

// Crisp Vector SVG Icons
const Icons = {
  Ministry: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-5a2 2 0 012-2h2a2 2 0 012 2v5m-4 0h4" />
    </svg>
  ),
  Agriculture: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  Scheme: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  Track: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  AI: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  Notice: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  ),
  Search: () => (
    <svg className="w-5 h-5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Phone: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  ),
  Sparkles: () => (
    <svg className="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
};

const FLAGSHIP_INITIATIVES = [
  {
    id: 'kmut',
    title: 'Kalaignar Magalir Urimai Thogai',
    titleTA: 'கலைஞர் மகளிர் உரிமைத் தொகை',
    benefit: '₹1,000 / month',
    desc: 'Direct financial assistance for 1.15 Crore women heads of households in Tamil Nadu',
    badge: 'Flagship Welfare',
    bg: 'from-crimson-900 via-crimson-900 to-teal-950',
    accent: 'text-amber-300',
  },
  {
    id: 'pudhumai',
    title: 'Pudhumai Penn & Tamil Pudhalvan',
    titleTA: 'புதுமைப் பெண் & தமிழ் புதல்வன்',
    benefit: '₹1,000 / month',
    desc: 'Monthly higher education financial aid for government school students',
    badge: 'Education Support',
    bg: 'from-crimson-950 via-teal-900 to-crimson-900',
    accent: 'text-brand-300',
  },
  {
    id: 'naan',
    title: 'Naan Mudhalvan Skill Scheme',
    titleTA: 'நான் முதல்வன் திட்டம்',
    benefit: 'Free Skill & Placement',
    desc: 'Empowering 10 Lakh+ youth annually with tech certifications & jobs',
    badge: 'Youth & Jobs',
    bg: 'from-teal-900 via-crimson-950 to-crimson-950',
    accent: 'text-amber-300',
  },
  {
    id: 'maruthuvam',
    title: 'Makkalai Thedi Maruthuvam',
    titleTA: 'மக்களைத் தேடி மருத்துவம்',
    benefit: 'Doorstep Healthcare',
    desc: 'Free doorstep screening and treatment for non-communicable diseases',
    badge: 'Public Health',
    bg: 'from-crimson-900 via-crimson-900 to-teal-900',
    accent: 'text-teal-300',
  },
];

const QUICK_ACTIONS = [
  { id: 'ministries', label: 'All Ministries', desc: '34 State Departments', icon: Icons.Ministry, bg: 'bg-primary-700' },
  { id: 'agriculture', label: 'Agriculture Hub', desc: 'Crop, Soil & Mandi Rates', icon: Icons.Agriculture, bg: 'bg-primary-700' },
  { id: 'schemes', label: 'Welfare Schemes', desc: '248+ Active Schemes', icon: Icons.Scheme, bg: 'bg-teal-700' },
  { id: 'track', label: 'Track Application', desc: 'Real-time Status Check', icon: Icons.Track, bg: 'bg-stone-800' },
  { id: 'ai', label: 'Agri & Gov AI', desc: '24/7 Smart Assistant', icon: Icons.AI, bg: 'bg-amber-700' },
  { id: 'announcements', label: 'Official Notices', desc: 'Government Bulletins', icon: Icons.Notice, bg: 'bg-primary-800' },
];

const MOCK_ANNOUNCEMENTS = [
  { id: '1', title: 'PM-KISAN 18th Installment Disbursed', body: '₹2,000 credited directly to 1.2 crore registered farmer accounts in Tamil Nadu.', date: '2025-07-20', type: 'Scheme', priority: 'High' as const },
  { id: '2', title: 'CMCHIS Hospitalization Cap Enhanced to ₹5 Lakh', body: 'Chief Minister announces enhanced cashless health insurance coverage across all empanelled hospitals.', date: '2025-07-18', type: 'Policy', priority: 'Urgent' as const },
  { id: '3', title: 'Kharif Crop Protection Advisory by TNAU', body: 'Comprehensive pest management and fertilizer schedule released for Paddy & Sugarcane.', date: '2025-07-15', type: 'Alert', priority: 'Normal' as const },
];

const MOCK_APPLICATIONS: TNApplication[] = [
  { id: 'app1', schemeId: 'cmchis-2025', schemeName: 'CMCHIS Health Card Renewal', ministryName: 'Health & Family Welfare', applicantName: 'Ramesh Kumar', submittedAt: '2025-07-10', status: 'Under Review', referenceNumber: 'TN-HLTH-2025-847293', expectedCompletion: '2025-08-05' },
  { id: 'app2', schemeId: 'pmkisan-2025', schemeName: 'PM-KISAN Farmer Subsidy', ministryName: 'Agriculture & Farmers Welfare', applicantName: 'Ramesh Kumar', submittedAt: '2025-06-22', status: 'Approved', referenceNumber: 'TN-AGRI-2025-331047' },
];

const HELPLINES = [
  { title: 'CM Helpline', number: '1100', subtitle: 'Grievance & Public Support' },
  { title: 'Farmer Support', number: '1800-180-1551', subtitle: 'TNAU Agri Advisory' },
  { title: 'Women Helpline', number: '181', subtitle: '24/7 Safety & Counseling' },
  { title: 'Medical Emergency', number: '108', subtitle: 'Ambulance Dispatch' },
];

const TNDashboardPage: React.FC<TNDashboardPageProps> = ({ setCurrentPage, navigateToTNSection, onOpenAIAssistant }) => {
  const { user } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState<'overview' | 'schemes' | 'track' | 'announcements'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TNMinistryCategory | 'All'>('All');

  const categories = ['All', ...new Set(TN_MINISTRIES.map(m => m.category))] as const;

  const filteredMinistries = TN_MINISTRIES.filter(m => {
    const matchesSearch = !searchQuery || m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.nameTA.includes(searchQuery);
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredSchemes = TN_FEATURED_SCHEMES.filter(s =>
    !searchQuery || s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-full w-full bg-stone-50 pb-16 animate-page-enter">
      {/* FULL SCREEN HERO HEADER */}
      <div className="w-full bg-gradient-to-br from-crimson-950 via-crimson-900 to-crimson-900 text-white pt-8 pb-20 px-4 md:px-8 lg:px-12 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-7xl mx-auto relative z-10">
          {/* Top Brand & User Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-black text-amber-400 text-2xl shadow-inner flex-shrink-0">
                TN
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-black text-2xl md:text-3xl text-white tracking-tight leading-tight">Tamil Nadu Government Portal</h1>
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-md">
                    <Icons.Sparkles /> Official Portal
                  </span>
                </div>
                <p className="text-amber-400 text-sm font-semibold tracking-wide mt-0.5">தமிழ்நாடு அரசு • வாய்மையே வெல்லும்</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2 rounded-2xl flex items-center gap-3 self-start md:self-auto">
              <div className="w-2.5 h-2.5 bg-brand-400 rounded-full animate-pulse" />
              <div>
                <p className="text-[11px] text-stone-300 leading-none">Citizen Account</p>
                <p className="text-sm font-bold text-white mt-0.5">{user?.name || 'Ramesh Kumar'}</p>
              </div>
            </div>
          </div>

          {/* Hero Search Bar */}
          <div className="relative w-full max-w-3xl mb-8">
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <Icons.Search />
            </div>
            <input
              type="text"
              placeholder="Search across 34 departments, 240+ welfare schemes, or online services..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/15 backdrop-blur-md text-white placeholder-white/50 text-base rounded-2xl pl-12 pr-12 py-4 border border-white/20 focus:outline-none focus:border-amber-400/80 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white text-xs bg-white/15 px-2.5 py-1 rounded-lg transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* Key State Numbers Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl">
            {[
              { num: '34', label: 'State Departments' },
              { num: '248+', label: 'Welfare Schemes' },
              { num: '38', label: 'Districts Covered' },
              { num: '7.2 Crore', label: 'Citizens Served' },
            ].map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 text-center">
                <p className="font-black text-xl md:text-2xl text-white leading-none">{stat.num}</p>
                <p className="text-xs text-stone-300 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FULL SCREEN MAIN CONTAINER */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 -mt-10 relative z-20 space-y-8">

        {/* Quick Actions Responsive Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => action.id === 'ai' ? onOpenAIAssistant() : navigateToTNSection(action.id)}
                className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 text-left flex flex-col justify-between group"
              >
                <div className={`w-11 h-11 ${action.bg} text-white rounded-2xl flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                  <Icon />
                </div>
                <div>
                  <p className="font-bold text-stone-900 text-sm leading-tight group-hover:text-crimson-800 transition-colors">{action.label}</p>
                  <p className="text-xs text-stone-500 mt-1">{action.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Flagship Welfare Initiatives Showcase */}
        {!searchQuery && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-black text-stone-900 text-xl tracking-tight">Flagship State Initiatives</h2>
                <p className="text-stone-500 text-sm">Transformational welfare programs by Government of Tamil Nadu</p>
              </div>
              <button onClick={() => setActiveTab('schemes')} className="text-sm font-bold text-crimson-800 hover:text-crimson-900 flex items-center gap-1">
                View All Schemes <Icons.ArrowRight />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {FLAGSHIP_INITIATIVES.map(item => (
                <div
                  key={item.id}
                  className={`bg-gradient-to-br ${item.bg} text-white rounded-3xl p-5 shadow-lg border border-white/10 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 group`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                        {item.badge}
                      </span>
                      <span className={`text-sm font-black ${item.accent}`}>{item.benefit}</span>
                    </div>

                    <h3 className="font-black text-base text-white leading-snug group-hover:text-amber-200 transition-colors">{item.title}</h3>
                    <p className="text-amber-300/90 text-xs font-semibold mt-1">{item.titleTA}</p>
                    <p className="text-white/70 text-xs mt-2.5 leading-relaxed">{item.desc}</p>
                  </div>

                  <button
                    onClick={() => navigateToTNSection('schemes')}
                    className="mt-5 w-full bg-white/15 hover:bg-white/25 active:scale-95 text-white font-bold text-xs py-2.5 rounded-xl border border-white/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    Check Eligibility & Apply <Icons.ArrowRight />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Navigation Controls */}
        <div className="bg-stone-200/80 p-1.5 rounded-2xl flex flex-wrap sm:flex-nowrap gap-1">
          {[
            { id: 'overview', label: 'Departments Directory' },
            { id: 'schemes', label: 'Welfare Schemes (248+)' },
            { id: 'track', label: 'My Applications & Status' },
            { id: 'announcements', label: 'Official Bulletins' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 px-4 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-800 text-white shadow-md'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: DEPARTMENTS DIRECTORY */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-primary-800 text-white shadow-sm'
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Departments Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMinistries.map(ministry => (
                <div
                  key={ministry.id}
                  onClick={() => navigateToTNSection('ministry', ministry.id)}
                  className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${ministry.color} text-white flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
                        <EmojiIcon emoji={ministry.icon} className="w-7 h-7" />
                      </div>
                      <div className="text-stone-300 group-hover:text-crimson-800 transition-colors">
                        <Icons.ArrowRight />
                      </div>
                    </div>

                    <h3 className="font-bold text-stone-900 text-base leading-tight group-hover:text-crimson-800 transition-colors">{ministry.name}</h3>
                    <p className="text-amber-700 text-xs font-semibold mt-0.5">{ministry.nameTA}</p>
                    <p className="text-stone-500 text-xs mt-2 leading-relaxed line-clamp-2">{ministry.description}</p>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-stone-100">
                    <span className="text-xs font-bold bg-brand-100 text-crimson-800 px-2.5 py-1 rounded-lg border border-brand-200">
                      {ministry.activeSchemesCount} Active Schemes
                    </span>
                    <span className="text-xs font-semibold bg-stone-100 text-stone-600 px-2.5 py-1 rounded-lg">
                      {ministry.services.length} Services
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {filteredMinistries.length === 0 && (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm">
                <p className="text-stone-500 text-base">No departments match your search query.</p>
                <button onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }} className="mt-4 text-sm font-bold text-crimson-800 hover:underline">
                  Reset Search Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WELFARE SCHEMES CATALOG */}
        {activeTab === 'schemes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSchemes.map(scheme => (
              <div key={scheme.id} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-bold text-stone-900 text-base">{scheme.title}</h3>
                      {scheme.titleTA && <p className="text-amber-700 text-xs font-semibold">{scheme.titleTA}</p>}
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full flex-shrink-0 ${
                      scheme.status === 'Active' ? 'bg-brand-100 text-crimson-800 border border-brand-200' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {scheme.status}
                    </span>
                  </div>

                  <p className="text-stone-600 text-xs mt-2 leading-relaxed">{scheme.description}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {scheme.benefits.slice(0, 2).map((b, i) => (
                      <span key={i} className="text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded-lg font-medium">
                        {b}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => navigateToTNSection('apply', scheme.id)}
                    className="bg-primary-800 hover:bg-crimson-900 active:scale-95 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 flex-shrink-0"
                  >
                    Apply Online <Icons.ArrowRight />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: MY APPLICATIONS & STATUS */}
        {activeTab === 'track' && (
          <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm space-y-6">
            <div>
              <h3 className="font-black text-stone-900 text-lg">My Application Tracking</h3>
              <p className="text-stone-500 text-xs">Real-time status updates for submitted government services</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {MOCK_APPLICATIONS.map(app => (
                <div key={app.id} className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-stone-900 text-base">{app.schemeName}</p>
                      <p className="text-stone-500 text-xs">{app.ministryName}</p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      app.status === 'Approved' ? 'bg-brand-100 text-crimson-800 border border-brand-200' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {app.status}
                    </span>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-stone-200 my-4 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-stone-400 uppercase font-semibold">Application Reference Number</p>
                      <p className="font-mono font-bold text-crimson-800 text-sm">{app.referenceNumber}</p>
                    </div>
                    <span className="text-xs text-stone-500">Submitted: {app.submittedAt}</span>
                  </div>

                  {/* Progress Pipeline */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-600">
                      <span className="text-crimson-800">1. Submitted</span>
                      <span className="text-crimson-800">2. Verified</span>
                      <span className={app.status === 'Approved' ? 'text-crimson-800' : 'text-amber-700'}>3. Under Review</span>
                      <span className={app.status === 'Approved' ? 'text-crimson-800' : 'text-stone-400'}>4. Approved</span>
                    </div>
                    <div className="h-2.5 bg-stone-200 rounded-full overflow-hidden flex">
                      <div className={`h-full ${app.status === 'Approved' ? 'w-full bg-primary-700' : 'w-3/4 bg-amber-600'} transition-all duration-500`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: OFFICIAL BULLETINS */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MOCK_ANNOUNCEMENTS.map(ann => (
              <div key={ann.id} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                      ann.priority === 'Urgent' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-brand-100 text-crimson-800'
                    }`}>
                      {ann.type} • {ann.priority}
                    </span>
                    <span className="text-xs text-stone-400">{ann.date}</span>
                  </div>

                  <h3 className="font-bold text-stone-900 text-base leading-snug">{ann.title}</h3>
                  <p className="text-stone-600 text-xs mt-2 leading-relaxed">{ann.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Full-Width State Helpline Directory */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold flex-shrink-0">
              <Icons.Phone />
            </div>
            <div>
              <h3 className="font-black text-stone-900 text-lg">State Emergency & Helpline Directory</h3>
              <p className="text-stone-500 text-xs">Toll-free 24/7 direct phone support by Government of Tamil Nadu</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HELPLINES.map((h, i) => (
              <a
                key={i}
                href={`tel:${h.number.replace(/[^0-9]/g, '')}`}
                className="bg-stone-50 hover:bg-brand-50 border border-stone-200 hover:border-brand-300 rounded-2xl p-4 flex items-center justify-between transition-all group shadow-sm hover:shadow-md"
              >
                <div>
                  <p className="font-bold text-stone-900 text-sm group-hover:text-crimson-800 transition-colors">{h.title}</p>
                  <p className="text-xs text-stone-500">{h.subtitle}</p>
                  <p className="font-mono font-black text-crimson-800 text-base mt-1">{h.number}</p>
                </div>
                <div className="w-9 h-9 rounded-2xl bg-primary-800 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                  <Icons.Phone />
                </div>
              </a>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default TNDashboardPage;
