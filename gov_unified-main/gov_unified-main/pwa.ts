/** Registers the service worker so Unified can be installed and opens fast. */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // Not inside the Android wrapper (it already ships the files) and not in dev.
  const isNative = !!(window as any).Capacitor?.isNativePlatform?.();
  if (isNative || import.meta.env.DEV) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* optional feature */ });
  });
}
