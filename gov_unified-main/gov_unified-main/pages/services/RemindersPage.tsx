import React, { useState } from 'react';
import ServicePageLayout from './ServicePageLayout';
import { useTranslation } from '../../hooks/useTranslation';
import { Reminder, loadReminders, saveReminders, daysLeft, nextDue, localISO } from '../../api/reminders';

const PRESETS = ['Electricity bill', 'Water bill', 'Property tax', 'Gas cylinder', 'Vehicle insurance', 'Driving licence renewal', 'Ration card update'];
const today = () => localISO();

const RemindersPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { t } = useTranslation();
    const [list, setList] = useState<Reminder[]>(loadReminders);
    const [title, setTitle] = useState('');
    const [due, setDue] = useState(today());
    const [repeat, setRepeat] = useState<Reminder['repeat']>('monthly');
    const [err, setErr] = useState('');

    const commit = (n: Reminder[]) => { setList(n); saveReminders(n); };
    const add = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim().length < 3) { setErr('Give the reminder a name'); return; }
        setErr('');
        commit([...list, { id: String(Date.now()), title: title.trim(), due, repeat }]);
        setTitle('');
    };
    const done = (r: Reminder) => commit(list.map(x => x.id !== r.id ? x : r.repeat === 'none' ? { ...x, done: true } : { ...x, due: nextDue(r) }));
    const remove = (r: Reminder) => commit(list.filter(x => x.id !== r.id));

    const active = list.filter(r => !r.done).sort((a, b) => a.due.localeCompare(b.due));
    const finished = list.filter(r => r.done);

    const badge = (n: number) => n < 0 ? { t: t('daysOverdue', { n: -n }), c: 'bg-crimson-600 text-white' } : n === 0 ? { t: t('today'), c: 'bg-crimson-600 text-white' } : n <= 3 ? { t: t('daysLeft', { n }), c: 'bg-amber-100 text-amber-800' } : { t: t('daysLeft', { n }), c: 'bg-ink-100 text-ink-600' };

    return (
        <ServicePageLayout title={t('remindersTitle')} subtitle={t('remindersSub')} onBack={onBack}>
            <div className="p-4 space-y-4">
                <form onSubmit={add} className="bg-white rounded-2xl border border-ink-100 p-4 space-y-3 shadow-sm">
                    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
                        {PRESETS.map(p => <button type="button" key={p} onClick={() => setTitle(p)} className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-black border-2 ${title === p ? 'bg-brand-100 border-brand-400 text-crimson-800' : 'border-ink-100 text-ink-600'}`}>{p}</button>)}
                    </div>
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder={t('whatIsDue')} className="w-full px-4 py-3 bg-ink-50 border-2 border-ink-100 rounded-2xl font-semibold focus:border-crimson-500 outline-none" />
                    {err && <p className="text-[11px] font-bold text-crimson-600">{err}</p>}
                    <div className="grid grid-cols-2 gap-2">
                        <input type="date" value={due} min={today()} onChange={e => setDue(e.target.value)} className="px-3 py-3 bg-ink-50 border-2 border-ink-100 rounded-2xl font-semibold text-sm" />
                        <select value={repeat} onChange={e => setRepeat(e.target.value as Reminder['repeat'])} className="px-3 py-3 bg-ink-50 border-2 border-ink-100 rounded-2xl font-semibold text-sm">
                            <option value="none">{t('oneTime')}</option><option value="monthly">{t('everyMonth')}</option><option value="yearly">{t('everyYear')}</option>
                        </select>
                    </div>
                    <button className="fx-shine w-full py-3 rounded-2xl bg-gradient-to-r from-crimson-700 to-crimson-600 text-white font-black active:scale-[.98] transition">{t('addReminder')}</button>
                </form>

                {active.length === 0 && <p className="text-center text-ink-500 font-semibold py-8">{t('noReminders')}</p>}
                {active.map(r => { const b = badge(daysLeft(r.due)); return (
                    <div key={r.id} className="fx-rise flex items-center gap-3 bg-white rounded-2xl border border-ink-100 p-3 shadow-sm">
                        <button aria-label="Mark done" onClick={() => done(r)} className="w-9 h-9 rounded-full border-2 border-ink-200 grid place-items-center text-emerald-600 font-black hover:bg-emerald-50 active:scale-90 transition">✓</button>
                        <div className="flex-1 min-w-0">
                            <p className="font-black text-ink-900 truncate">{r.title}</p>
                            <p className="text-xs text-ink-500 font-semibold">{new Date(r.due + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}{r.repeat !== 'none' ? ` · repeats ${r.repeat === 'monthly' ? 'monthly' : 'yearly'}` : ''}</p>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full ${b.c}`}>{b.t}</span>
                        <button aria-label="Delete" onClick={() => remove(r)} className="text-ink-300 hover:text-crimson-600 px-1 text-lg">×</button>
                    </div>); })}
                {finished.length > 0 && <p className="text-xs text-ink-400 font-bold uppercase tracking-wider pt-2">Done ({finished.length})</p>}
                {finished.map(r => <div key={r.id} className="flex items-center justify-between bg-ink-50 rounded-xl px-3 py-2 text-sm text-ink-400 line-through">{r.title}<button onClick={() => remove(r)} className="no-underline px-2">×</button></div>)}
            </div>
        </ServicePageLayout>
    );
};

export default RemindersPage;
