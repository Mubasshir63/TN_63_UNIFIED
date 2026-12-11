import React, { useContext, useState, useMemo, useEffect, useRef } from 'react';
import { UserContext } from '../contexts/UserContext';
import { useNotifications } from '../contexts/NotificationsContext';
import { useTranslation } from '../hooks/useTranslation';
import type { Announcement, CityPulse, MinistryStory, MinistryPost } from '../types';
import { ReportStatus, Page } from '../types';
import { 
    PoliceIcon, AmbulanceIcon, FireDeptIcon, BloodBankIcon, HospitalIcon, NewReportIcon, 
    SOSIcon, AiAssistantIcon, PregnantWomanIcon, SyringeIcon, MicrophoneIcon,
    SearchIcon, NotificationIcon, ShieldCheckIcon, VideoCameraIcon, HeartIcon,
    DocumentTextIcon, ArrowRightIcon, LocationMarkerIcon, CheckCircleIcon, PayBillsIcon, WaterPowerIcon, BuildingOfficeIcon, UserCircleIcon
} from '../components/icons/NavIcons';
import * as mockApi from '../api/mockApi';
import { BriberyReportModal } from '../components/BriberyReportModal';
import { seenStories } from '../utils/storySeen';
import { MinistryStoryViewerModal } from '../components/MinistryStoryViewerModal';
import { MinistryPostCommentModal } from '../components/MinistryPostCommentModal';
import { MinistryProfileModal } from '../components/MinistryProfileModal';
import { TN_DISTRICTS, MOCK_MINISTRY_STORIES, MOCK_MINISTRY_POSTS } from '../data/instagramHomeData';

// Section Header Component
const SectionHeader: React.FC<{ title: string; subtitle?: string; actionText?: string; onActionClick?: () => void }> = ({ title, subtitle, actionText, onActionClick }) => (
    <div className="flex justify-between items-end mb-3">
        <div>
            <h2 className="text-base sm:text-lg font-black text-stone-900 tracking-tight flex items-center gap-2">
                {title}
            </h2>
            {subtitle && <p className="text-[11px] text-stone-500 font-medium">{subtitle}</p>}
        </div>
        {actionText && (
            <button onClick={onActionClick} className="text-[11px] font-black text-crimson-700 hover:text-crimson-800 uppercase tracking-widest transition-colors flex items-center gap-1">
                {actionText} →
            </button>
        )}
    </div>
);

// City Pulse Grid Component
const CityPulseBar: React.FC<{ pulse: CityPulse | null }> = ({ pulse }) => {
    if (!pulse) return null;
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
                { label: 'Air Quality (AQI)', value: pulse.aqi, sub: pulse.aqiStatus, color: 'text-crimson-600', bg: 'bg-brand-50/80 border-brand-200' },
                { label: 'Traffic Flow', value: `${pulse.trafficCongestion}%`, sub: 'Normal Flow', color: 'text-blue-600', bg: 'bg-blue-50/80 border-blue-200' },
                { label: 'Power Grid', value: `${pulse.powerUptime}%`, sub: 'TANGEDCO Online', color: 'text-amber-600', bg: 'bg-amber-50/80 border-amber-200' },
                { label: 'Water Supply', value: `${pulse.waterUptime}%`, sub: 'TWAD Active', color: 'text-cyan-600', bg: 'bg-cyan-50/80 border-cyan-200' },
                { label: 'Active Events', value: pulse.activeEvents, sub: 'In District', color: 'text-purple-600', bg: 'bg-purple-50/80 border-purple-200' },
            ].map(stat => (
                <div key={stat.label} className={`fx-rise fx-tilt p-3 rounded-2xl border shadow-xs flex flex-col items-center justify-center text-center ${stat.bg} hover:shadow-md transition-all`}>
                    <p className="text-[9px] font-black text-stone-500 uppercase tracking-wider mb-0.5">{stat.label}</p>
                    <p className={`text-base sm:text-lg font-black ${stat.color}`}>{stat.value}</p>
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-tight mt-0.5">{stat.sub}</p>
                </div>
            ))}
        </div>
    );
};

// Quick Action Card with Real Vector Icons
const QuickServiceCard: React.FC<{ icon: React.ReactNode, label: string, onClick: () => void, color?: string, desc?: string }> = ({ icon, label, onClick, color = "bg-white", desc }) => (
    <button 
        onClick={onClick}
        className="fx-rise fx-tilt bg-white rounded-2xl p-3 border border-stone-200 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex flex-col items-center text-center group"
    >
        <div className={`w-10 h-10 flex items-center justify-center ${color} rounded-xl text-stone-800 group-hover:scale-110 transition-transform duration-200 shadow-xs mb-1.5`}>
            {icon}
        </div>
        <span className="text-xs font-bold text-stone-900 leading-tight group-hover:text-crimson-700 transition-colors">{label}</span>
        {desc && <span className="text-[10px] text-stone-400 mt-0.5 line-clamp-1">{desc}</span>}
    </button>
);

interface HomePageProps {
    setCurrentPage: (page: Page) => void;
    navigateToService: (serviceId: string) => void;
    setView: (view: string) => void;
    searchQuery: string;
    triggerSosFlow: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ setCurrentPage, navigateToService, setView, searchQuery, triggerSosFlow }) => {
    const { user } = useContext(UserContext);
    const { t } = useTranslation();
    const { showToast } = useNotifications();

    // User District & Filtering
    const userNativeDistrict = user?.location?.district || 'Chennai';
    const [selectedDistrict, setSelectedDistrict] = useState<string>(userNativeDistrict);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [posts, setPosts] = useState<MinistryPost[]>(() => {
        // Restore what this person liked and saved last time.
        try {
            const m = JSON.parse(localStorage.getItem('unified.feed.reactions.v1') || '{}');
            return MOCK_MINISTRY_POSTS.map(p => {
                const r = m[p.id]; if (!r) return p;
                return { ...p, isLiked: !!r.l, isBookmarked: !!r.b, likesCount: p.likesCount + (r.l && !p.isLiked ? 1 : 0) - (!r.l && p.isLiked ? 1 : 0) };
            });
        } catch { return MOCK_MINISTRY_POSTS; }
    });
    useEffect(() => {
        try {
            const m: Record<string, { l: boolean; b: boolean }> = {};
            posts.forEach(p => { m[p.id] = { l: !!p.isLiked, b: !!p.isBookmarked }; });
            localStorage.setItem('unified.feed.reactions.v1', JSON.stringify(m));
        } catch { /* ignore */ }
    }, [posts]);

    // Instagram Story & Modal States
    const [activeStory, setActiveStory] = useState<MinistryStory | null>(null);
    const [seen, setSeen] = useState<string[]>(seenStories);
    // Unwatched stories come first when the screen opens; order stays put while you tap through.
    const storyOrder = useMemo(() => { const s0 = seenStories(); return [...MOCK_MINISTRY_STORIES].sort((a, b) => Number(s0.includes(a.id)) - Number(s0.includes(b.id))); }, []);
    const [commentingPost, setCommentingPost] = useState<MinistryPost | null>(null);
    const [profileMinistryId, setProfileMinistryId] = useState<string | null>(null);
    const [isBriberyModalOpen, setIsBriberyModalOpen] = useState(false);
    const [briberyRefSubmitted, setBriberyRefSubmitted] = useState<string | null>(null);

    // Audio & Translation States
    const [speakingPostId, setSpeakingPostId] = useState<string | null>(null);
    const [translatedPostIds, setTranslatedPostIds] = useState<Record<string, boolean>>({});

    // Pulse & Briefing
    const [pulse, setPulse] = useState<CityPulse | null>(null);
    const [aiBriefing, setAiBriefing] = useState<string>('');

    // SOS Press Timer State
    const [sosHoldProgress, setSosHoldProgress] = useState(0);
    const sosHoldTimeoutRef = useRef<number | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const holdStartTimeRef = useRef<number | null>(null);
    const HOLD_DURATION = 2000;

    useEffect(() => {
        const fetchData = async () => {
            const pulseData = await mockApi.getCityPulse(selectedDistrict);
            setPulse(pulseData);

            const annMocks = await mockApi.getAnnouncements();
            const briefing = await mockApi.getAiBriefing(selectedDistrict, annMocks);
            setAiBriefing(briefing);
        };
        fetchData();
    }, [selectedDistrict]);

    useEffect(() => {
        if (user?.location?.district) {
            setSelectedDistrict(user.location.district);
        }
    }, [user]);

    // Filter Posts by District & Category
    const matchCategory = (post: any) => selectedCategory === 'All' || post.category.toLowerCase().includes(selectedCategory.toLowerCase());
    const districtPosts = useMemo(() => posts.filter(post => (selectedDistrict === 'All Tamil Nadu' || post.district === selectedDistrict || post.district === 'All') && matchCategory(post)), [posts, selectedDistrict, selectedCategory]);
    // A district with no local posts still shows state-wide updates, so the feed is never empty.
    const showingStatewide = districtPosts.length === 0 && posts.some(matchCategory);
    const filteredPosts = useMemo(() => showingStatewide ? posts.filter(matchCategory) : districtPosts, [districtPosts, showingStatewide, posts, selectedCategory]);

    // SOS Press Handlers
    const handleSosPressStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        setSosHoldProgress(0);
        holdStartTimeRef.current = Date.now();
        const animateProgress = () => {
            if (!holdStartTimeRef.current) return;
            const progress = Math.min((Date.now() - holdStartTimeRef.current) / HOLD_DURATION, 1);
            setSosHoldProgress(progress);
            if (progress < 1) animationFrameRef.current = requestAnimationFrame(animateProgress);
        };
        animationFrameRef.current = requestAnimationFrame(animateProgress);
        sosHoldTimeoutRef.current = window.setTimeout(() => { triggerSosFlow(); setSosHoldProgress(0); }, HOLD_DURATION);
    };

    const handleSosPressEnd = () => {
        if (sosHoldTimeoutRef.current) clearTimeout(sosHoldTimeoutRef.current);
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        holdStartTimeRef.current = null;
        setSosHoldProgress(0);
    };

    // Post Reaction Handlers
    const handleToggleLike = (postId: string) => {
        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                const nextLiked = !p.isLiked;
                return {
                    ...p,
                    isLiked: nextLiked,
                    likesCount: nextLiked ? p.likesCount + 1 : p.likesCount - 1
                };
            }
            return p;
        }));
    };

    const handleToggleBookmark = (postId: string) => {
        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                const nextBookmark = !p.isBookmarked;
                showToast(nextBookmark ? 'Saved to Bookmarks' : 'Removed from Bookmarks');
                return { ...p, isBookmarked: nextBookmark };
            }
            return p;
        }));
    };

    const handleAddComment = (postId: string, text: string) => {
        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                const newC = {
                    id: 'c-' + Date.now(),
                    userName: user?.name || 'Citizen',
                    userAvatar: user?.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
                    userDistrict: selectedDistrict,
                    text,
                    timestamp: 'Just now'
                };
                return {
                    ...p,
                    commentsCount: p.commentsCount + 1,
                    comments: [newC, ...(p.comments || [])]
                };
            }
            return p;
        }));
        showToast('Comment posted to Ministry feed!');
    };

    const handleSpeakPost = (post: MinistryPost) => {
        if (!('speechSynthesis' in window)) {
            showToast('Text-to-Speech not supported on this browser.');
            return;
        }

        if (speakingPostId === post.id) {
            window.speechSynthesis.cancel();
            setSpeakingPostId(null);
            return;
        }

        window.speechSynthesis.cancel();
        const isTA = translatedPostIds[post.id];
        const textToSay = isTA 
            ? `${post.headlineTA}. ${post.bodyTA}`
            : `${post.headline}. ${post.body}`;

        const utterance = new SpeechSynthesisUtterance(textToSay);
        utterance.onend = () => setSpeakingPostId(null);
        utterance.onerror = () => setSpeakingPostId(null);
        
        setSpeakingPostId(post.id);
        window.speechSynthesis.speak(utterance);
        showToast('Reading bulletin aloud...');
    };

    const handleToggleTranslate = (postId: string) => {
        setTranslatedPostIds(prev => ({
            ...prev,
            [postId]: !prev[postId]
        }));
    };

    const handleSharePost = (post: MinistryPost) => {
        if (navigator.share) {
            navigator.share({
                title: post.headline,
                text: `${post.headline} - Official update from ${post.ministryName}`,
                url: window.location.href,
            }).catch(() => {});
        } else {
            navigator.clipboard.writeText(`${post.headline} - ${post.ministryName}`);
            showToast('Post link copied to clipboard!');
        }
    };

    const emergencyServices = useMemo(() => [
        { icon: <PoliceIcon className="w-5 h-5 text-blue-700" />, label: t('police'), onClick: () => showToast('Calling Police: 100'), color: "bg-blue-50" },
        { icon: <AmbulanceIcon className="w-5 h-5 text-red-700" />, label: t('ambulance'), onClick: () => showToast('Calling Ambulance: 108'), color: "bg-red-50" },
        { icon: <FireDeptIcon className="w-5 h-5 text-orange-700" />, label: t('fireDept'), onClick: () => showToast('Calling Fire Dept: 101'), color: "bg-orange-50" },
        { icon: <HospitalIcon className="w-5 h-5 text-crimson-700" />, label: t('hospitals'), onClick: () => setCurrentPage(Page.Map), color: "bg-brand-50" },
        { icon: <NewReportIcon className="w-5 h-5 text-amber-700" />, label: t('newReport'), onClick: () => setCurrentPage(Page.Report), color: "bg-amber-50" },
    ], [t, showToast, setCurrentPage]);

    const medicalAidServices = useMemo(() => [
        { icon: <BloodBankIcon className="w-5 h-5 text-red-600" />, label: t('bloodBank'), onClick: () => navigateToService('findBloodBanks'), color: "bg-red-50", desc: "Blood donors" },
        { icon: <SyringeIcon className="w-5 h-5 text-blue-600" />, label: t('bookVaccination'), onClick: () => navigateToService('bookVaccination'), color: "bg-blue-50", desc: "Vaccine slots" },
        { icon: <PregnantWomanIcon className="w-5 h-5 text-pink-600" />, label: t('momsCare'), onClick: () => navigateToService('momsCare'), color: "bg-pink-50", desc: "Maternity aid" },
        { icon: <AmbulanceIcon className="w-5 h-5 text-orange-600" />, label: t('ambulance'), onClick: () => navigateToService('emergencyAmbulance'), color: "bg-orange-50", desc: "108 Dispatch" },
    ], [t, navigateToService]);

    // Story Carousel Scroll Controls for Desktop
    const storyContainerRef = useRef<HTMLDivElement>(null);

    const scrollStoriesLeft = () => {
        if (storyContainerRef.current) {
            storyContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' });
        }
    };

    const scrollStoriesRight = () => {
        if (storyContainerRef.current) {
            storyContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' });
        }
    };

    return (
        <div className="bg-stone-100 min-h-screen w-full pb-32">
            
            {/* INSTAGRAM STYLED TOP NAVIGATION BAR (STICKY ACROSS ALL DEVICES) */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-xs px-3 sm:px-6 md:px-8 py-2.5">
                <div className="w-full max-w-[1440px] mx-auto flex items-center justify-between gap-3">
                    
                    {/* District Selector Dropdown */}
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-brand-100/90 text-crimson-800 flex items-center justify-center shadow-xs flex-shrink-0">
                            <LocationMarkerIcon className="w-4 h-4 text-crimson-700" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-stone-400 uppercase tracking-wider block leading-tight">District Location</span>
                            <select
                                value={selectedDistrict}
                                onChange={(e) => setSelectedDistrict(e.target.value)}
                                className="text-xs font-black text-stone-900 bg-stone-100 hover:bg-stone-200/80 px-2.5 py-1 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                            >
                                {(TN_DISTRICTS.includes(selectedDistrict) ? TN_DISTRICTS : [selectedDistrict, ...TN_DISTRICTS]).map(dist => (
                                    <option key={dist} value={dist}>
                                        {dist} {dist === userNativeDistrict ? ' (Native)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Quick Bribe Recorder Button & AI Shortcut */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            onClick={() => setIsBriberyModalOpen(true)}
                            className="relative group bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center gap-1.5"
                            title="Report Bribery with Live Video to DVAC"
                        >
                            <span className="w-2 h-2 rounded-full bg-white animate-ping absolute top-1 right-1" />
                            <VideoCameraIcon className="w-4 h-4 text-white" />
                            <span className="text-xs font-black tracking-tight hidden sm:inline">Record Bribe</span>
                        </button>

                        <button
                            onClick={() => setCurrentPage(Page.TNAIAssistant)}
                            className="bg-brand-50 hover:bg-brand-100 border border-brand-200/80 text-crimson-900 px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all"
                        >
                            <AiAssistantIcon className="w-4 h-4 text-crimson-700" />
                            <span className="hidden md:inline">AI Portal Assistant</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* INSTAGRAM RESPONSIVE GRID LAYOUT (CENTERED FEED + INSTAGRAM SIDEBAR ON DESKTOP) */}
            <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 md:px-8 py-4 sm:py-6">
                
                <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
                    
                    {/* CENTER COLUMN: INSTAGRAM MAIN FEED ZONE (CENTERED AT MAX-W-[640PX] ON DESKTOP) */}
                    <main className="lg:col-span-7 xl:col-span-7 flex flex-col items-center lg:items-end w-full">
                        
                        <div className="w-full max-w-[640px] space-y-6">

                            {/* 34 MINISTRIES INSTAGRAM STORIES REEL */}
                            <section className="fx-rise bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-stone-200/90 relative overflow-hidden w-full">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-primary-600 animate-pulse shadow-xs" />
                                        <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-stone-900">
                                            34 State Ministries • Live Stories
                                        </h2>
                                    </div>
                                    
                                    {/* Desktop Navigation Control Arrows */}
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={scrollStoriesLeft}
                                            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs transition-all shadow-xs"
                                            aria-label="Scroll left"
                                        >
                                            ←
                                        </button>
                                        <button
                                            onClick={scrollStoriesRight}
                                            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs transition-all shadow-xs"
                                            aria-label="Scroll right"
                                        >
                                            →
                                        </button>
                                    </div>
                                </div>

                                {/* Horizontal Scrolling Story Reels */}
                                <div
                                    ref={storyContainerRef}
                                    className="flex items-center gap-4 sm:gap-5 overflow-x-auto pb-2 pt-1 scrollbar-none scroll-smooth"
                                >
                                    {storyOrder.map(story => { const unread = story.hasUnread && !seen.includes(story.id); return (
                                        <button
                                            key={story.id}
                                            onClick={() => { setActiveStory(story); setSeen(p => p.includes(story.id) ? p : [...p, story.id]); }}
                                            className="flex flex-col items-center flex-shrink-0 group focus:outline-none"
                                        >
                                            <div className="relative">
                                                <div className={`p-0.5 rounded-full ${unread ? 'bg-gradient-to-tr from-amber-400 via-crimson-500 to-crimson-700 shadow-md' : 'bg-stone-200'} transition-transform duration-300 group-hover:scale-105`}>
                                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-white bg-stone-900 relative shadow-inner">
                                                        {story.avatarImg ? (
                                                            <img src={story.avatarImg} alt={story.ministryName} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                        ) : (
                                                            <div className={`w-full h-full ${story.avatarBg} text-white flex items-center justify-center text-xl font-bold`}>
                                                                <BuildingOfficeIcon className="w-6 h-6 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                {unread && (
                                                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full border border-white shadow-xs">
                                                        LIVE
                                                    </span>
                                                )}
                                            </div>

                                            <span className="text-[11px] font-black text-stone-900 mt-2 text-center line-clamp-2 max-w-[85px] leading-snug group-hover:text-crimson-800 transition-colors">
                                                {story.ministryName.split('&')[0]}
                                            </span>
                                        </button>
                                    ); })}
                                </div>
                            </section>

                            {/* NATIVE DISTRICT FEED HEADER BADGE */}
                            <div className="bg-gradient-to-r from-crimson-950 via-slate-900 to-teal-950 text-white rounded-2xl p-4 border border-primary-500/30 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-primary-600/20 border border-primary-400/30 text-brand-400 flex items-center justify-center flex-shrink-0">
                                        <BuildingOfficeIcon className="w-5 h-5 text-brand-400" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <LocationMarkerIcon className="w-3.5 h-3.5 text-amber-400" />
                                            <span className="font-black text-xs sm:text-sm text-amber-300">
                                                Native District Feed: {selectedDistrict}
                                            </span>
                                            {selectedDistrict === userNativeDistrict && (
                                                <span className="text-[8px] font-black uppercase bg-primary-600/20 text-brand-300 border border-primary-400/40 px-2 py-0.5 rounded-full">
                                                    Registered
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-stone-300 mt-0.5">
                                            Official bulletins and scheme announcements for citizens in {selectedDistrict}.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setSelectedDistrict(selectedDistrict === 'All Tamil Nadu' ? userNativeDistrict : 'All Tamil Nadu')}
                                    className="bg-white/15 hover:bg-white/25 active:scale-95 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl border border-white/20 transition-all flex-shrink-0"
                                >
                                    {selectedDistrict === 'All Tamil Nadu' ? `Back to ${userNativeDistrict}` : 'View All TN Updates'}
                                </button>
                            </div>

                            {/* SUBMISSION CONFIRMATION BANNER */}
                            {briberyRefSubmitted && (
                                <div className="bg-crimson-950/90 border border-primary-500/40 text-white rounded-2xl p-4 shadow-md flex items-center justify-between gap-4 animate-fadeIn w-full">
                                    <div className="flex items-center gap-3">
                                        <CheckCircleIcon className="w-6 h-6 text-brand-400 flex-shrink-0" />
                                        <div>
                                            <p className="font-bold text-xs text-brand-300">Bribery Evidence Submitted to DVAC Squad</p>
                                            <p className="text-[10px] text-stone-300">Tracking Reference: <span className="font-mono font-bold text-amber-300">{briberyRefSubmitted}</span></p>
                                        </div>
                                    </div>
                                    <button onClick={() => setBriberyRefSubmitted(null)} className="text-xs text-stone-400 hover:text-white">✕</button>
                                </div>
                            )}

                            {/* MINISTRY CATEGORY FILTER PILLS */}
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full">
                                {['All', 'Welfare Scheme', 'District Crop Update', 'Healthcare Alert', 'Public Transport', 'Education Welfare', 'Vigilance & Anti-Bribery'].map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                                            selectedCategory === cat
                                                ? 'bg-primary-800 text-white shadow-sm'
                                                : 'bg-white text-stone-600 hover:bg-stone-200/80 border border-stone-200'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            {/* INSTAGRAM POST MODE FEED */}
                            <div className="space-y-6 w-full">
                                {showingStatewide && <p className="text-xs font-bold text-stone-500 px-1">No updates for {selectedDistrict} yet. Showing news from across Tamil Nadu.</p>}
                                {filteredPosts.length === 0 ? (
                                    <div className="bg-white rounded-3xl p-8 text-center border border-stone-200 shadow-xs w-full">
                                        <p className="text-stone-500 text-sm font-semibold">No posts found for {selectedDistrict} in "{selectedCategory}".</p>
                                        <button
                                            onClick={() => { setSelectedDistrict('All Tamil Nadu'); setSelectedCategory('All'); }}
                                            className="mt-3 text-xs font-bold text-crimson-700 underline"
                                        >
                                            Reset filters to view all updates
                                        </button>
                                    </div>
                                ) : (
                                    filteredPosts.map(post => {
                                        const isTA = !!translatedPostIds[post.id];
                                        return (
                                            <article
                                                key={post.id}
                                                className="bg-white rounded-3xl border border-stone-200/90 shadow-xs overflow-hidden transition-all hover:shadow-md group w-full"
                                            >
                                                {/* Post Header */}
                                                <div className="p-4 flex items-center justify-between border-b border-stone-100">
                                                    <div className="flex items-center gap-3 cursor-pointer active:opacity-70" role="button" tabIndex={0} aria-label={`Open ${post.ministryName} profile`} onClick={() => setProfileMinistryId(post.ministryId)}>
                                                        <div className="w-10 h-10 rounded-full overflow-hidden border border-stone-200 shadow-xs flex-shrink-0 bg-stone-900">
                                                            {post.ministryImg ? (
                                                                <img src={post.ministryImg} alt={post.ministryName} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full bg-primary-700 text-white flex items-center justify-center font-bold text-base">
                                                                    <BuildingOfficeIcon className="w-5 h-5 text-white" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-1.5">
                                                                <h3 className="font-extrabold text-stone-900 text-xs sm:text-sm">{post.ministryName}</h3>
                                                                {post.isVerified && (
                                                                    <span className="w-3.5 h-3.5 bg-primary-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold" title="Verified Ministry">
                                                                        ✓
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2 text-[10px] text-stone-400 font-semibold mt-0.5">
                                                                <LocationMarkerIcon className="w-3 h-3 text-stone-400 inline" />
                                                                <span>{post.district} District</span>
                                                                <span>•</span>
                                                                <span>{post.timestamp}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => handleToggleBookmark(post.id)}
                                                        className={`p-2 rounded-full transition-colors ${post.isBookmarked ? 'text-amber-500 bg-amber-50' : 'text-stone-400 hover:text-stone-600'}`}
                                                        title="Save to bookmarks"
                                                    >
                                                        <ShieldCheckIcon className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {/* Visual Media Graphic Area */}
                                                <div className="relative w-full aspect-video sm:aspect-[16/9] bg-stone-950 overflow-hidden">
                                                    <img
                                                        src={post.mediaUrl}
                                                        alt={post.headline}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                    <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-amber-300 text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-white/20 shadow-md">
                                                        {post.category}
                                                    </div>
                                                </div>

                                                {/* Action Bar (Real Vector Icons) */}
                                                <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                                                    <div className="flex items-center gap-4">
                                                        {/* Heart / Like */}
                                                        <button
                                                            onClick={() => handleToggleLike(post.id)}
                                                            className="flex items-center gap-1.5 text-stone-700 hover:text-red-600 transition-colors"
                                                        >
                                                            <HeartIcon className={`w-5 h-5 transition-transform active:scale-125 ${post.isLiked ? 'text-red-500 fill-red-500' : 'text-stone-500'}`} />
                                                            <span className="text-xs font-black text-stone-800">
                                                                {post.likesCount.toLocaleString()}
                                                            </span>
                                                        </button>

                                                        {/* Comment */}
                                                        <button
                                                            onClick={() => setCommentingPost(post)}
                                                            className="flex items-center gap-1.5 text-stone-700 hover:text-crimson-700 transition-colors"
                                                        >
                                                            <DocumentTextIcon className="w-5 h-5 text-stone-500 hover:text-crimson-700" />
                                                            <span className="text-xs font-black text-stone-800">
                                                                {post.commentsCount}
                                                            </span>
                                                        </button>

                                                        {/* Share */}
                                                        <button
                                                            onClick={() => handleSharePost(post)}
                                                            className="text-stone-500 hover:text-blue-600 transition-colors"
                                                            title="Share bulletin"
                                                        >
                                                            <ArrowRightIcon className="w-4 h-4 text-stone-500" />
                                                        </button>
                                                    </div>

                                                    {/* Accessibility Tools: Voice Audio TTS & Tamil Translate */}
                                                    <div className="flex items-center gap-1.5">
                                                        {/* Speak Aloud TTS */}
                                                        <button
                                                            onClick={() => handleSpeakPost(post)}
                                                            className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                                                                speakingPostId === post.id
                                                                    ? 'bg-red-600 text-white animate-pulse shadow-sm'
                                                                    : 'bg-brand-50 text-crimson-800 border border-brand-200/80 hover:bg-brand-100'
                                                            }`}
                                                            title="Read aloud for native citizens"
                                                        >
                                                            <MicrophoneIcon className="w-3.5 h-3.5" />
                                                            <span>{speakingPostId === post.id ? 'Stop' : 'Listen'}</span>
                                                        </button>

                                                        {/* Tamil Translate Toggle */}
                                                        <button
                                                            onClick={() => handleToggleTranslate(post.id)}
                                                            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
                                                                isTA
                                                                    ? 'bg-amber-400 text-stone-950 border-amber-500 font-black'
                                                                    : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                                                            }`}
                                                        >
                                                            {isTA ? 'English' : 'தமிழ்'}
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Caption & Content */}
                                                <div className="p-4 space-y-3">
                                                    <h4 className="font-extrabold text-stone-900 text-sm sm:text-base leading-snug">
                                                        {isTA ? post.headlineTA : post.headline}
                                                    </h4>

                                                    <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                                                        {isTA ? post.bodyTA : post.body}
                                                    </p>

                                                    {/* Highlights Box */}
                                                    {post.highlights && post.highlights.length > 0 && (
                                                        <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100 space-y-1">
                                                            {post.highlights.map((h, i) => (
                                                                <div key={i} className="flex items-center gap-2 text-xs text-stone-700 font-medium">
                                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-crimson-600 flex-shrink-0" />
                                                                    <span>{h}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Tamil Summary Box */}
                                                    {!isTA && post.bodyTA && (
                                                        <div className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 text-xs text-amber-950">
                                                            <span className="font-black text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded text-[9px] uppercase mr-1">Tamil Summary</span>
                                                            <span>{post.bodyTA}</span>
                                                        </div>
                                                    )}

                                                    {/* Hashtags */}
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        {post.hashtags.map(h => (
                                                            <span key={h} className="text-[10px] font-bold text-crimson-700 bg-brand-50 px-2 py-0.5 rounded-md">
                                                                {h}
                                                            </span>
                                                        ))}
                                                    </div>

                                                    {/* Direct Scheme CTA Button */}
                                                    {post.actionBtn && (
                                                        <div className="pt-2">
                                                            <button
                                                                onClick={() => {
                                                                    if (post.actionBtn?.phone) {
                                                                        showToast(`Calling DVAC Hotline: ${post.actionBtn.phone}`);
                                                                    } else if (post.actionBtn?.page) {
                                                                        setCurrentPage(post.actionBtn.page);
                                                                    } else if (post.actionBtn?.serviceId) {
                                                                        navigateToService(post.actionBtn.serviceId);
                                                                    }
                                                                }}
                                                                className="w-full py-3 bg-primary-800 hover:bg-crimson-900 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
                                                            >
                                                                <span>{isTA ? post.actionBtn.labelTA : post.actionBtn.label}</span>
                                                                <span>→</span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </article>
                                        );
                                    })
                                )}
                            </div>

                            {/* MOBILE ONLY FEATURES ACCORDION SECTION (< lg:) */}
                            <div className="lg:hidden w-full space-y-6 pt-4 border-t border-stone-200">
                                
                                {/* DVAC Card on Mobile */}
                                <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 rounded-3xl p-5 text-white shadow-md border border-red-500/30 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <VideoCameraIcon className="w-6 h-6 text-red-400" />
                                            <div>
                                                <h3 className="font-extrabold text-sm text-white">Report Bribery Proof</h3>
                                                <p className="text-[10px] text-stone-400">DVAC Confidential Hotline</p>
                                            </div>
                                        </div>
                                        <span className="text-[8px] font-black uppercase bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded-full">
                                            Confidential
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => setIsBriberyModalOpen(true)}
                                        className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                                    >
                                        <VideoCameraIcon className="w-4 h-4 text-white" />
                                        <span>Record Live Video Proof</span>
                                    </button>
                                </div>

                                {/* Live District Pulse on Mobile */}
                                <div className="bg-white rounded-3xl p-4 shadow-xs border border-stone-200/90 space-y-3">
                                    <SectionHeader title={`Live ${selectedDistrict} Pulse`} />
                                    <CityPulseBar pulse={pulse} />
                                </div>

                                {/* Emergency Hotlines on Mobile */}
                                <div className="bg-white rounded-3xl p-4 shadow-xs border border-stone-200/90 space-y-3">
                                    <SectionHeader title={t('emergencyServices')} />
                                    <div className="grid grid-cols-2 gap-2">
                                        {emergencyServices.map(service => <QuickServiceCard key={service.label} {...service} />)}
                                    </div>
                                </div>

                            </div>

                        </div>
                    </main>

                    {/* RIGHT COLUMN: INSTAGRAM STICKY SIDEBAR (380px WIDE - VISIBLE ON DESKTOP LG & XL) */}
                    <aside className="lg:col-span-5 xl:col-span-5 hidden lg:block sticky top-20 space-y-6 w-full max-w-[380px]">

                        {/* CITIZEN PROFILE & NATIVE DISTRICT CARD */}
                        <div className="bg-white rounded-3xl p-5 shadow-xs border border-stone-200/90 space-y-3">
                            <div className="flex items-center gap-3">
                                <img
                                    src={user?.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                                    alt="Profile"
                                    className="w-12 h-12 rounded-full object-cover ring-2 ring-primary-500/40 shadow-xs"
                                />
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-extrabold text-sm text-stone-900 truncate">{user?.name || 'Citizen Portal User'}</h3>
                                    <div className="flex items-center gap-1.5 text-xs text-crimson-700 font-bold mt-0.5">
                                        <LocationMarkerIcon className="w-3.5 h-3.5" />
                                        <span className="truncate">{userNativeDistrict} District</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* DVAC ANTI-CORRUPTION BRIBE WHISTLEBLOWER CARD */}
                        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 rounded-3xl p-5 text-white shadow-lg border border-red-500/30 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-2xl bg-red-600/30 border border-red-500/40 text-red-400 flex items-center justify-center">
                                        <VideoCameraIcon className="w-5 h-5 text-red-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-extrabold text-sm text-white">Report Bribery Proof</h3>
                                        <p className="text-[10px] text-stone-400">DVAC Confidential Hotline</p>
                                    </div>
                                </div>
                                <span className="text-[8px] font-black uppercase bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded-full">
                                    Confidential
                                </span>
                            </div>

                            <p className="text-xs text-stone-300 leading-relaxed">
                                Record encrypted live video proof of any bribe demands with automatic location tagging. 100% anonymous & protected by law.
                            </p>

                            <button
                                onClick={() => setIsBriberyModalOpen(true)}
                                className="w-full py-3 bg-red-600 hover:bg-red-500 active:scale-95 text-white font-extrabold text-xs rounded-2xl transition-all shadow-md flex items-center justify-center gap-2"
                            >
                                <VideoCameraIcon className="w-4 h-4 text-white" />
                                <span>Record Live Video Proof</span>
                            </button>
                        </div>

                        {/* AI INTELLIGENCE CORE BRIEFING CARD */}
                        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-crimson-950 rounded-3xl p-5 text-white shadow-lg border border-white/10 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 bg-brand-400 rounded-full animate-pulse" />
                                    <span className="text-xs font-black text-brand-400 uppercase tracking-widest">AI Intelligence Core</span>
                                </div>
                                <span className="text-[10px] text-stone-400 font-bold">{selectedDistrict}</span>
                            </div>

                            <p className="text-xs font-semibold leading-relaxed text-stone-100">
                                {aiBriefing || 'Analyzing municipal streams, environmental sensors & state announcements...'}
                            </p>

                            <button
                                onClick={() => setCurrentPage(Page.TNAIAssistant)}
                                className="w-full py-2.5 bg-brand-400 hover:bg-brand-300 text-slate-950 font-black text-xs rounded-2xl transition-all shadow-md flex items-center justify-center gap-2"
                            >
                                <AiAssistantIcon className="w-4 h-4 text-slate-950" /> Ask AI Assistant
                            </button>
                        </div>

                        {/* LIVE DISTRICT PULSE */}
                        <div className="bg-white rounded-3xl p-5 shadow-xs border border-stone-200/90 space-y-3">
                            <SectionHeader title={`Live ${selectedDistrict} Pulse`} subtitle="Real-time sensors" />
                            <CityPulseBar pulse={pulse} />
                        </div>

                        {/* MEDICAL & HEALTHCARE SERVICES */}
                        <div className="bg-white rounded-3xl p-5 shadow-xs border border-stone-200/90 space-y-3">
                            <SectionHeader title="Medical & Healthcare" />
                            <div className="grid grid-cols-2 gap-2">
                                {medicalAidServices.map(service => <QuickServiceCard key={service.label} {...service} />)}
                            </div>
                        </div>

                        {/* EMERGENCY HOTLINES */}
                        <div className="bg-white rounded-3xl p-5 shadow-xs border border-stone-200/90 space-y-3">
                            <SectionHeader title={t('emergencyServices')} />
                            <div className="grid grid-cols-2 gap-2">
                                {emergencyServices.map(service => <QuickServiceCard key={service.label} {...service} />)}
                            </div>
                        </div>

                    </aside>

                </div>
            </div>

            {/* CONSTANT PERSISTENT FLOATING SOS EMERGENCY BUTTON */}
            <div className="fixed bottom-20 right-5 sm:right-8 z-[70]">
                <button
                    onMouseDown={handleSosPressStart}
                    onTouchStart={handleSosPressStart}
                    onMouseUp={handleSosPressEnd}
                    onTouchEnd={handleSosPressEnd}
                    className="w-15 h-15 sm:w-16 sm:h-16 bg-red-600 hover:bg-red-500 text-white rounded-full shadow-[0_10px_35px_rgba(220,38,38,0.6)] flex items-center justify-center focus:outline-none transition-transform active:scale-90 relative"
                    title="Hold 2s for Emergency SOS Dispatch"
                >
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                        <circle className="text-red-400/30" stroke="currentColor" strokeWidth="6" cx="50" cy="50" r="46" fill="transparent" />
                        <circle
                            className="text-white transition-all duration-100"
                            stroke="currentColor" strokeWidth="6" strokeLinecap="round" cx="50" cy="50" r="46" fill="transparent"
                            strokeDasharray={2 * Math.PI * 46}
                            strokeDashoffset={(2 * Math.PI * 46) * (1 - sosHoldProgress)}
                            transform="rotate(-90 50 50)"
                        />
                    </svg>
                    <SOSIcon className="w-7 h-7 z-10 animate-pulse text-white" />
                </button>
            </div>

            {/* Ministry profile (opens when a ministry icon or name is tapped) */}
            <MinistryProfileModal
                ministryId={profileMinistryId}
                posts={posts}
                onClose={() => setProfileMinistryId(null)}
                onOpenPost={(post) => setCommentingPost(post)}
                onOpenStory={(st) => { setActiveStory(st); setSeen(p => p.includes(st.id) ? p : [...p, st.id]); }}
                onNavigatePage={setCurrentPage}
                onNavigateService={navigateToService}
            />

            {/* Instagram Story Viewer Modal */}
            <MinistryStoryViewerModal
                story={activeStory}
                onOpenProfile={(id) => { setActiveStory(null); setProfileMinistryId(id); }}
                onClose={() => setActiveStory(null)}
                onNavigatePage={setCurrentPage}
                onNavigateService={navigateToService}
                onOpenBribeModal={() => setIsBriberyModalOpen(true)}
            />

            {/* Post Comments Drawer Modal */}
            <MinistryPostCommentModal
                post={commentingPost}
                onClose={() => setCommentingPost(null)}
                onAddComment={handleAddComment}
            />

            {/* Bribery Live Video Proof Modal */}
            <BriberyReportModal
                isOpen={isBriberyModalOpen}
                onClose={() => setIsBriberyModalOpen(false)}
                onSubmitted={(refNo) => {
                    setBriberyRefSubmitted(refNo);
                    setIsBriberyModalOpen(false);
                    showToast(`Report submitted to DVAC! Tracking Ref: ${refNo}`);
                }}
            />
        </div>
    );
};

export default HomePage;