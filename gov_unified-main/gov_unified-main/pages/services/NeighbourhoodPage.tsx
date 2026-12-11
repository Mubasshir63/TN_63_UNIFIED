import React, { useEffect, useMemo, useState } from 'react';
import ServicePageLayout from './ServicePageLayout';
import { apiGet, apiPost } from '../../api/apiClient';
import { useNotifications } from '../../contexts/NotificationsContext';
import { haptic } from '../../api/native';
import { useTranslation } from '../../hooks/useTranslation';
import { timeAgo } from '../../utils/timeAgo';
import { posterFor } from '../../utils/fallbackImage';

interface BoardItem {
    id: number; title: string; category: string; description: string; location: string; status: string;
    photo?: string | null; createdAt: string; upvotes: number; upvoted: boolean; mine: boolean;
}

const STATUS: Record<string, { label: string; cls: string }> = {
    SUBMITTED: { label: 'stepReceived', cls: 'bg-ink-100 text-ink-700' },
    UNDER_REVIEW: { label: 'stepReviewed', cls: 'bg-brand-100 text-crimson-800' },
    IN_PROGRESS: { label: 'stepWorking', cls: 'bg-amber-100 text-amber-800' },
    RESOLVED: { label: 'stepSolved', cls: 'bg-emerald-100 text-emerald-800' },
};

type Sort = 'top' | 'new';

const NeighbourhoodPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { showToast } = useNotifications() as any;
    const { t } = useTranslation();
    const [items, setItems] = useState<BoardItem[] | null>(null);
    const [error, setError] = useState('');
    const [sort, setSort] = useState<Sort>('top');
    const [open, setOpen] = useState(false);

    const load = async () => {
        try {
            const r: any = await apiGet('/issues/board');
            setItems(r.data || []); setError('');
        } catch { setError('Could not load the board. Check your internet and try again.'); }
    };
    useEffect(() => { load(); }, []);

    const shown = useMemo(() => {
        const list = (items || []).filter(i => open ? i.status !== 'RESOLVED' : true);
        return [...list].sort((a, b) => sort === 'top' ? b.upvotes - a.upvotes || +new Date(b.createdAt) - +new Date(a.createdAt) : +new Date(b.createdAt) - +new Date(a.createdAt));
    }, [items, sort, open]);

    const toggle = async (it: BoardItem) => {
        // optimistic
        setItems(p => (p || []).map(x => x.id === it.id ? { ...x, upvoted: !x.upvoted, upvotes: x.upvotes + (x.upvoted ? -1 : 1) } : x));
        haptic.tap();
        try {
            const r: any = await apiPost(`/issues/${it.id}/upvote`, {});
            setItems(p => (p || []).map(x => x.id === it.id ? { ...x, upvoted: r.upvoted, upvotes: r.upvotes } : x));
        } catch {
            setItems(p => (p || []).map(x => x.id === it.id ? it : x));
            showToast?.('Could not save your support. Try again.');
        }
    };

    return (
        <ServicePageLayout title={t('boardTitle')} subtitle={t('boardSub')} onBack={onBack}>
            <div className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                    <div className="grid grid-cols-2 p-1 bg-ink-100 rounded-xl text-xs font-black flex-1">
                        {([['top', t('mostSupported')], ['new', t('newest')]] as const).map(([k, l]) => (
                            <button key={k} onClick={() => setSort(k)} className={`py-2 rounded-lg transition-all ${sort === k ? 'bg-white text-crimson-800 shadow' : 'text-ink-500'}`}>{l}</button>
                        ))}
                    </div>
                    <button onClick={() => setOpen(v => !v)} className={`px-3 py-2.5 rounded-xl text-xs font-black border-2 transition-all ${open ? 'bg-crimson-600 text-white border-crimson-600' : 'bg-white text-ink-600 border-ink-100'}`}>{t('openOnly')}</button>
                </div>

                {error && <div className="p-4 rounded-2xl bg-crimson-50 text-crimson-700 text-sm font-bold">{error} <button className="underline" onClick={load}>Retry</button></div>}
                {!items && !error && [0, 1, 2].map(i => <div key={i} className="h-28 rounded-2xl bg-ink-100 animate-pulse" />)}
                {items && shown.length === 0 && <div className="text-center py-12 text-ink-500 font-semibold">{t('boardEmpty')}</div>}

                {shown.map((it, idx) => {
                    const st = STATUS[it.status] || STATUS.SUBMITTED;
                    return (
                        <article key={it.id} className="fx-rise bg-white rounded-2xl border border-ink-100 shadow-sm overflow-hidden" style={{ animationDelay: `${Math.min(idx, 6) * 0.05}s` }}>
                            {it.photo && <img src={it.photo || posterFor(it.category, it.category)} alt="" className="w-full h-32 object-cover" />}
                            <div className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="font-black text-ink-900 leading-snug">{it.title}</h3>
                                    <span className={`shrink-0 text-[10px] font-black px-2 py-1 rounded-full ${st.cls}`}>{t(st.label as any)}</span>
                                </div>
                                <p className="text-xs text-ink-500 font-semibold mt-1">{it.category} · {it.location} · {timeAgo(it.createdAt)}</p>
                                <p className="text-sm text-ink-700 mt-2 line-clamp-2">{it.description}</p>
                                <div className="flex items-center justify-between mt-3">
                                    <span className="text-xs font-bold text-ink-500">{t('affected', { n: it.upvotes })}{it.mine ? ` · ${t('yours')}` : ''}</span>
                                    <button onClick={() => toggle(it)} className={`px-4 py-2 rounded-full text-xs font-black transition-all active:scale-95 ${it.upvoted ? 'bg-crimson-600 text-white shadow-md shadow-crimson-900/20' : 'bg-brand-100 text-crimson-800'}`}>
                                        {it.upvoted ? '✓ ' : '+ '}{t('meToo')}
                                    </button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </ServicePageLayout>
    );
};

export default NeighbourhoodPage;
