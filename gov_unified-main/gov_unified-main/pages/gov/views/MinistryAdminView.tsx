import React, { useState } from 'react';
import { TN_MINISTRIES } from '../../../data/tnMinistriesData';
import { TNMinistry, TNScheme } from '../../../types';

interface MinistryAdminViewProps {
  ministryId?: string;
  onSelectMinistry: (id: string) => void;
  onBackToCommandCenter?: () => void;
}

interface MinistryStoryItem {
  id: string;
  ministryId: string;
  mediaUrl: string;
  caption: string;
  captionTa: string;
  durationSec: number;
  expiresInDays: number;
  createdAt: string;
  viewsCount: number;
}

interface MinistryPostItem {
  id: string;
  ministryId: string;
  title: string;
  titleTa: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  sharesCount: number;
  isImportant: boolean;
  publishedAt: string;
}

interface SchemeApplicationItem {
  id: string;
  applicantName: string;
  applicantPhone: string;
  schemeName: string;
  district: string;
  referenceNumber: string;
  status: 'PENDING' | 'UNDER_VERIFICATION' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  documents: string[];
}

export const MinistryAdminView: React.FC<MinistryAdminViewProps> = ({
  ministryId = 'agri-farmers',
  onSelectMinistry,
  onBackToCommandCenter
}) => {
  const currentMinistry = TN_MINISTRIES.find(m => m.id === ministryId) || TN_MINISTRIES[0];

  const [activeTab, setActiveTab] = useState<'stories' | 'posts' | 'schemes' | 'applications' | 'grievances' | 'analytics'>('applications');

  // Initial Sample Data for Stories
  const [stories, setStories] = useState<MinistryStoryItem[]>([
    {
      id: 'st-1',
      ministryId: currentMinistry.id,
      mediaUrl: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80',
      caption: 'Inaugurating 100% Micro Irrigation Solar Project in Madurai District',
      captionTa: 'மதுரை மாவட்டத்தில் 100% நுண் பாசன திட்ட தொடக்கம்',
      durationSec: 10,
      expiresInDays: 1,
      createdAt: '2 hours ago',
      viewsCount: 1420
    },
    {
      id: 'st-2',
      ministryId: currentMinistry.id,
      mediaUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80',
      caption: 'Free Seed distribution camp active in Thanjavur Mandi',
      captionTa: 'தஞ்சாவூர் சந்தையில் இலவச விதை விநியோக முகாம்',
      durationSec: 7,
      expiresInDays: 2,
      createdAt: '5 hours ago',
      viewsCount: 890
    }
  ]);

  // Initial Sample Posts
  const [posts, setPosts] = useState<MinistryPostItem[]>([
    {
      id: 'post-1',
      ministryId: currentMinistry.id,
      title: 'CM Special Kuruvai Paddy Subsidy Disbursement Started',
      titleTa: 'குறுவை நெல் சாகுபடி மானியத் தொகை விநியோகம் தொடங்கியது',
      content: 'Under the direction of Hon. Chief Minister, direct benefit transfer of ₹2,500/acre for Kuruvai paddy farmers has been initiated for 4.5 Lakh registered farmers.',
      imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
      likesCount: 3420,
      sharesCount: 1120,
      isImportant: true,
      publishedAt: 'Yesterday'
    }
  ]);

  // Initial Applications
  const [applications, setApplications] = useState<SchemeApplicationItem[]>([
    {
      id: 'app-101',
      applicantName: 'Shanmugam R.',
      applicantPhone: '+91 98401 23456',
      schemeName: currentMinistry.services[0]?.name || 'Flagship Subsidy Scheme',
      district: 'Thanjavur',
      referenceNumber: 'TN-AGRI-2026-9814',
      status: 'PENDING',
      submittedAt: 'Today, 09:30 AM',
      documents: ['Aadhaar Card Copy', 'Patta Ownership Document', 'Bank Passbook']
    },
    {
      id: 'app-102',
      applicantName: 'Meenakshi Sundaram',
      applicantPhone: '+91 94432 10987',
      schemeName: currentMinistry.services[1]?.name || 'Capital Grant Scheme',
      district: 'Madurai',
      referenceNumber: 'TN-AGRI-2026-7731',
      status: 'UNDER_VERIFICATION',
      submittedAt: 'Yesterday',
      documents: ['Aadhaar Card Copy', 'Income Certificate', 'Chitta Copy']
    },
    {
      id: 'app-103',
      applicantName: 'Kavitha Periasamy',
      applicantPhone: '+91 97890 54321',
      schemeName: currentMinistry.services[0]?.name || 'Welfare Assistance',
      district: 'Coimbatore',
      referenceNumber: 'TN-AGRI-2026-3390',
      status: 'APPROVED',
      submittedAt: '2 days ago',
      documents: ['Aadhaar Card Copy', 'Ration Card']
    }
  ]);

  // Form States
  const [newStoryMedia, setNewStoryMedia] = useState('');
  const [newStoryCaption, setNewStoryCaption] = useState('');
  const [newStoryCaptionTa, setNewStoryCaptionTa] = useState('');
  const [newStoryDuration, setNewStoryDuration] = useState(7);
  const [isPublishingStory, setIsPublishingStory] = useState(false);

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostTitleTa, setNewPostTitleTa] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [newPostImportant, setNewPostImportant] = useState(false);
  const [isPublishingPost, setIsPublishingPost] = useState(false);

  const [selectedDocModal, setSelectedDocModal] = useState<SchemeApplicationItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handlers
  const handlePublishStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryCaption) return;
    setIsPublishingStory(true);
    setTimeout(() => {
      const newStory: MinistryStoryItem = {
        id: `st-${Date.now()}`,
        ministryId: currentMinistry.id,
        mediaUrl: newStoryMedia || currentMinistry.services[0]?.icon || 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80',
        caption: newStoryCaption,
        captionTa: newStoryCaptionTa || newStoryCaption,
        durationSec: newStoryDuration,
        expiresInDays: 1,
        createdAt: 'Just now',
        viewsCount: 0
      };
      setStories([newStory, ...stories]);
      setNewStoryCaption('');
      setNewStoryCaptionTa('');
      setNewStoryMedia('');
      setIsPublishingStory(false);
      showToast('📸 New Story Reel published live for citizens!');
    }, 600);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle || !newPostContent) return;
    setIsPublishingPost(true);
    setTimeout(() => {
      const newPost: MinistryPostItem = {
        id: `post-${Date.now()}`,
        ministryId: currentMinistry.id,
        title: newPostTitle,
        titleTa: newPostTitleTa || newPostTitle,
        content: newPostContent,
        imageUrl: newPostImage || undefined,
        likesCount: 0,
        sharesCount: 0,
        isImportant: newPostImportant,
        publishedAt: 'Just now'
      };
      setPosts([newPost, ...posts]);
      setNewPostTitle('');
      setNewPostTitleTa('');
      setNewPostContent('');
      setNewPostImage('');
      setNewPostImportant(false);
      setIsPublishingPost(false);
      showToast('📢 Press release published successfully!');
    }, 600);
  };

  const updateAppStatus = (appId: string, status: SchemeApplicationItem['status']) => {
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    showToast(`Application #${appId} status updated to ${status}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 space-y-6 animate-fadeInUp">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-teal-500 text-slate-950 px-5 py-3 rounded-2xl font-black shadow-2xl flex items-center gap-2 border border-teal-300 animate-bounce">
          <span>✅</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Banner with Ministry Identity & Dynamic Gradient */}
      <div className={`bg-gradient-to-r ${currentMinistry.color || 'from-emerald-800 to-green-950'} p-6 rounded-3xl shadow-2xl border border-white/10 relative overflow-hidden`}>
        {/* Background glow */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/30 flex items-center justify-center text-4xl shadow-inner transform hover:scale-105 transition-all">
              {currentMinistry.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-lg">
                  Ministry Command Portal
                </span>
                <span className="text-xs font-semibold text-white/70">Govt of Tamil Nadu</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-1">
                {currentMinistry.name}
              </h1>
              <p className="text-amber-300 font-bold text-sm tracking-wide mt-0.5">
                {currentMinistry.nameTA}
              </p>
            </div>
          </div>

          {/* Quick Actions & State Command Switcher */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {onBackToCommandCenter && (
              <button
                onClick={onBackToCommandCenter}
                className="px-4 py-2.5 bg-slate-900/80 hover:bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
              >
                <span>🏛️</span>
                <span>State Control Center</span>
              </button>
            )}

            <div className="flex-1 lg:flex-initial">
              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-1">Switch Ministry (34 Available)</label>
              <select
                value={currentMinistry.id}
                onChange={(e) => onSelectMinistry(e.target.value)}
                className="w-full lg:w-72 px-4 py-2.5 bg-slate-900/90 text-white border-2 border-amber-400/40 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-amber-400 transition-all shadow-xl"
              >
                {TN_MINISTRIES.map(m => (
                  <option key={m.id} value={m.id} className="bg-slate-900 text-white py-1">
                    {m.icon} {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Ministry KPI Bar */}
        <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-black/25 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
            <p className="text-[10px] font-bold text-amber-300 uppercase">Active Schemes</p>
            <p className="text-2xl font-black text-white mt-1">{currentMinistry.activeSchemesCount}</p>
          </div>
          <div className="bg-black/25 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
            <p className="text-[10px] font-bold text-amber-300 uppercase">Online Services</p>
            <p className="text-2xl font-black text-white mt-1">{currentMinistry.services.length}</p>
          </div>
          <div className="bg-black/25 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
            <p className="text-[10px] font-bold text-amber-300 uppercase">Pending Applications</p>
            <p className="text-2xl font-black text-amber-400 mt-1">{applications.filter(a => a.status === 'PENDING').length}</p>
          </div>
          <div className="bg-black/25 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
            <p className="text-[10px] font-bold text-amber-300 uppercase">Citizen Rating</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">4.9 ★</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'applications' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>📋</span>
          <span>Applications Desk ({applications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('stories')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'stories' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>📸</span>
          <span>Stories Reel Studio ({stories.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'posts' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>📢</span>
          <span>Press Releases & Posts ({posts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('schemes')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'schemes' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>📜</span>
          <span>Schemes Catalog</span>
        </button>

        <button
          onClick={() => setActiveTab('grievances')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'grievances' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>🎫</span>
          <span>Department Grievances</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'analytics' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <span>📊</span>
          <span>Ministry KPIs & Stats</span>
        </button>
      </div>

      {/* TAB 1: SCHEME APPLICATIONS APPROVAL DESK */}
      {activeTab === 'applications' && (
        <div className="space-y-4 animate-fadeInUp">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 p-5 rounded-3xl border border-slate-800">
            <div>
              <h3 className="text-lg font-black text-white">Scheme Application Review & Document Verification</h3>
              <p className="text-xs text-slate-400">Process citizen scheme submissions, verify attached certificates, and grant approval</p>
            </div>
            <div className="flex gap-2">
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-xl text-xs font-bold">
                {applications.filter(a => a.status === 'PENDING').length} Pending Review
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-xl text-xs font-bold">
                {applications.filter(a => a.status === 'APPROVED').length} Approved
              </span>
            </div>
          </div>

          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-black tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Scheme Target</th>
                    <th className="px-5 py-4">District</th>
                    <th className="px-5 py-4">Ref Number</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {applications.map(app => (
                    <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-4 font-bold text-white">
                        <div className="text-sm">{app.applicantName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{app.applicantPhone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-white font-semibold">{app.schemeName}</div>
                        <div className="text-[10px] text-slate-500">{app.submittedAt}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                          📍 {app.district}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-amber-300 text-[11px]">
                        {app.referenceNumber}
                      </td>
                      <td className="px-5 py-4">
                        {app.status === 'PENDING' && (
                          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-xl text-[10px] font-black uppercase">
                            ⏳ Pending Review
                          </span>
                        )}
                        {app.status === 'UNDER_VERIFICATION' && (
                          <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-xl text-[10px] font-black uppercase">
                            🔍 In Verification
                          </span>
                        )}
                        {app.status === 'APPROVED' && (
                          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-xl text-[10px] font-black uppercase">
                            ✅ Approved & Disbursed
                          </span>
                        )}
                        {app.status === 'REJECTED' && (
                          <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-1 rounded-xl text-[10px] font-black uppercase">
                            ❌ Rejected
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedDocModal(app)}
                            className="bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all"
                          >
                            👁️ View Docs
                          </button>
                          {app.status !== 'APPROVED' && (
                            <button
                              onClick={() => updateAppStatus(app.id, 'APPROVED')}
                              className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all shadow-md"
                            >
                              Approve ✓
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STORIES REEL STUDIO */}
      {activeTab === 'stories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeInUp">
          {/* Form to Publish New Story */}
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>📸</span>
                <span>Publish 24-hr Visual Story</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Upload short videos or images to appear on citizen ministry story rings</p>
            </div>

            <form onSubmit={handlePublishStory} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Story Image / Media URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newStoryMedia}
                  onChange={e => setNewStoryMedia(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Caption (English)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Free Seed distribution drive active in Thanjavur district"
                  value={newStoryCaption}
                  onChange={e => setNewStoryCaption(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Caption (Tamil - தமிழ்)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. தஞ்சாவூர் மாவட்டத்தில் இலவச விதை விநியோக முகாம்"
                  value={newStoryCaptionTa}
                  onChange={e => setNewStoryCaptionTa(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Display Duration</label>
                  <select
                    value={newStoryDuration}
                    onChange={e => setNewStoryDuration(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  >
                    <option value={5}>5 Seconds</option>
                    <option value={7}>7 Seconds</option>
                    <option value={10}>10 Seconds</option>
                    <option value={15}>15 Seconds</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Auto Expiry</label>
                  <select className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold">
                    <option value={1}>24 Hours</option>
                    <option value={2}>48 Hours</option>
                    <option value={7}>7 Days (Highlight)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPublishingStory}
                className="w-full py-3.5 bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transform active:scale-95 transition-all disabled:opacity-50"
              >
                {isPublishingStory ? 'Publishing Story Reel...' : '🚀 Broadcast Live Story Reel'}
              </button>
            </form>
          </div>

          {/* Active Stories Reel List */}
          <div className="lg:col-span-2 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">Active Citizen Story Reels ({stories.length})</h3>
                <p className="text-xs text-slate-400">Live visual updates currently visible to citizens on this ministry page</p>
              </div>
              <span className="text-xs text-teal-400 font-mono font-bold bg-teal-500/10 px-3 py-1 rounded-xl border border-teal-500/20">
                Live Broadcast Channel Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stories.map(st => (
                <div key={st.id} className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between group hover:border-teal-500/50 transition-all">
                  <div className="relative h-48 bg-slate-800 overflow-hidden">
                    <img src={st.mediaUrl} alt={st.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-amber-300 border border-white/10">
                      ⏱️ {st.durationSec}s Reel
                    </div>
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white border border-white/10">
                      👁️ {st.viewsCount} Views
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-bold text-white text-xs leading-snug">{st.caption}</h4>
                    <p className="text-amber-300 font-medium text-[11px]">{st.captionTa}</p>
                    <div className="pt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono border-t border-slate-900">
                      <span>Posted: {st.createdAt}</span>
                      <button
                        onClick={() => {
                          setStories(stories.filter(s => s.id !== st.id));
                          showToast('Story reel archived');
                        }}
                        className="text-rose-400 hover:text-rose-300 font-bold"
                      >
                        Delete Story
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRESS RELEASES & POSTS */}
      {activeTab === 'posts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeInUp">
          {/* Post Creation Form */}
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>📢</span>
                <span>Publish Official Press Release</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Broadcast official bulletins & policy updates directly to citizens</p>
            </div>

            <form onSubmit={handlePublishPost} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Bulletin Title (English)</label>
                <input
                  type="text"
                  placeholder="e.g. CM Announces Special Kuruvai Paddy Subsidy"
                  value={newPostTitle}
                  onChange={e => setNewPostTitle(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Bulletin Title (Tamil - தமிழ்)</label>
                <input
                  type="text"
                  placeholder="e.g. முதலமைச்சர் சிறப்பு குறுவை மானிய அறிவிப்பு"
                  value={newPostTitleTa}
                  onChange={e => setNewPostTitleTa(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Detailed Content</label>
                <textarea
                  rows={4}
                  placeholder="Enter complete official announcement details..."
                  value={newPostContent}
                  onChange={e => setNewPostContent(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Featured Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newPostImage}
                  onChange={e => setNewPostImage(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 text-white font-mono"
                />
              </div>

              <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <input
                  type="checkbox"
                  id="importantCheck"
                  checked={newPostImportant}
                  onChange={e => setNewPostImportant(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-500 accent-teal-500 cursor-pointer"
                />
                <label htmlFor="importantCheck" className="text-xs text-white font-bold cursor-pointer">
                  Mark as High Priority Bulletin (Pin & Push Alert)
                </label>
              </div>

              <button
                type="submit"
                disabled={isPublishingPost}
                className="w-full py-3.5 bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transform active:scale-95 transition-all disabled:opacity-50"
              >
                {isPublishingPost ? 'Broadcasting...' : '📢 Publish & Broadcast Announcement'}
              </button>
            </form>
          </div>

          {/* Posts Activity Feed */}
          <div className="lg:col-span-2 space-y-4">
            {posts.map(p => (
              <div key={p.id} className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {p.isImportant && (
                      <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase mb-2 inline-block">
                        📌 Pinned Urgent Broadcast
                      </span>
                    )}
                    <h3 className="text-base font-black text-white leading-tight">{p.title}</h3>
                    <p className="text-amber-300 font-bold text-xs mt-1">{p.titleTa}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">{p.publishedAt}</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  {p.content}
                </p>

                {p.imageUrl && (
                  <div className="h-48 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                    <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800">
                  <div className="flex items-center gap-4">
                    <span>❤️ {p.likesCount} Citizen Likes</span>
                    <span>🔄 {p.sharesCount} Shares</span>
                  </div>
                  <button
                    onClick={() => {
                      setPosts(posts.filter(po => po.id !== p.id));
                      showToast('Post deleted');
                    }}
                    className="text-rose-400 hover:text-rose-300 font-bold"
                  >
                    Delete Post
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SCHEMES CATALOG */}
      {activeTab === 'schemes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fadeInUp">
          {currentMinistry.services.map(svc => (
            <div key={svc.id} className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col justify-between hover:border-teal-500/50 transition-all">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl p-3 bg-slate-800 rounded-2xl">{svc.icon}</span>
                  <span className="bg-teal-500/20 text-teal-300 border border-teal-500/30 px-3 py-1 rounded-xl text-[10px] font-black">
                    SLA: {svc.processingDays} Days
                  </span>
                </div>

                <h3 className="font-bold text-white text-base leading-snug">{svc.name}</h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">{svc.description}</p>

                {svc.documents && (
                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Required Certificates</p>
                    <div className="flex flex-wrap gap-1.5">
                      {svc.documents.map((d, i) => (
                        <span key={i} className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">
                          📄 {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-amber-300 font-mono font-bold">
                  Fee: {svc.fee === 0 ? 'Free Service' : `₹${svc.fee}`}
                </span>
                <button
                  onClick={() => showToast(`Opening settings for ${svc.name}`)}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl border border-slate-700 transition-all"
                >
                  Edit Config ⚙️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: GRIEVANCES DESK */}
      {activeTab === 'grievances' && (
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4 animate-fadeInUp">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Departmental Citizen Grievances & SLA Tracker</h3>
              <p className="text-xs text-slate-400">Manage incoming complaint tickets routed to {currentMinistry.name}</p>
            </div>
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-xl text-xs font-bold">
              3 Active SLA Countdowns
            </span>
          </div>

          <div className="space-y-3">
            {[
              { id: 'TKT-991', desc: 'Delay in soil health card testing report from Block lab', location: 'Orathanadu, Thanjavur', sla: '24 Hours Left', priority: 'High' },
              { id: 'TKT-842', desc: 'Drip irrigation subsidised pipe allocation pending approval', location: 'Melur, Madurai', sla: '48 Hours Left', priority: 'Medium' }
            ].map(tkt => (
              <div key={tkt.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-amber-300 font-bold text-xs">{tkt.id}</span>
                    <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded-md font-bold">{tkt.priority} Priority</span>
                  </div>
                  <h4 className="font-bold text-white text-xs mt-1">{tkt.desc}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">📍 {tkt.location}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-teal-400 font-bold">{tkt.sla}</span>
                  <button
                    onClick={() => showToast(`Grievance ${tkt.id} marked resolved`)}
                    className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all"
                  >
                    Resolve Ticket ✓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: ANALYTICS & KPIS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fadeInUp">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
              <p className="text-xs text-slate-400 font-bold uppercase">Applications Processing Rate</p>
              <p className="text-3xl font-black text-emerald-400 mt-2">94.8%</p>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                <div className="bg-emerald-400 h-full w-[94.8%]" />
              </div>
            </div>

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
              <p className="text-xs text-slate-400 font-bold uppercase">Average Resolution SLA</p>
              <p className="text-3xl font-black text-amber-300 mt-2">3.2 Days</p>
              <p className="text-[10px] text-emerald-400 font-bold mt-2">↓ 1.4 Days faster than target SLA</p>
            </div>

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
              <p className="text-xs text-slate-400 font-bold uppercase">Total Budget Disbursed</p>
              <p className="text-3xl font-black text-white mt-2">₹142.5 Cr</p>
              <p className="text-[10px] text-slate-400 font-bold mt-2">Targeted DBT transfers to citizens</p>
            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT VERIFICATION MODAL */}
      {selectedDocModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-lg w-full space-y-5 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-white">Document Verification Desk</h3>
                <p className="text-xs text-slate-400">{selectedDocModal.applicantName} ({selectedDocModal.referenceNumber})</p>
              </div>
              <button
                onClick={() => setSelectedDocModal(null)}
                className="text-slate-400 hover:text-white text-xl font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-300 font-bold uppercase">Attached Certificates for Inspection:</p>
              {selectedDocModal.documents.map((doc, idx) => (
                <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="text-xs font-bold text-white">{doc}</p>
                      <p className="text-[10px] text-teal-400 font-mono">Digitally Verified via e-Sevai Blockchain</p>
                    </div>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                    Verified ✓
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  updateAppStatus(selectedDocModal.id, 'APPROVED');
                  setSelectedDocModal(null);
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all"
              >
                Approve & Grant Scheme ✓
              </button>

              <button
                onClick={() => {
                  updateAppStatus(selectedDocModal.id, 'REJECTED');
                  setSelectedDocModal(null);
                }}
                className="py-3 px-4 bg-slate-800 hover:bg-rose-900/50 text-rose-300 font-bold text-xs rounded-2xl transition-all border border-slate-700"
              >
                Reject ✗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MinistryAdminView;
