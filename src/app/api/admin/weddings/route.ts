import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createWeddingInSheet, fetchAdminWeddings } from '@/lib/sheets';
import { weddingMutationSchema } from '@/lib/validation';

/** List all wedding cards for the authenticated admin dashboard. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const weddings = await fetchAdminWeddings();
    return NextResponse.json({ ok: true, data: weddings });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch weddings';
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}

/** Create a new wedding card row in Google Sheets. */
export async function POST(req: Request): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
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

    const { original_slug: _ignored, ...recordInput } = parsed.data;
    const created = await createWeddingInSheet(recordInput);
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create wedding';
    const status = msg.includes('SLUG_EXISTS') ? 409 : 502;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}
