import { headers } from 'next/headers';
import { isAdminAuthenticated } from '@/lib/auth';
import { fetchAdminWeddings } from '@/lib/sheets';
import { fetchAdminEvents, isEventsBridgeConfigured } from '@/lib/events-sheets';
import type { WeddingRecord } from '@/lib/types';
import type { EventRecord } from '@/lib/event-types';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';
import AdminLoginForm from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

/** Resolve the live site URL, preferring the active non-localhost request origin. */
async function resolveSiteUrl(): Promise<string> {
  const hdrs = await headers();
  const host = (hdrs.get('x-forwarded-host') || hdrs.get('host') || '').trim();
  const proto = (hdrs.get('x-forwarded-proto') || 'https').split(',')[0].trim();
  const envUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');

  const isLocalHost =
    !host || host.startsWith('localhost') || host.startsWith('127.0.0.1');

  if (!isLocalHost) {
    return `${proto}://${host}`;
  }
  if (envUrl && !envUrl.includes('your-brand-name')) {
    return envUrl;
  }
  return host ? `http://${host}` : 'http://localhost:3000';
}

export default async function AdminPage() {
  const brandName = process.env.NEXT_PUBLIC_BRAND_NAME || 'Noor & Nikah';
  const siteUrl = await resolveSiteUrl();
  const defaultTzOffset = process.env.NEXT_PUBLIC_DEFAULT_TZ_OFFSET || '+05:00';

  let authenticated = false;
  try {
    authenticated = await isAdminAuthenticated();
  } catch {
    authenticated = false;
  }

  if (!authenticated) {
    return <AdminLoginForm brandName={brandName} />;
  }

  const eventsConfigured = isEventsBridgeConfigured();

  const [weddingsResult, eventsResult] = await Promise.allSettled([
    fetchAdminWeddings(),
    eventsConfigured ? fetchAdminEvents() : Promise.resolve<EventRecord[]>([]),
  ]);

  const initialWeddings: WeddingRecord[] =
    weddingsResult.status === 'fulfilled' ? weddingsResult.value : [];
  const initialError =
    weddingsResult.status === 'rejected'
      ? weddingsResult.reason instanceof Error
        ? weddingsResult.reason.message
        : 'Could not connect to Weddings Google Apps Script.'
      : '';

  const initialEvents: EventRecord[] =
    eventsResult.status === 'fulfilled' ? eventsResult.value : [];
  const eventsError =
    eventsResult.status === 'rejected'
      ? eventsResult.reason instanceof Error
        ? eventsResult.reason.message
        : 'Could not connect to Events Google Apps Script.'
      : '';

  return (
    <AdminDashboardClient
      initialWeddings={initialWeddings}
      initialError={initialError}
      initialEvents={initialEvents}
      eventsConfigured={eventsConfigured}
      eventsError={eventsError}
      brandName={brandName}
      siteUrl={siteUrl}
      defaultTzOffset={defaultTzOffset}
    />
  );
}
