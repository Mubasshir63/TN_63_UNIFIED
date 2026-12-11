/**
 * apiClient.ts
 * One place for talking to the Unified backend. Adds the JWT, a request
 * timeout, and turns server errors into readable messages.
 *
 * VITE_BACKEND_URL is set at build time (Vercel / Android build).
 */

const RAW_URL = (import.meta.env.VITE_BACKEND_URL as string | undefined) ?? 'http://localhost:5000/api';
export const BACKEND_URL = RAW_URL.replace(/\/+$/, '');

const TOKEN_KEY = 'UNIFIED_JWT_TOKEN';
const TIMEOUT_MS = 20000;

export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage unavailable */ }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown, isForm = false): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your internet connection and try again.', 0);
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 401 && token) {
    // Session expired: clear it and tell the app to show the login page.
    setToken(null);
    window.dispatchEvent(new Event('unified:unauthorized'));
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      message = data.message || data.error || message;
    } catch { /* not JSON */ }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const apiGet = <T>(path: string) => request<T>('GET', path);
export const apiPost = <T>(path: string, body: unknown) => request<T>('POST', path, body);
export const apiPostForm = <T>(path: string, form: FormData) => request<T>('POST', path, form, true);
export const apiPut = <T>(path: string, body: unknown) => request<T>('PUT', path, body);
export const apiPatch = <T>(path: string, body: unknown) => request<T>('PATCH', path, body);
export const apiDelete = <T>(path: string) => request<T>('DELETE', path);
