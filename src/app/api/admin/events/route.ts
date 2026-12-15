import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createEventInSheet, fetchAdminEvents } from '@/lib/events-sheets';
import { eventMutationSchema } from '@/lib/event-validation';
import { fetchAdminWeddingBySlug } from '@/lib/sheets';

/** List all Mehfil-e-Naat events for the authenticated admin dashboard. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const events = await fetchAdminEvents();
    return NextResponse.json({ ok: true, data: events });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch events';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}

/** Create a new Mehfil-e-Naat event row in the Events Google Sheet. */
export async function POST(req: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = eventMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Validation failed',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { original_slug: _ignored, ...recordInput } = parsed.data;

    // Prevent /i/[slug] ambiguity if the same slug already exists in the Weddings sheet
    if (process.env.APPS_SCRIPT_URL?.trim() && process.env.APPS_SCRIPT_SECRET?.trim()) {
      const existingWedding = await fetchAdminWeddingBySlug(recordInput.slug).catch(() => null);
      if (existingWedding) {
        return NextResponse.json(
          {
            ok: false,
            error: `Slug "${recordInput.slug}" is already used by a Wedding card. Please choose a unique slug.`,
          },
          { status: 409 },
        );
      }
    }

    const created = await createEventInSheet(recordInput);
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create event';
    const status = msg.includes('SLUG_EXISTS') ? 409 : 502;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}
