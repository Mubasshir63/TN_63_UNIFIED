import React, { useEffect, useMemo, useState } from 'react';
import { withPortal } from './withPortal';
import type { MinistryPost, MinistryStory, Page } from '../types';
import { MOCK_MINISTRY_POSTS, MOCK_MINISTRY_STORIES } from '../data/instagramHomeData';
import { MINISTRY_PROFILE_EXTRA } from '../data/ministryProfiles';
import { TN_MINISTRIES, TN_FEATURED_SCHEMES } from '../data/tnMinistriesData';

interface Props {
  ministryId: string | null;
  posts: MinistryPost[];                 // live posts (with likes / comments the user changed)
  onClose: () => void;
  onOpenPost: (post: MinistryPost) => void;
  onOpenStory: (story: MinistryStory) => void;
  onNavigatePage: (page: Page) => void;
  onNavigateService: (serviceId: string) => void;
}

type Tab = 'posts' | 'budget' | 'activity' | 'about';
const FOLLOW_KEY = 'unified_followed_ministries';

const fmtCr = (n: number) => n >= 1000 ? `₹${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k Cr` : `₹${n} Cr`;
const readFollowed = (): string[] => { try { return JSON.parse(localStorage.getItem(FOLLOW_KEY) || '[]'); } catch { return []; } };

const Base: React.FC<Props> = ({ ministryId, posts, onClose, onOpenPost, onOpenStory, onNavigatePage, onNavigateService }) => {
  const [tab, setTab] = useState<Tab>('posts');
  const [followed, setFollowed] = useState<string[]>(readFollowed);

  // The phone's Back button closes the profile instead of leaving the app.
  useEffect(() => {
    if (!ministryId) return;
    setTab('posts');
    window.history.pushState({ ministryProfile: true }, '');
    const onPop = () => onClose();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [ministryId]); // eslint-disable-line react-hooks/exhaustive-deps

  const story = useMemo(() => MOCK_MINISTRY_STORIES.find(s => s.ministryId === ministryId), [ministryId]);
  const ownPosts = useMemo(() => posts.filter(p => p.ministryId === ministryId), [posts, ministryId]);
  const first = ownPosts[0] || MOCK_MINISTRY_POSTS.find(p => p.ministryId === ministryId);
  const extra = ministryId ? MINISTRY_PROFILE_EXTRA[ministryId] : undefined;
  const tn = extra?.tnId ? TN_MINISTRIES.find(m => m.id === extra.tnId) : undefined;
  const schemes = tn ? TN_FEATURED_SCHEMES.filter(s => s.ministryId === tn.id) : [];

  if (!ministryId || (!story && !first)) return null;

  const name = story?.ministryName || first!.ministryName;
  const nameTA = story?.ministryNameTA || first!.ministryNameTA;
  const img = story?.avatarImg || first?.ministryImg;
  const isFollowing = followed.includes(ministryId);
  const toggleFollow = () => {
    const next = isFollowing ? followed.filter(x => x !== ministryId) : [...followed, ministryId];
    setFollowed(next);
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const close = () => { try { window.history.back(); } catch { onClose(); } };

  const budget = extra?.budget;
  const pct = budget ? Math.min(100, Math.round((budget.spentCr / budget.allocatedCr) * 100)) : 0;

  // Activity log: newest first, built from posts and story slides.
  const activity = [
    ...ownPosts.map(p => ({ id: 'p' + p.id, when: p.timestamp, icon: '📝', title: 'Posted an update', text: p.headline, onClick: () => onOpenPost(p) })),
    ...(story?.slides || []).map(s => ({ id: 's' + s.id, when: s.timestamp, icon: '⭕', title: 'Added to story', text: s.caption, onClick: () => onOpenStory(story!) })),
  ];

  const tabs: Array<[Tab, string]> = [['posts', 'Posts'], ['budget', 'Budget'], ['activity', 'Activity'], ['about', 'About']];

  return (
    <div className="fixed inset-0 z-[95] bg-stone-50 flex flex-col animate-fadeIn">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-200">
        <button onClick={close} aria-label="Back" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-stone-100 active:scale-95">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <p className="font-extrabold text-stone-900 text-sm truncate">{name}</p>
        <span className="w-4 h-4 bg-primary-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain pb-10" style={{ WebkitOverflowScrolling: 'touch' }}>
        {/* Header */}
        <div className="bg-white px-4 pt-5 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-5">
            <button
              onClick={() => story && onOpenStory(story)}
              className={`w-24 h-24 rounded-full p-[3px] flex-shrink-0 ${story?.hasUnread ? 'bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600' : 'bg-stone-300'}`}
              aria-label="View story"
            >
              <div className="w-full h-full rounded-full border-[3px] border-white overflow-hidden bg-stone-900 flex items-center justify-center text-3xl">
                {img ? <img src={img} alt={name} className="w-full h-full object-cover" /> : <span>{story?.avatarIcon || first?.ministryIcon || '🏛️'}</span>}
              </div>
            </button>
            <div className="flex-1 grid grid-cols-3 text-center">
              <div><p className="font-black text-lg text-stone-900">{ownPosts.length}</p><p className="text-[11px] text-stone-500">Posts</p></div>
              <div><p className="font-black text-lg text-stone-900">{tn?.activeSchemesCount ?? schemes.length}</p><p className="text-[11px] text-stone-500">Schemes</p></div>
              <div><p className="font-black text-lg text-stone-900">{tn?.services.length ?? 0}</p><p className="text-[11px] text-stone-500">Services</p></div>
            </div>
          </div>

          <h1 className="mt-3 font-extrabold text-stone-900 leading-tight">{name}</h1>
          <p className="text-[13px] text-amber-700 font-semibold">{nameTA}</p>
          {extra && <p className="mt-1 text-sm text-stone-600">{extra.tagline}</p>}
          <p className="text-[11px] text-stone-400 mt-1">Government of Tamil Nadu{tn?.minister ? ` · ${tn.minister}` : ''}</p>

          <div className="mt-3 flex gap-2">
            <button onClick={toggleFollow} className={`flex-1 py-2 rounded-xl text-sm font-bold border transition ${isFollowing ? 'bg-white text-stone-800 border-stone-300' : 'bg-primary-600 text-white border-primary-600'}`}>
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            {(extra?.phone || tn?.contactPhone) && (
              <a href={`tel:${(extra?.phone || tn?.contactPhone || '').replace(/\s/g, '')}`} className="flex-1 py-2 rounded-xl text-sm font-bold text-center bg-stone-100 text-stone-800 border border-stone-200">Call</a>
            )}
            {(extra?.website || tn?.website) && (
              <a href={extra?.website || tn?.website} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 rounded-xl text-sm font-bold text-center bg-stone-100 text-stone-800 border border-stone-200">Website</a>
            )}
          </div>

          {extra && (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
              {extra.focus.map(f => <span key={f} className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-[11px] font-semibold whitespace-nowrap">{f}</span>)}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="sticky top-0 z-10 bg-white border-b border-stone-200 flex">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex-1 py-3 text-[12px] font-bold uppercase tracking-wider border-b-2 ${tab === k ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-400'}`}>{label}</button>
          ))}
        </div>

        <div className="p-3">
          {tab === 'posts' && (
            ownPosts.length === 0 ? <p className="text-center text-stone-400 text-sm py-12">No posts yet.</p> : (
              <div className="grid grid-cols-3 gap-1">
                {ownPosts.map(p => (
                  <button key={p.id} onClick={() => onOpenPost(p)} className="relative aspect-square bg-stone-200 overflow-hidden">
                    <img src={p.mediaUrl} alt={p.headline} className="w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent text-left">
                      <p className="text-[10px] font-bold text-white leading-tight line-clamp-2">{p.headline}</p>
                      <p className="text-[9px] text-white/80 mt-0.5">♥ {p.likesCount} · 💬 {p.commentsCount}</p>
                    </div>
                  </button>
                ))}
              </div>
            )
          )}

          {tab === 'budget' && (budget ? (
            <div className="space-y-3">
              <div className="bg-white rounded-2xl border border-stone-200 p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">Budget {budget.year}</p>
                <p className="text-3xl font-black text-stone-900 mt-1">{fmtCr(budget.allocatedCr)}</p>
                <p className="text-xs text-stone-500">allocated for this department</p>
                <div className="mt-3 h-3 rounded-full bg-stone-100 overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} /></div>
                <div className="flex justify-between text-xs mt-1.5"><span className="font-bold text-emerald-700">{fmtCr(budget.spentCr)} spent ({pct}%)</span><span className="text-stone-500">{fmtCr(budget.allocatedCr - budget.spentCr)} left</span></div>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">Where the money goes</p>
                {budget.items.map(it => {
                  const share = Math.round((it.amountCr / budget.allocatedCr) * 100);
                  return (
                    <div key={it.label}>
                      <div className="flex justify-between text-sm"><span className="text-stone-700 font-semibold">{it.label}</span><span className="text-stone-900 font-bold">{fmtCr(it.amountCr)}</span></div>
                      <div className="h-2 rounded-full bg-stone-100 mt-1 overflow-hidden"><div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(100, share * 2)}%` }} /></div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-stone-400 text-center px-4">Sample figures for demonstration. Official Budget numbers will replace these.</p>
            </div>
          ) : <p className="text-center text-stone-400 text-sm py-12">Budget details are not published yet.</p>)}

          {tab === 'activity' && (
            activity.length === 0 ? <p className="text-center text-stone-400 text-sm py-12">No activity yet.</p> : (
              <ol className="relative border-l-2 border-stone-200 ml-3 space-y-4">
                {activity.map(a => (
                  <li key={a.id} className="ml-4">
                    <span className="absolute -left-[11px] w-5 h-5 rounded-full bg-white border-2 border-stone-300 flex items-center justify-center text-[10px]">{a.icon}</span>
                    <button onClick={a.onClick} className="w-full text-left bg-white rounded-xl border border-stone-200 p-3 active:scale-[0.99]">
                      <div className="flex justify-between"><p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">{a.title}</p><p className="text-[11px] text-stone-400">{a.when}</p></div>
                      <p className="text-sm text-stone-800 mt-1 line-clamp-3">{a.text}</p>
                    </button>
                  </li>
                ))}
              </ol>
            )
          )}

          {tab === 'about' && (
            <div className="space-y-3">
              <div className="bg-white rounded-2xl border border-stone-200 p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">About</p>
                <p className="text-sm text-stone-700 mt-1.5">{tn?.description || extra?.about}</p>
                {tn && <p className="text-sm text-stone-500 mt-2">{extra?.about}</p>}
              </div>
              {tn && (
                <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">Online services</p>
                  {tn.services.map(s => (
                    <div key={s.id} className="flex items-start gap-3 py-1.5 border-b border-stone-100 last:border-0">
                      <span className="text-xl">{s.icon}</span>
                      <div><p className="text-sm font-bold text-stone-800">{s.name}</p><p className="text-xs text-stone-500">{s.description}</p>
                        <p className="text-[11px] text-stone-400 mt-0.5">{s.processingDays} day{s.processingDays === 1 ? '' : 's'} · {s.fee ? `₹${s.fee}` : 'Free'}</p></div>
                    </div>
                  ))}
                </div>
              )}
              {schemes.length > 0 && (
                <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">Featured schemes</p>
                  {schemes.map(s => <p key={s.id} className="text-sm font-semibold text-stone-800">• {s.title}</p>)}
                </div>
              )}
              <div className="bg-white rounded-2xl border border-stone-200 p-4 text-sm text-stone-700 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-1">Contact</p>
                {(extra?.phone || tn?.contactPhone) && <p>📞 {extra?.phone || tn?.contactPhone}</p>}
                {(extra?.email || tn?.contactEmail) && <p>✉️ {extra?.email || tn?.contactEmail}</p>}
                {(extra?.website || tn?.website) && <p>🌐 {extra?.website || tn?.website}</p>}
                {!(extra?.phone || tn?.contactPhone || extra?.email || tn?.contactEmail) && <p className="text-stone-400">Contact details will be added soon.</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const MinistryProfileModal = withPortal(Base);
