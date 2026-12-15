import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  deleteEventInSheet,
  fetchAdminEventBySlug,
  updateEventInSheet,
} from '@/lib/events-sheets';
import { eventMutationSchema } from '@/lib/event-validation';
import { fetchAdminWeddingBySlug } from '@/lib/sheets';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** Fetch a single Mehfil event by slug for authenticated editing. */
export async function GET(_req: Request, context: RouteContext): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { slug } = await context.params;
    const event = await fetchAdminEventBySlug(slug);
    if (!event) {
      return NextResponse.json({ ok: false, error: 'Event not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, data: event });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch event';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}

/** Update an existing Mehfil event row in Google Sheets. */
export async function PUT(req: Request, context: RouteContext): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { slug } = await context.params;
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

    const { original_slug, ...recordInput } = parsed.data;
    const lookupSlug = original_slug || slug;

    if (
      recordInput.slug !== lookupSlug &&
      process.env.APPS_SCRIPT_URL?.trim() &&
      process.env.APPS_SCRIPT_SECRET?.trim()
    ) {
      const existingWedding = await fetchAdminWeddingBySlug(recordInput.slug).catch(() => null);
      if (existingWedding) {
        return NextResponse.json(
          {
            ok: false,
            error: `Slug "${recordInput.slug}" is already used by a Wedding card.`,
          },
          { status: 409 },
        );
      }
    }

    const updated = await updateEventInSheet(lookupSlug, recordInput);
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update event';
    const status = msg.includes('NOT_FOUND') ? 404 : msg.includes('SLUG_EXISTS') ? 409 : 502;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}

/** Delete a Mehfil event row from Google Sheets. */
export async function DELETE(_req: Request, context: RouteContext): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { slug } = await context.params;
    await deleteEventInSheet(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete event';
    const status = msg.includes('NOT_FOUND') ? 404 : 502;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}
