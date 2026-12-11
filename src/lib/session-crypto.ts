import crypto from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'bismillah_admin_session';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

/** Derive the HMAC signing secret from SESSION_SECRET or ADMIN_PASSWORD. */
function getSigningKey(): string {
  const sessionSecret = process.env.SESSION_SECRET?.trim();
  if (sessionSecret) return sessionSecret;
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!adminPassword) {
    throw new Error('ADMIN_PASSWORD or SESSION_SECRET environment variable is not configured.');
  }
  return crypto.createHash('sha256').update(`bismillah-session:${adminPassword}`).digest('hex');
}

/** Verify an admin password against ADMIN_PASSWORD using timing-safe hash comparison. */
export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !candidate) return false;
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/** Create an HMAC-SHA256 signed session token valid for 12 hours. */
export function createSessionToken(nowMs: number = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({ iat: nowMs, exp: nowMs + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

/** Verify a signed session token's signature and expiration timestamp. */
export function verifySessionToken(token: string | undefined, nowMs: number = Date.now()): boolean {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return false;

  let expectedSig: string;
  try {
    expectedSig = crypto
      .createHmac('sha256', getSigningKey())
      .update(payload)
      .digest('base64url');
  } catch {
    return false;
  }

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof parsed.exp === 'number' && parsed.exp > nowMs;
  } catch {
    return false;
  }
}
