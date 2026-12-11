import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  verifyAdminPassword,
} from '@/lib/auth';
import { loginSchema } from '@/lib/validation';

/** Authenticate an admin password and set an HTTP-only session cookie. */
export async function POST(req: Request): Promise<NextResponse> {
  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Password is required' },
        { status: 400 },
      );
    }

    if (!process.env.ADMIN_PASSWORD?.trim()) {
      return NextResponse.json(
        { ok: false, error: 'ADMIN_PASSWORD is not configured on the server.' },
        { status: 500 },
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid admin password.' },
        { status: 401 },
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({ ok: true });
    const opts = getSessionCookieOptions();
    res.cookies.set(opts.name, token, {
      httpOnly: opts.httpOnly,
      sameSite: opts.sameSite,
      secure: opts.secure,
      path: opts.path,
      maxAge: opts.maxAge,
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Login failed';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

/** Clear the HTTP-only admin session cookie. */
export async function DELETE(): Promise<NextResponse> {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
