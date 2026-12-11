/** Small protections for sign-in and personal data. */

const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const fails = new Map<string, { n: number; until: number; last: number }>();

/** Seconds left on a lockout for this login id, or 0. */
export function lockedFor(id: string): number {
  const f = fails.get(id.toLowerCase());
  if (!f || f.until <= Date.now()) return 0;
  return Math.ceil((f.until - Date.now()) / 1000);
}

export function recordFailure(id: string) {
  const k = id.toLowerCase();
  const now = Date.now();
  const f = fails.get(k);
  const n = f && now - f.last < LOCK_MS ? f.n + 1 : 1;
  fails.set(k, { n, last: now, until: n >= MAX_FAILS ? now + LOCK_MS : 0 });
  if (fails.size > 5000) for (const [key, v] of fails) if (now - v.last > LOCK_MS) fails.delete(key);
}

export const recordSuccess = (id: string) => { fails.delete(id.toLowerCase()); };

/** 123456789012 -> XXXXXXXX9012. The full number never leaves the server. */
export function maskAadhaar(v?: string | null): string | null {
  if (!v) return null;
  const s = String(v);
  return s.length <= 4 ? s : `${"X".repeat(s.length - 4)}${s.slice(-4)}`;
}

/** Remove secrets from a user row before sending it to the app. */
export function safeUser<T extends Record<string, any>>(u: T) {
  const { password, voiceEmbedding, ...rest } = u as any;
  return { ...rest, aadhar_number: maskAadhaar(rest.aadhar_number) };
}
