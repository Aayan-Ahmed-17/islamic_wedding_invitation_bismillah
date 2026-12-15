import { NextResponse } from 'next/server';
import { fetchPublicEventBySlug } from '@/lib/events-sheets';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** Public Mehfil guest lookup with strict server-side expiry and field stripping. */
export async function GET(_req: Request, context: RouteContext): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const result = await fetchPublicEventBySlug(slug, false);

    if (!result.found) {
      return NextResponse.json({ ok: false, error: 'Invitation not found' }, { status: 404 });
    }

    if (result.payload.expired) {
      return NextResponse.json(result.payload, {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    return NextResponse.json(
      { expired: false, ...result.payload.event },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load invitation';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
