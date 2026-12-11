import React, { useCallback, useEffect, useState } from 'react';
import { cloudCore } from '../../../api/backendCore';
import { CHENNAI_AREAS, CHENNAI_CONSTITUENCIES, DEPARTMENTS, TN_DISTRICTS } from '../../../data/tnAreas';

type Official = { id: number; full_name: string; email: string; role: string; designation?: string; department?: string; govLevel?: string; village?: string; taluk?: string; constituency?: string; district?: string };

const input = 'w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-amber-400';
const label = 'text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1';

/** State admin: create and see the minister, MLA and officer logins. */
const OfficialsAdminView: React.FC = () => {
    const [list, setList] = useState<Official[]>([]);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const [f, setF] = useState<any>({ role: 'OFFICER', govLevel: 'VILLAGE', district: 'Chennai', department: 'public-works' });
    const set = (k: string, v: string) => setF((p: any) => ({ ...p, [k]: v }));

    const load = useCallback(() => { cloudCore.listOfficials().then(setList).catch(() => setList([])); }, []);
    useEffect(load, [load]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault(); setBusy(true); setMsg(null);
        try {
            await cloudCore.createOfficial(f);
            setMsg({ ok: true, text: `Login created for ${f.full_name}.` });
            setF((p: any) => ({ ...p, full_name: '', email: '', password: '', village: '', taluk: '', designation: '' }));
            load();
        } catch (err: any) { setMsg({ ok: false, text: err?.message || 'Could not create the login.' }); }
        finally { setBusy(false); }
    };

    return (
        <div className="p-4 md:p-6 space-y-6 text-white">
            <header>
                <h1 className="text-xl font-black">Government logins</h1>
                <p className="text-xs text-slate-400 mt-1">A minister tracks a department. An MLA covers a constituency. An officer covers a department in one area. Complaints reach them automatically.</p>
            </header>

            <form onSubmit={submit} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div><span className={label}>Role</span>
                    <select className={input} value={f.role} onChange={e => set('role', e.target.value)}>
                        <option value="MINISTER">Minister (tracks only)</option><option value="MLA">MLA</option><option value="OFFICER">Officer (VAO, RTO, ...)</option>
                    </select></div>
                <div><span className={label}>Full name</span><input required className={input} value={f.full_name || ''} onChange={e => set('full_name', e.target.value)} /></div>
                <div><span className={label}>Post shown to citizens</span><input className={input} placeholder="Village Administrative Officer" value={f.designation || ''} onChange={e => set('designation', e.target.value)} /></div>
                <div><span className={label}>Email (login)</span><input required type="email" className={input} value={f.email || ''} onChange={e => set('email', e.target.value)} /></div>
                <div><span className={label}>Password (8+ characters)</span><input required minLength={8} type="password" autoComplete="new-password" className={input} value={f.password || ''} onChange={e => set('password', e.target.value)} /></div>
                <div><span className={label}>District</span>
                    <select className={input} value={f.district} onChange={e => set('district', e.target.value)}>{TN_DISTRICTS.map(d => <option key={d}>{d}</option>)}</select></div>
                {f.role !== 'MLA' && (
                    <div><span className={label}>Department</span>
                        <select className={input} value={f.department} onChange={e => set('department', e.target.value)}>{DEPARTMENTS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
                )}
                {f.role === 'MLA' && (
                    <div><span className={label}>Constituency</span>
                        <input required list="adm-cons" className={input} value={f.constituency || ''} onChange={e => set('constituency', e.target.value)} />
                        <datalist id="adm-cons">{CHENNAI_CONSTITUENCIES.map(c => <option key={c} value={c} />)}</datalist></div>
                )}
                {f.role === 'OFFICER' && (
                    <>
                        <div><span className={label}>Area level</span>
                            <select className={input} value={f.govLevel} onChange={e => set('govLevel', e.target.value)}>
                                <option value="VILLAGE">Village / ward</option><option value="TALUK">Taluk</option><option value="DISTRICT">Whole district</option><option value="STATE">Whole state</option>
                            </select></div>
                        {f.govLevel === 'VILLAGE' && <div><span className={label}>Village / area</span><input required list="adm-areas" className={input} value={f.village || ''} onChange={e => set('village', e.target.value)} /><datalist id="adm-areas">{CHENNAI_AREAS.map(a => <option key={a} value={a} />)}</datalist></div>}
                        {f.govLevel === 'TALUK' && <div><span className={label}>Taluk</span><input required className={input} value={f.taluk || ''} onChange={e => set('taluk', e.target.value)} /></div>}
                    </>
                )}
                <div className="md:col-span-3 flex items-center gap-3">
                    <button disabled={busy} className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-black rounded-xl text-xs uppercase tracking-wider disabled:opacity-60">{busy ? 'Creating...' : 'Create login'}</button>
                    {msg && <span className={`text-xs font-bold ${msg.ok ? 'text-emerald-400' : 'text-red-400'}`}>{msg.text}</span>}
                </div>
            </form>

            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 text-xs font-black uppercase tracking-widest text-slate-400 border-b border-slate-700">{list.length} government logins</div>
                <ul className="divide-y divide-slate-700/60">
                    {list.map(o => (
                        <li key={o.id} className="px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-900">{o.role}</span>
                            <span className="font-bold text-sm">{o.full_name}</span>
                            <span className="text-xs text-slate-400">{o.email}</span>
                            <span className="text-xs text-slate-300 ml-auto">{[o.designation, o.constituency, o.village, o.taluk, o.department, o.district].filter(Boolean).join(' · ')}</span>
                        </li>
                    ))}
                    {list.length === 0 && <li className="px-4 py-6 text-sm text-slate-400">No logins yet.</li>}
                </ul>
            </div>
        </div>
    );
};
export default OfficialsAdminView;
