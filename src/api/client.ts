export class ApiError extends Error {
  readonly status: number;
  /** For an admin route that wants an authenticator code: "enroll" or "verify". */
  readonly mfa?: string;

  constructor(status: number, message: string, mfa?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.mfa = mfa;
  }
}

/** Fired when an admin route asks for an authenticator code (the session's code ran out). */
export const MFA_EVENT = 'wera:mfa';

function mfaStep(text: string): string | undefined {
  try {
    const parsed = JSON.parse(text) as { mfa?: unknown };
    return typeof parsed.mfa === 'string' ? parsed.mfa : undefined;
  } catch {
    return undefined;
  }
}

/** The message to show for a failed request: the server's, or `fallback` when it never answered. */
export function errorMessage(err: unknown, fallback = 'Network error'): string {
  return err instanceof ApiError ? err.message : fallback;
}

/** Like errorMessage, but null when there is no error (for optional error slots). */
export function errorOrNull(err: unknown): string | null {
  return err ? errorMessage(err) : null;
}

/**
 * What a failed response says: the API's own error, a short plain-text
 * reason, or (for a proxy's HTML error page when the API is down) what
 * happened in words, never the page itself.
 */
export function failureMessage(res: { status: number; statusText: string }, text: string): string {
  try {
    const parsed = JSON.parse(text) as { error?: unknown };
    if (typeof parsed.error === 'string' && parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  const plain = text.trim();
  if (plain && plain.length <= 200 && !/^</.test(plain)) return plain;
  if ((res.status >= 502 && res.status <= 504) || res.status >= 520) {
    return `Wera's server isn't answering (error ${res.status}). It may be restarting; try again in a minute.`;
  }
  return `${res.status} ${res.statusText}`.trim();
}

/** Fired when a request comes back 401: the session is gone. */
export const UNAUTHORIZED_EVENT = 'wera:unauthorized';

// Same-origin fetch wrapper: relative paths only, so it works unchanged
// behind the Vite dev proxy, nginx, and Vercel rewrites. The session is an
// HTTP-only cookie the browser sends on its own. FormData bodies keep the
// browser's multipart Content-Type.
async function request(path: string, init?: RequestInit): Promise<Response> {
  const json = init?.body != null && !(init.body instanceof FormData);
  const res = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: json ? { 'Content-Type': 'application/json', ...init?.headers } : init?.headers,
  });
  if (res.status === 401 && !path.startsWith('/api/auth/') && !path.startsWith('/api/admin/mfa')) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const mfa = res.status === 403 ? mfaStep(text) : undefined;
    if (mfa && !path.startsWith('/api/admin/mfa')) window.dispatchEvent(new Event(MFA_EVENT));
    throw new ApiError(res.status, failureMessage(res, text), mfa);
  }
  return res;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await request(path, init);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Like api, for responses that are not JSON (an email preview). */
export async function apiText(path: string): Promise<string> {
  return (await request(path)).text();
}
