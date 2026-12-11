import type { PublicWeddingResult, WeddingMutationInput, WeddingRecord } from './types';
import { isWeddingExpired, normalizeSlug, stripSensitiveFields } from './wedding-utils';

const FETCH_TIMEOUT_MS = 12000;

interface BridgeResponse<T> {
  ok: boolean;
  expired?: boolean;
  error?: string;
  message?: string;
  data?: T;
}

/** Read and validate server-only Apps Script configuration. */
function getBridgeConfig(): { url: string; secret: string } {
  const url = process.env.APPS_SCRIPT_URL?.trim();
  const secret = process.env.APPS_SCRIPT_SECRET?.trim();
  if (!url || !secret) {
    throw new Error('Missing APPS_SCRIPT_URL or APPS_SCRIPT_SECRET server environment variables.');
  }
  return { url, secret };
}

/** Execute a GET request against the Google Apps Script Web App bridge. */
async function callBridgeGet<T>(params: Record<string, string>): Promise<BridgeResponse<T>> {
  const { url } = getBridgeConfig();
  const target = new URL(url);
  for (const [k, v] of Object.entries(params)) {
    target.searchParams.set(k, v);
  }
  const res = await fetch(target.toString(), {
    method: 'GET',
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Apps Script GET failed with HTTP ${res.status}`);
  }
  return (await res.json()) as BridgeResponse<T>;
}

/** Execute a POST request against the Google Apps Script Web App bridge. */
async function callBridgePost<T>(body: Record<string, unknown>): Promise<BridgeResponse<T>> {
  const { url, secret } = getBridgeConfig();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, secret }),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Apps Script POST failed with HTTP ${res.status}`);
  }
  return (await res.json()) as BridgeResponse<T>;
}

/** Fetch all wedding records for the authenticated Admin dashboard. */
export async function fetchAdminWeddings(): Promise<WeddingRecord[]> {
  const { secret } = getBridgeConfig();
  const result = await callBridgeGet<WeddingRecord[]>({ action: 'list', secret });
  if (!result.ok) {
    throw new Error(result.message || result.error || 'Failed to load weddings');
  }
  return result.data || [];
}

/** Fetch a single wedding record by slug with full admin privileges. */
export async function fetchAdminWeddingBySlug(slug: string): Promise<WeddingRecord | null> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return null;
  const { secret } = getBridgeConfig();
  const result = await callBridgeGet<WeddingRecord>({
    action: 'get',
    slug: cleanSlug,
    scope: 'admin',
    secret,
  });
  if (!result.ok) {
    if (result.error === 'NOT_FOUND') return null;
    throw new Error(result.message || result.error || 'Failed to load wedding');
  }
  return result.data || null;
}

/** Fetch a public wedding invitation with strict server-side draft & expiry enforcement. */
export async function fetchPublicWeddingBySlug(
  slug: string,
  allowDraftPreview = false,
): Promise<PublicWeddingResult> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return { found: false };

  const params: Record<string, string> = { action: 'get', slug: cleanSlug };
  if (allowDraftPreview) {
    const { secret } = getBridgeConfig();
    params.scope = 'admin';
    params.secret = secret;
  }

  const result = await callBridgeGet<WeddingRecord>(params);
  if (!result.ok || !result.data) {
    return { found: false };
  }

  const record = result.data;
  if (record.status === 'draft' && !allowDraftPreview) {
    return { found: false };
  }

  // Server-side defense-in-depth: always enforce expiration and strip sensitive fields
  if (result.expired || isWeddingExpired(record)) {
    return {
      found: true,
      payload: stripSensitiveFields(record),
    };
  }

  return {
    found: true,
    payload: {
      expired: false,
      wedding: record,
    },
  };
}

/** Create a new wedding row in Google Sheets. */
export async function createWeddingInSheet(input: WeddingMutationInput): Promise<WeddingRecord> {
  const result = await callBridgePost<WeddingRecord>({ action: 'create', data: input });
  if (!result.ok || !result.data) {
    throw new Error(result.message || result.error || 'Failed to create wedding');
  }
  return result.data;
}

/** Update an existing wedding row in Google Sheets. */
export async function updateWeddingInSheet(
  originalSlug: string,
  input: WeddingMutationInput,
): Promise<WeddingRecord> {
  const result = await callBridgePost<WeddingRecord>({
    action: 'update',
    original_slug: normalizeSlug(originalSlug),
    data: input,
  });
  if (!result.ok || !result.data) {
    throw new Error(result.message || result.error || 'Failed to update wedding');
  }
  return result.data;
}

/** Delete a wedding row from Google Sheets by slug. */
export async function deleteWeddingInSheet(slug: string): Promise<void> {
  const result = await callBridgePost<{ deleted: string }>({
    action: 'delete',
    slug: normalizeSlug(slug),
  });
  if (!result.ok) {
    throw new Error(result.message || result.error || 'Failed to delete wedding');
  }
}
