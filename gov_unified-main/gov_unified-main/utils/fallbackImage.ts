import { HANDS } from '../components/handsData';

/** Never show an empty picture: if an image fails (offline, blocked, removed) swap in a generated one. */
const PALETTES: [string, string][] = [
  ['#8F1524', '#3A0610'], ['#C8102E', '#7A0A1C'], ['#F5B800', '#B87F00'], ['#B01E2F', '#F5B800'], ['#5C0D18', '#C8102E'], ['#FFC20E', '#C8102E'],
];
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const esc = (s: string) => s.replace(/[<>&"']/g, '');
const uri = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

export function avatarFor(name: string): string {
  const initials = esc(name).split(/[\s_-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'U';
  const [a, b] = PALETTES[hash(name) % PALETTES.length];
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><text x="50" y="62" font-family="Inter,Arial,sans-serif" font-size="38" font-weight="800" fill="#fff" text-anchor="middle">${initials}</text></svg>`);
}

export function posterFor(seed: string, label: string): string {
  const [a, b] = PALETTES[hash(seed) % PALETTES.length];
  const t = esc(label).slice(0, 34);
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="660" cy="110" r="150" fill="#fff" fill-opacity=".10"/><circle cx="120" cy="430" r="190" fill="#fff" fill-opacity=".08"/><circle cx="400" cy="200" r="96" fill="#FFF8E1" fill-opacity=".92"/><g transform="translate(328,136) scale(.14)"><path d="${HANDS.k}" fill="#1a1a1a" fill-rule="evenodd"/><path d="${HANDS.y}" fill="#FFC20E"/><path d="${HANDS.r}" fill="#C8102E"/></g>${t ? `<text x="40" y="460" font-family="Inter,Arial,sans-serif" font-size="30" font-weight="700" fill="#fff">${t}</text>` : ''}</svg>`);
}

export function installImageFallback() {
  document.addEventListener('error', (e) => {
    const el = e.target as HTMLImageElement;
    if (!el || el.tagName !== 'IMG' || el.dataset.fb) return;
    if (el.classList.contains('leaflet-tile')) return; // map tiles are handled by the map itself
    el.dataset.fb = '1';
    const src = el.currentSrc || el.src || '';
    const seed = (src.match(/seed=([^&]+)/)?.[1] && decodeURIComponent(src.match(/seed=([^&]+)/)![1])) || el.alt || src;
    const small = (el.clientWidth && el.clientWidth <= 120) || /dicebear|avatar|profile/i.test(src + el.className);
    el.removeAttribute('srcset');
    el.src = small ? avatarFor(seed || 'User') : posterFor(src || seed, el.alt || '');
    el.classList.remove('img-failed');
  }, true);
}
