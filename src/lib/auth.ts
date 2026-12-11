import { cookies } from 'next/headers';
import {
  ADMIN_COOKIE_NAME,
  SESSION_TTL_MS,
  createSessionToken,
  verifyAdminPassword,
  verifySessionToken,
} from './session-crypto';

export { ADMIN_COOKIE_NAME, createSessionToken, verifyAdminPassword, verifySessionToken };

/** Check whether the current request holds a valid HTTP-only admin session cookie. */
export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/** Return cookie configuration for setting the admin session cookie. */
export function getSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
