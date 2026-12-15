import { NextResponse } from 'next/server';
import { fetchPublicEventBySlug } from '@/lib/events-sheets';
import { buildEventIcsContent } from '@/lib/event-utils';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** Download an RFC 5545 .ics calendar file for an active, non-expired Mehfil event. */
export async function GET(_req: Request, context: RouteContext): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const result = await fetchPublicEventBySlug(slug, false);

    if (!result.found || result.payload.expired) {
      return NextResponse.json(
        { ok: false, error: 'Calendar download is unavailable for this event.' },
        { status: 410 },
      );
    }

    const ics = buildEventIcsContent(result.payload.event);
    return new NextResponse(ics, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="${result.payload.event.slug}-mehfil.ics"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to build calendar file';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
