import { NextResponse } from 'next/server';
import { fetchPublicWeddingBySlug } from '@/lib/sheets';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** Public guest lookup with strict server-side expiration and sensitive field stripping. */
export async function GET(_req: Request, context: RouteContext): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const result = await fetchPublicWeddingBySlug(slug, false);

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
      { expired: false, ...result.payload.wedding },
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
