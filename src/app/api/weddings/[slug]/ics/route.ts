import { NextResponse } from 'next/server';
import { fetchPublicWeddingBySlug } from '@/lib/sheets';
import { buildIcsContent } from '@/lib/wedding-utils';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** Download an RFC 5545 .ics calendar file for an active, non-expired wedding. */
export async function GET(_req: Request, context: RouteContext): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const result = await fetchPublicWeddingBySlug(slug, false);

    if (!result.found || result.payload.expired) {
      return NextResponse.json(
        { ok: false, error: 'Calendar download is unavailable for this invitation.' },
        { status: 410 },
      );
    }

    const ics = buildIcsContent(result.payload.wedding);
    return new NextResponse(ics, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="${result.payload.wedding.slug}-wedding.ics"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to build calendar file';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
