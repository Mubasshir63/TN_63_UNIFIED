/**
 * One place that adds the map background, so every map in the app looks and behaves the same.
 *
 * - With a Google Maps key (VITE_GOOGLE_MAPS_KEY at build time, or ?gmaps=KEY once in the address bar for a demo),
 *   the background is Google Maps. All our markers, clusters and heat layers stay the same.
 * - Without a key it falls back to free CARTO/OpenStreetMap tiles, so the app never shows a blank map.
 *
 * Both are tuned for smooth panning: tiles are kept around the view, and updates wait until the finger stops.
 */
import 'leaflet.gridlayer.googlemutant';

declare const L: any;

const LS = 'unified_gmaps_key';
const SCRIPT_ID = 'gmaps-js';

export function googleKey(): string {
    try {
        const q = new URLSearchParams(location.search).get('gmaps');
        if (q) localStorage.setItem(LS, q);
        if (q === 'off') localStorage.removeItem(LS);
    } catch { /* storage blocked */ }
    let saved = '';
    try { saved = localStorage.getItem(LS) || ''; } catch { /* ignore */ }
    return (import.meta as any).env?.VITE_GOOGLE_MAPS_KEY || saved || '';
}

let loading: Promise<boolean> | null = null;
function loadGoogle(key: string): Promise<boolean> {
    if ((window as any).google?.maps) return Promise.resolve(true);
    if (loading) return loading;
    loading = new Promise(resolve => {
        const s = document.createElement('script');
        s.id = SCRIPT_ID;
        s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async`;
        s.async = true;
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
        setTimeout(() => resolve(!!(window as any).google?.maps), 8000);
    });
    return loading;
}

type Style = 'light' | 'dark' | 'voyager';
const CARTO: Record<Style, string> = {
    voyager: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
};

const TRANSPARENT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
let cssDone = false;
function injectOfflineCss() {
    if (cssDone) return; cssDone = true;
    const el = document.createElement('style');
    el.textContent = `
      .leaflet-container.map-offline { background-color:#F4EBD6;
        background-image: linear-gradient(rgba(143,21,36,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(143,21,36,.07) 1px, transparent 1px);
        background-size: 48px 48px; }
      .leaflet-container.map-offline::after { content:'Offline preview. The street map appears when you are online.';
        position:absolute; left:50%; bottom:150px; transform:translateX(-50%); z-index:500; max-width:80%; text-align:center;
        background:rgba(255,255,255,.92); color:#6b5a3a; font:700 11px/1.3 system-ui,sans-serif; padding:6px 12px; border-radius:999px; box-shadow:0 2px 10px rgba(0,0,0,.15); pointer-events:none; }`;
    document.head.appendChild(el);
}

export function addBaseMap(map: any, style: Style = 'voyager') {
    const free = L.tileLayer(CARTO[style], {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 19,
        keepBuffer: 4,
        updateWhenIdle: true,
        updateWhenZooming: false,
        crossOrigin: true,
        errorTileUrl: TRANSPARENT,
    }).addTo(map);

    // If tiles cannot load (offline, or a sandbox that blocks pictures), show a clean grid instead of broken squares.
    injectOfflineCss();
    let errs = 0, loaded = 0;
    const el = map.getContainer();
    free.on('tileload', (e: any) => { if (e?.tile?.src === TRANSPARENT) return; loaded++; el.classList.remove('map-offline'); });
    free.on('tileerror', () => { errs++; if (!loaded && errs > 2) el.classList.add('map-offline'); });

    const key = googleKey();
    if (key) {
        loadGoogle(key).then(ok => {
            if (!ok || !map._container?.isConnected) return;
            try {
                const g = L.gridLayer.googleMutant({ type: 'roadmap', maxZoom: 20, styles: style === 'dark' ? DARK : undefined });
                g.addTo(map);
                map.removeLayer(free);
            } catch { /* keep the free map */ }
        });
    }
    return free;
}

const DARK = [
    { elementType: 'geometry', stylers: [{ color: '#1d2230' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#9aa4b8' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1d2230' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c3446' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1420' }] },
];
