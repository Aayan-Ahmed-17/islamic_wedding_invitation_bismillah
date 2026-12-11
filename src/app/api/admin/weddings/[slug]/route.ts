import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  deleteWeddingInSheet,
  fetchAdminWeddingBySlug,
  updateWeddingInSheet,
} from '@/lib/sheets';
import { weddingMutationSchema } from '@/lib/validation';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/** Fetch a single wedding card by slug for authenticated editing. */
export async function GET(_req: Request, context: RouteContext): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { slug } = await context.params;
    const wedding = await fetchAdminWeddingBySlug(slug);
    if (!wedding) {
      return NextResponse.json({ ok: false, error: 'Wedding not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, data: wedding });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch wedding';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}

/** Update an existing wedding card row in Google Sheets. */
export async function PUT(req: Request, context: RouteContext): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { slug } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = weddingMutationSchema.safeParse(body);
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
    const updated = await updateWeddingInSheet(original_slug || slug, recordInput);
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update wedding';
    const status = msg.includes('NOT_FOUND') ? 404 : msg.includes('SLUG_EXISTS') ? 409 : 502;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}

/** Delete a wedding card row from Google Sheets. */
export async function DELETE(_req: Request, context: RouteContext): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { slug } = await context.params;
    await deleteWeddingInSheet(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete wedding';
    const status = msg.includes('NOT_FOUND') ? 404 : 502;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}
