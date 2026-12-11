// Bill and due-date reminders, stored on the phone (works offline, no account needed).
export interface Reminder { id: string; title: string; due: string; repeat: 'none' | 'monthly' | 'yearly'; done?: boolean }
const K = 'unified.reminders.v1';

export const loadReminders = (): Reminder[] => {
    try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch { return []; }
};
export const saveReminders = (r: Reminder[]) => { try { localStorage.setItem(K, JSON.stringify(r)); } catch { /* storage full */ } };

export const localISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const daysLeft = (due: string): number => {
    const d = new Date(due + 'T00:00:00'); const t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((+d - +t) / 86400000);
};

/** Moves a repeating reminder to its next date once it is marked done. */
export const nextDue = (r: Reminder): string => {
    const d = new Date(r.due + 'T00:00:00');
    if (r.repeat === 'monthly') d.setMonth(d.getMonth() + 1); else if (r.repeat === 'yearly') d.setFullYear(d.getFullYear() + 1);
    return localISO(d);
};

export const dueSoon = (): Reminder[] => loadReminders().filter(r => !r.done && daysLeft(r.due) <= 3);
