/**
 * native.ts - thin wrappers so the same code works in the browser and in the
 * Android app (Capacitor). Every call is safe to make on the web.
 */
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Geolocation } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';

export const isNative = () => Capacitor.isNativePlatform();

export const haptic = {
  tap: () => { Haptics.impact({ style: ImpactStyle.Light }).catch(() => navigator.vibrate?.(10)); },
  press: () => { Haptics.impact({ style: ImpactStyle.Medium }).catch(() => navigator.vibrate?.(20)); },
  success: () => { Haptics.notification({ type: NotificationType.Success }).catch(() => navigator.vibrate?.([20, 40, 20])); },
  warning: () => { Haptics.notification({ type: NotificationType.Warning }).catch(() => navigator.vibrate?.([60, 40, 60])); },
  sos: () => { Haptics.vibrate({ duration: 400 }).catch(() => navigator.vibrate?.([300, 100, 300])); },
};

export interface GeoFix {
  lat: number; lng: number; accuracy?: number; speed?: number; heading?: number;
}

const toFix = (p: GeolocationPosition | any): GeoFix => ({
  lat: p.coords.latitude, lng: p.coords.longitude,
  accuracy: p.coords.accuracy ?? undefined, speed: p.coords.speed ?? undefined, heading: p.coords.heading ?? undefined,
});

/** One position fix; resolves null if the user refuses or GPS is unavailable. */
export async function getPosition(timeoutMs = 8000): Promise<GeoFix | null> {
  try {
    if (isNative()) {
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted') await Geolocation.requestPermissions();
    }
    const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 5000 });
    return toFix(p);
  } catch {
    return null;
  }
}

/** Continuous position updates. Returns a function that stops them. */
export async function watchPosition(onFix: (f: GeoFix) => void): Promise<() => void> {
  try {
    if (isNative()) {
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted') await Geolocation.requestPermissions();
    }
    const id = await Geolocation.watchPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 2000 }, (pos, err) => {
      if (pos && !err) onFix(toFix(pos));
    });
    return () => { Geolocation.clearWatch({ id }).catch(() => {}); };
  } catch {
    return () => {};
  }
}

export async function batteryLevel(): Promise<number | undefined> {
  try {
    const b = await (navigator as any).getBattery?.();
    return b ? Math.round(b.level * 100) : undefined;
  } catch { return undefined; }
}

export async function isOnline(): Promise<boolean> {
  try { return (await Network.getStatus()).connected; } catch { return navigator.onLine; }
}

export function onNetworkChange(cb: (online: boolean) => void): () => void {
  let handle: { remove: () => void } | null = null;
  Network.addListener('networkStatusChange', s => cb(s.connected)).then(h => { handle = h; }).catch(() => {});
  const on = () => cb(true), off = () => cb(false);
  window.addEventListener('online', on); window.addEventListener('offline', off);
  return () => { handle?.remove(); window.removeEventListener('online', on); window.removeEventListener('offline', off); };
}
