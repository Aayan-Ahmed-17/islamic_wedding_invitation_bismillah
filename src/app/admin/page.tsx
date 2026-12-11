import { isAdminAuthenticated } from '@/lib/auth';
import { fetchAdminWeddings } from '@/lib/sheets';
import type { WeddingRecord } from '@/lib/types';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';
import AdminLoginForm from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const brandName = process.env.NEXT_PUBLIC_BRAND_NAME || 'Noor & Nikah';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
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
