import React, { useState } from 'react';

const FarmerForumPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [filter, setFilter] = useState<'All' | 'Query' | 'Success Story' | 'Alert' | 'Market Info'>('All');
  const [showPost, setShowPost] = useState(false);

  const FORUM_POSTS = [
    { id: '1', authorName: 'Murugan S', district: 'Coimbatore', title: 'Good yield with SRI method for paddy', content: 'I tried System of Rice Intensification this Kharif season. Got 42 bags per acre instead of usual 28. The key is wider spacing and young seedlings.', category: 'Success Story' as const, likes: 87, replies: 23, tags: ['paddy', 'SRI', 'yield'] },
    { id: '2', authorName: 'Selvi R', district: 'Thanjavur', title: 'Yellow leaves on paddy - help needed!', content: 'My paddy plants have yellow leaves starting from tips. Used DAP last week. Is it sulfur deficiency or something else?', category: 'Query' as const, likes: 34, replies: 45, tags: ['paddy', 'disease', 'nutrient'] },
    { id: '3', authorName: 'Ravi T', district: 'Erode', title: 'Tomato price alert - hold your stock!', content: 'Tomato prices crashed to ₹4/kg at Erode market. Better to store or divert to jam/sauce processing units.', category: 'Market Info' as const, likes: 156, replies: 67, tags: ['tomato', 'market', 'price'] },
    { id: '4', authorName: 'Kannan B', district: 'Tiruvannamalai', title: 'Whitefly attack on cotton - urgent!', content: 'Severe whitefly attack on my cotton field. Need immediate advice on chemical control.', category: 'Alert' as const, likes: 12, replies: 28, tags: ['cotton', 'pest', 'urgent'] },
    { id: '5', authorName: 'Lakshmi D', district: 'Madurai', title: 'Got ₹1.2L PM-KISAN + Kisan Credit Card', content: 'Successfully enrolled for PM-KISAN and got Kisan Credit Card with ₹2L limit from Cooperative Bank.', category: 'Success Story' as const, likes: 234, replies: 89, tags: ['PM-KISAN', 'scheme', 'success'] },
  ];

  const CAT_STYLE: Record<string, string> = {
    'Query':         'bg-blue-100 text-blue-700',
    'Success Story': 'bg-brand-100 text-crimson-800',
    'Alert':         'bg-red-100 text-red-700',
    'Market Info':   'bg-amber-100 text-amber-800',
  };

  const filtered = filter === 'All' ? FORUM_POSTS : FORUM_POSTS.filter(p => p.category === filter);

  return (
    <div className="min-h-full bg-stone-50 pb-6 animate-page-enter">
      <div className="bg-gradient-to-br from-crimson-900 to-crimson-700 px-4 pt-5 pb-8 relative overflow-hidden">
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div>
                <h1 className="text-white font-black text-xl">Farmer Community</h1>
                <p className="text-amber-400 text-xs font-semibold">Ask, share, and learn together</p>
              </div>
            </div>
            <button onClick={() => setShowPost(true)} className="bg-white text-crimson-800 text-xs font-bold px-3 py-2 rounded-xl active:scale-95 transition-all shadow-sm">
              + Post
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {(['All', 'Query', 'Success Story', 'Alert', 'Market Info'] as const).map(cat => (
              <button key={cat} onClick={() => setFilter(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${filter === cat ? 'bg-white text-crimson-800' : 'bg-white/15 text-white/80'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4">
        {showPost && (
          <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm mb-4 space-y-3">
            <h3 className="text-stone-800 font-bold">New Post</h3>
            <input type="text" placeholder="Post title"
              className="w-full bg-stone-50 text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors" />
            <textarea placeholder="Share your experience, question, or market information..." rows={3}
              className="w-full bg-stone-50 text-stone-800 rounded-2xl px-4 py-3 text-sm border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors resize-none" />
            <div className="flex gap-2">
              <button onClick={() => setShowPost(false)} className="flex-1 bg-stone-200 text-stone-700 font-bold py-2 rounded-xl text-sm">Cancel</button>
              <button onClick={() => setShowPost(false)} className="flex-1 bg-primary-700 text-white font-bold py-2 rounded-xl text-sm active:scale-95 transition-all">Post</button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {filtered.map(post => (
            <div key={post.id} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${CAT_STYLE[post.category]}`}>{post.category}</span>
                    {post.category === 'Alert' && <span className="text-red-600 text-xs font-bold animate-pulse">🚨 URGENT</span>}
                  </div>
                  <p className="text-stone-800 font-bold text-sm">{post.title}</p>
                </div>
              </div>
              <p className="text-stone-500 text-xs mb-2 line-clamp-2">{post.content}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {post.tags.map(tag => <span key={tag} className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">#{tag}</span>)}
              </div>
              <div className="flex items-center justify-between text-xs text-stone-400">
                <span>👨‍🌾 {post.authorName} • {post.district}</span>
                <div className="flex gap-3">
                  <span>👍 {post.likes}</span>
                  <span>💬 {post.replies}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FarmerForumPage;
