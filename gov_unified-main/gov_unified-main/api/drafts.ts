/** Complaints written while offline are kept on the phone and sent when the network returns. */
const KEY = 'UNIFIED_OFFLINE_DRAFTS_V1';
const MAX_MEDIA = 1_500_000; // chars; larger media is dropped so storage never overflows

const read = (): any[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = (list: any[]) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full */ } };

export const drafts = {
  count: () => read().length,
  add(data: any) {
    const slim = { ...data };
    if (typeof slim.photo === 'string' && slim.photo.length > MAX_MEDIA) delete slim.photo;
    delete slim.video;
    write([...read(), { ...slim, _draftAt: Date.now() }]);
  },
  /** Sends every draft; keeps the ones that still fail. Returns how many went through. */
  async flush(send: (d: any) => Promise<unknown>): Promise<number> {
    const list = read(); if (!list.length) return 0;
    const left: any[] = []; let sent = 0;
    for (const d of list) {
      try { await send(d); sent++; } catch (e: any) { if (e?.status === 0 || e?.status >= 500) left.push(d); }
    }
    write(left); return sent;
  },
};
