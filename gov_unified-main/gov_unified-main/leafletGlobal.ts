// Leaflet plugins (marker clusters, heat map) expect a global `L`.
// Bundling Leaflet ourselves (instead of a CDN script) keeps the app working
// offline-first and inside the Android app.
import L from 'leaflet';
(window as any).L = L;
export default L;
