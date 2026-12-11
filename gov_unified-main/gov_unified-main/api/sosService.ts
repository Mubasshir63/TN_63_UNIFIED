/**
 * sosService.ts - the emergency flow, kept outside React so it keeps running
 * even if a screen closes.
 *
 *  1. start()  : alert is sent to the server IMMEDIATELY (not after the video).
 *                If there is no network it keeps retrying every 3 seconds.
 *  2. While live: the phone's GPS position is sent every ~5 seconds.
 *  3. attachVideo(): the recorded clip is uploaded when it is ready.
 *  4. end()    : tells the server the person is safe and stops everything.
 */
import { apiPatch, apiPost, apiPostForm, apiGet } from './apiClient';
import { getPosition, watchPosition, batteryLevel, haptic } from './native';
import type { User } from '../types';

export type SosPhase = 'idle' | 'sending' | 'live' | 'retrying' | 'ended';
export interface SosContact { id: number; name: string; phoneNumber: string; }
export interface SosState {
  phase: SosPhase;
  alertId: number | null;
  lastFixAt: number | null;
  lastSyncAt: number | null;
  hasGps: boolean;
  videoUploaded: boolean;
  position: { lat: number; lng: number } | null;
  contacts: SosContact[];
}

const SEND_INTERVAL_MS = 5000;
const RETRY_MS = 3000;

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const [meta, b64] = dataUrl.split(',');
    const mime = /data:(.*?);base64/.exec(meta)?.[1] || 'video/webm';
    const bin = atob(b64); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  } catch { return null; }
}

class SosService {
  private state: SosState = { phase: 'idle', alertId: null, lastFixAt: null, lastSyncAt: null, hasGps: false, videoUploaded: false, position: null, contacts: [] };
  private listeners = new Set<(s: SosState) => void>();
  private stopWatch: (() => void) | null = null;
  private sendTimer: ReturnType<typeof setInterval> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingVideo: string | null = null;
  private fallback: { lat: number; lng: number } | null = null;
  private user: User | null = null;

  getState() { return this.state; }
  subscribe(cb: (s: SosState) => void) { this.listeners.add(cb); return () => { this.listeners.delete(cb); }; }
  private set(patch: Partial<SosState>) { this.state = { ...this.state, ...patch }; this.listeners.forEach(l => l(this.state)); }

  async start(user: User) {
    if (this.state.phase === 'sending' || this.state.phase === 'live' || this.state.phase === 'retrying') return;
    this.user = user;
    this.fallback = user.location?.coords ?? null;
    this.set({ phase: 'sending', alertId: null, lastFixAt: null, lastSyncAt: null, hasGps: false, videoUploaded: false, position: null });
    haptic.sos();
    this.loadContacts();

    // Start watching GPS straight away so every later update is fresh.
    this.stopWatch = await watchPosition(fix => {
      this.set({ hasGps: true, lastFixAt: Date.now(), position: { lat: fix.lat, lng: fix.lng } });
      this.latest = fix;
    });
    await this.trySend();
  }

  private latest: { lat: number; lng: number; accuracy?: number; speed?: number; heading?: number } | null = null;

  private async currentPosition() {
    if (this.latest) return this.latest;
    const p = await getPosition(6000);
    if (p) { this.latest = p; this.set({ hasGps: true, position: { lat: p.lat, lng: p.lng }, lastFixAt: Date.now() }); return p; }
    return this.fallback ? { ...this.fallback } : null; // last known / registered district
  }

  private async trySend() {
    if (this.state.phase === 'ended' || this.state.phase === 'idle') return;
    try {
      const pos = await this.currentPosition();
      if (!pos) throw new Error('no position');
      const alert: any = await apiPost('/sos/start', {
        latitude: pos.lat, longitude: pos.lng, accuracy: pos.accuracy, speed: pos.speed, heading: pos.heading,
        batteryLevel: await batteryLevel(), deviceInfo: { ua: navigator.userAgent },
      });
      this.set({ phase: 'live', alertId: alert.id, lastSyncAt: Date.now() });
      haptic.success();
      this.sendTimer = setInterval(() => this.pushLocation(), SEND_INTERVAL_MS);
      if (this.pendingVideo) { const v = this.pendingVideo; this.pendingVideo = null; this.attachVideo(v); }
    } catch {
      this.set({ phase: 'retrying' });
      this.retryTimer = setTimeout(() => this.trySend(), RETRY_MS);
    }
  }

  private async pushLocation() {
    const { alertId, phase } = this.state;
    if (!alertId || phase === 'ended') return;
    const pos = await this.currentPosition();
    if (!pos) return;
    try {
      await apiPatch('/sos/update-location', {
        sosAlertId: alertId, latitude: pos.lat, longitude: pos.lng,
        accuracy: pos.accuracy, speed: pos.speed, heading: pos.heading, batteryLevel: await batteryLevel(),
      });
      this.set({ lastSyncAt: Date.now(), phase: 'live' });
    } catch (e: any) {
      if (e?.status === 409) { this.cleanup(); this.set({ phase: 'ended' }); }
      else this.set({ phase: 'retrying' }); // keeps trying on the next tick
    }
  }

  async attachVideo(dataUrl: string) {
    if (!dataUrl) return;
    if (!this.state.alertId) { this.pendingVideo = dataUrl; return; }
    const blob = dataUrlToBlob(dataUrl);
    if (!blob) return;
    const form = new FormData();
    form.append('video', blob, 'sos.webm');
    form.append('sosAlertId', String(this.state.alertId));
    try { await apiPostForm('/sos/upload-video', form); this.set({ videoUploaded: true }); }
    catch { /* video is a bonus: location alert is already live */ }
  }

  async loadContacts() {
    try { const list = await apiGet<SosContact[]>('/emergency-contacts'); this.set({ contacts: Array.isArray(list) ? list : [] }); }
    catch { /* optional */ }
  }

  /** Link that opens the SMS app with the person's live position. */
  familyMessageUrl(): string | null {
    const { contacts, position } = this.state;
    if (!contacts.length) return null;
    const p = position || this.fallback;
    const where = p ? ` My location: https://maps.google.com/?q=${p.lat},${p.lng}` : '';
    const body = encodeURIComponent(`EMERGENCY - I need help. Sent from Unified SOS.${where}`);
    const numbers = contacts.map(c => c.phoneNumber).join(',');
    return `sms:${numbers}?body=${body}`;
  }

  async end() {
    const id = this.state.alertId;
    this.cleanup();
    this.set({ phase: 'ended' });
    if (id) { try { await apiPost('/sos/complete', { sosAlertId: id }); } catch { /* server also times out stale alerts */ } }
    setTimeout(() => this.set({ phase: 'idle', alertId: null }), 300);
  }

  private cleanup() {
    this.stopWatch?.(); this.stopWatch = null;
    if (this.sendTimer) clearInterval(this.sendTimer); this.sendTimer = null;
    if (this.retryTimer) clearTimeout(this.retryTimer); this.retryTimer = null;
    this.latest = null; this.pendingVideo = null;
  }
}

export const sosService = new SosService();
