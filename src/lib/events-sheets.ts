import type { EventMutationInput, EventRecord, PublicEventResult } from './event-types';
import { isEventExpired, stripSensitiveEventFields } from './event-utils';
import { normalizeSlug } from './wedding-utils';

const FETCH_TIMEOUT_MS = 12000;

interface BridgeResponse<T> {
  ok: boolean;
  expired?: boolean;
  error?: string;
  message?: string;
  data?: T;
}

/** Check whether the separate Mehfil Events Apps Script bridge is configured. */
export function isEventsBridgeConfigured(): boolean {
  const url = process.env.EVENTS_APPS_SCRIPT_URL?.trim();
  const secret = (process.env.EVENTS_APPS_SCRIPT_SECRET || process.env.APPS_SCRIPT_SECRET)?.trim();
  return Boolean(url && secret);
}

/** Read and validate server-only Events Apps Script configuration. */
function getEventsBridgeConfig(): { url: string; secret: string } {
  const url = process.env.EVENTS_APPS_SCRIPT_URL?.trim();
  const secret = (process.env.EVENTS_APPS_SCRIPT_SECRET || process.env.APPS_SCRIPT_SECRET)?.trim();
  if (!url || !secret) {
    throw new Error(
      'Missing EVENTS_APPS_SCRIPT_URL or EVENTS_APPS_SCRIPT_SECRET server environment variables.',
    );
  }
  return { url, secret };
}

async function callEventsGet<T>(params: Record<string, string>): Promise<BridgeResponse<T>> {
  const { url } = getEventsBridgeConfig();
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
    throw new Error(`Events Apps Script GET failed with HTTP ${res.status}`);
  }
  return (await res.json()) as BridgeResponse<T>;
}

async function callEventsPost<T>(body: Record<string, unknown>): Promise<BridgeResponse<T>> {
  const { url, secret } = getEventsBridgeConfig();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, secret }),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Events Apps Script POST failed with HTTP ${res.status}`);
  }
  return (await res.json()) as BridgeResponse<T>;
}

/** Fetch all Mehfil-e-Naat events for the authenticated Admin dashboard. */
export async function fetchAdminEvents(): Promise<EventRecord[]> {
  const { secret } = getEventsBridgeConfig();
  const result = await callEventsGet<EventRecord[]>({ action: 'list', secret });
  if (!result.ok) {
    throw new Error(result.message || result.error || 'Failed to load Mehfil events');
  }
  return result.data || [];
}

/** Fetch a single Mehfil event by slug with admin privileges. */
export async function fetchAdminEventBySlug(slug: string): Promise<EventRecord | null> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return null;
  const { secret } = getEventsBridgeConfig();
  const result = await callEventsGet<EventRecord>({
    action: 'get',
    slug: cleanSlug,
    scope: 'admin',
    secret,
  });
  if (!result.ok) {
    if (result.error === 'NOT_FOUND') return null;
    throw new Error(result.message || result.error || 'Failed to load Mehfil event');
  }
  return result.data || null;
}

/** Fetch a public Mehfil event with strict server-side draft & expiry enforcement. */
export async function fetchPublicEventBySlug(
  slug: string,
  allowDraftPreview = false,
): Promise<PublicEventResult> {
  if (!isEventsBridgeConfigured()) return { found: false };
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return { found: false };

  const params: Record<string, string> = { action: 'get', slug: cleanSlug };
  if (allowDraftPreview) {
    const { secret } = getEventsBridgeConfig();
    params.scope = 'admin';
    params.secret = secret;
  }

  const result = await callEventsGet<EventRecord>(params);
  if (!result.ok || !result.data) {
    return { found: false };
  }

  const record = result.data;
  if (record.status === 'draft' && !allowDraftPreview) {
    return { found: false };
  }

  if (result.expired || isEventExpired(record)) {
    return {
      found: true,
      payload: stripSensitiveEventFields(record),
    };
  }

  return {
    found: true,
    payload: {
      expired: false,
      event: record,
    },
  };
}

/** Create a new Mehfil event row in the Events Google Sheet. */
export async function createEventInSheet(input: EventMutationInput): Promise<EventRecord> {
  const result = await callEventsPost<EventRecord>({ action: 'create', data: input });
  if (!result.ok || !result.data) {
    throw new Error(result.message || result.error || 'Failed to create Mehfil event');
  }
  return result.data;
}

/** Update an existing Mehfil event row in the Events Google Sheet. */
export async function updateEventInSheet(
  originalSlug: string,
  input: EventMutationInput,
): Promise<EventRecord> {
  const result = await callEventsPost<EventRecord>({
    action: 'update',
    original_slug: normalizeSlug(originalSlug),
    data: input,
  });
  if (!result.ok || !result.data) {
    throw new Error(result.message || result.error || 'Failed to update Mehfil event');
  }
  return result.data;
}

/** Delete a Mehfil event row from the Events Google Sheet. */
export async function deleteEventInSheet(slug: string): Promise<void> {
  const result = await callEventsPost<{ deleted: string }>({
    action: 'delete',
    slug: normalizeSlug(slug),
  });
  if (!result.ok) {
    throw new Error(result.message || result.error || 'Failed to delete Mehfil event');
  }
}
