import { headers } from 'next/headers';
import { isAdminAuthenticated } from '@/lib/auth';
import { fetchAdminWeddings } from '@/lib/sheets';
import type { WeddingRecord } from '@/lib/types';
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

  let initialWeddings: WeddingRecord[] = [];
  let initialError = '';
  try {
    initialWeddings = await fetchAdminWeddings();
  } catch (err) {
    initialError =
      err instanceof Error
        ? err.message
        : 'Could not connect to Google Apps Script. Check APPS_SCRIPT_URL and APPS_SCRIPT_SECRET.';
  }

  return (
    <AdminDashboardClient
      initialWeddings={initialWeddings}
      initialError={initialError}
      brandName={brandName}
      siteUrl={siteUrl}
      defaultTzOffset={defaultTzOffset}
    />
  );
}
