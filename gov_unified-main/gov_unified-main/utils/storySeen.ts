// Remembers which stories this person has already watched (ring turns grey, like Instagram).
const K = 'unified.stories.seen.v1';
export const seenStories = (): string[] => { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch { return []; } };
export const markStorySeen = (id: string) => {
    const s = seenStories(); if (s.includes(id)) return;
    try { localStorage.setItem(K, JSON.stringify([...s, id])); } catch { /* ignore */ }
};
