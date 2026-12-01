// Admin session tokens. Shared by proxy.ts and lib/auth.ts, so this file must
// stay free of `server-only` / next/headers imports.
//
// A token is "<expiry ms>.<signature>", where the signature is an HMAC of the
// expiry keyed by ADMIN_PASSWORD. Changing ADMIN_PASSWORD therefore logs
// everyone out, which is how admin access is revoked.

export const SESSION_COOKIE = 'porchfest_admin';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getSecret(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length > 0 ? password : null;
}

async function hmac(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

// Compares two strings without exiting early, so response timing doesn't
// reveal how much of a guess was correct.
export function safeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const secret = getSecret();
  if (!secret) throw new Error('ADMIN_PASSWORD is not set.');
  const expires = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  return `${expires}.${await hmac(secret, `admin:${expires}`)}`;
}

export async function isValidSessionToken(
  token: string | undefined
): Promise<boolean> {
  const secret = getSecret();
  if (!secret || !token) return false; // fail closed

  const [expiresStr, signature] = token.split('.');
  const expires = Number(expiresStr);
  if (!signature || !Number.isFinite(expires) || expires < Date.now()) {
    return false;
  }
  return safeEqual(signature, await hmac(secret, `admin:${expires}`));
}

export function isPasswordConfigured(): boolean {
  return getSecret() !== null;
}

export function passwordMatches(attempt: string): boolean {
  const secret = getSecret();
  return secret !== null && safeEqual(attempt, secret);
}
