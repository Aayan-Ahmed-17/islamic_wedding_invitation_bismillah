'use client';

import { useMemo, useState } from 'react';
import {
  Plus,
  Copy,
  Check,
  ExternalLink,
  Pencil,
  Trash2,
  LogOut,
  MessageCircle,
  Search,
  RefreshCw,
  Heart,
  MoonStar,
} from 'lucide-react';
import type { WeddingRecord } from '@/lib/types';
import type { EventRecord } from '@/lib/event-types';
import {
  buildHandoverMessage,
  getDaysUntilExpiry,
  isWeddingExpired,
} from '@/lib/wedding-utils';
import { buildEventHandoverMessage, formatEventCoupleNames, isEventExpired } from '@/lib/event-utils';
import WeddingFormModal from './WeddingFormModal';
import EventFormModal from './EventFormModal';

interface AdminDashboardClientProps {
  initialWeddings: WeddingRecord[];
  initialError?: string;
  initialEvents: EventRecord[];
  eventsConfigured: boolean;
  eventsError?: string;
  brandName: string;
  siteUrl: string;
  defaultTzOffset: string;
}

type ActiveTab = 'weddings' | 'events';

function StatusBadge({
  status,
  expiresAt,
  expired,
}: {
  status: 'active' | 'draft' | 'expired';
  expiresAt: string;
  expired: boolean;
}) {
  if (status === 'draft') {
    return (
      <span className="inline-flex items-center rounded-full border border-stone-300 bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
        Draft
      </span>
    );
  }
  if (expired) {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
        Expired
      </span>
    );
  }
  const days = getDaysUntilExpiry(expiresAt);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        Active
      </span>
      {days !== null && days >= 0 && (
        <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
          Expires in {days}d
        </span>
      )}
    </div>
  );
}

/** Unified Admin dashboard managing both Weddings and Mehfil-e-Naat & Bayan sheets. */
export default function AdminDashboardClient({
  initialWeddings,
  initialError,
  initialEvents,
  eventsConfigured,
  eventsError,
  brandName,
  siteUrl,
  defaultTzOffset,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('events');
  const [weddings, setWeddings] = useState<WeddingRecord[]>(initialWeddings);
  const [events, setEvents] = useState<EventRecord[]>(initialEvents);
  const [query, setQuery] = useState('');
  const [error, setError] = useState(initialError || '');
  const [evError, setEvError] = useState(eventsError || '');
  const [editingWedding, setEditingWedding] = useState<WeddingRecord | null | undefined>(undefined);
  const [editingEvent, setEditingEvent] = useState<EventRecord | null | undefined>(undefined);
  const [copiedSlug, setCopiedSlug] = useState<string>('');
  const [copiedHandoverSlug, setCopiedHandoverSlug] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);

  const resolvedBaseUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      const isLocal = origin.includes('localhost') || origin.includes('127.0.0.1');
      if (!isLocal) return origin;
    }
    if (siteUrl && !siteUrl.includes('your-brand-name')) {
      return siteUrl.replace(/\/+$/, '');
    }
    if (typeof window !== 'undefined') return window.location.origin;
    return 'https://your-brand-name.vercel.app';
  }, [siteUrl]);

  const filteredWeddings = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return weddings;
    return weddings.filter((w) =>
      [w.slug, w.bride_name, w.groom_name, w.venue_name].some((f) =>
        f.toLowerCase().includes(q),
      ),
    );
  }, [weddings, query]);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter((ev) =>
      [ev.slug, ev.event_title, ev.host_name, ev.speaker_1_name, ev.speaker_2_name, ev.venue_name].some(
        (f) => f.toLowerCase().includes(q),
      ),
    );
  }, [events, query]);

  async function refreshCurrentTab(): Promise<void> {
    setRefreshing(true);
    if (activeTab === 'weddings') {
      setError('');
      try {
        const res = await fetch('/api/admin/weddings', { cache: 'no-store' });
        const data = (await res.json()) as { ok?: boolean; data?: WeddingRecord[]; error?: string };
        if (!res.ok || !data.ok) setError(data.error || 'Failed to refresh weddings.');
        else setWeddings(data.data || []);
      } catch {
        setError('Network error while refreshing weddings.');
      } finally {
        setRefreshing(false);
      }
      return;
    }

    setEvError('');
    try {
      const res = await fetch('/api/admin/events', { cache: 'no-store' });
      const data = (await res.json()) as { ok?: boolean; data?: EventRecord[]; error?: string };
      if (!res.ok || !data.ok) setEvError(data.error || 'Failed to refresh Mehfil events.');
      else setEvents(data.data || []);
    } catch {
      setEvError('Network error while refreshing Mehfil events.');
    } finally {
      setRefreshing(false);
    }
  }

  async function copyClientLink(slug: string): Promise<void> {
    await navigator.clipboard.writeText(`${resolvedBaseUrl}/i/${slug}`);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 2000);
  }

  async function copyHandoverText(slug: string, msg: string): Promise<void> {
    await navigator.clipboard.writeText(msg);
    setCopiedHandoverSlug(slug);
    setTimeout(() => setCopiedHandoverSlug(''), 2000);
  }

  async function handleDeleteWedding(slug: string): Promise<void> {
    if (!window.confirm(`Delete wedding card "/i/${slug}" permanently from Weddings sheet?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/weddings/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Delete failed.');
        return;
      }
      setWeddings((prev) => prev.filter((w) => w.slug !== slug));
    } catch {
      setError('Network error while deleting.');
    }
  }

  async function handleDeleteEvent(slug: string): Promise<void> {
    if (!window.confirm(`Delete Mehfil invitation "/i/${slug}" permanently from Events sheet?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/events/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setEvError(data.error || 'Delete failed.');
        return;
      }
      setEvents((prev) => prev.filter((ev) => ev.slug !== slug));
    } catch {
      setEvError('Network error while deleting.');
    }
  }

  async function handleLogout(): Promise<void> {
    await fetch('/api/admin/login', { method: 'DELETE' });
    window.location.reload();
  }

  const activeError = activeTab === 'weddings' ? error : evError;

  return (
    <main className="min-h-dvh bg-[#FAF6F0] px-4 py-6 text-[#352A22] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white/85 px-5 py-4 shadow-sm backdrop-blur">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
              {brandName} &bull; Multi-Sheet Google CMS
            </p>
            <h1 className="font-serif-luxury text-2xl font-semibold sm:text-3xl">
              3D Luxury Invitations Studio
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshCurrentTab}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#FAF6F0] px-3 py-2 text-xs font-medium text-[#6B5B4E] hover:text-[#352A22]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Sync
            </button>
            <button
              type="button"
              onClick={() =>
                activeTab === 'weddings' ? setEditingWedding(null) : setEditingEvent(null)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#A6821E] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              {activeTab === 'weddings' ? 'New Wedding' : 'New Mehfil Event'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-[#6B5B4E] hover:bg-stone-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Sheet Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === 'events'
                ? 'border-[#0F2922] bg-[#0F2922] text-[#F3E5AB] shadow-sm'
                : 'border-[#D4AF37]/40 bg-white text-[#6B5B4E] hover:text-[#352A22]'
            }`}
          >
            <MoonStar className="h-4 w-4" />
            Mehfil-e-Naat &amp; Bayan ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('weddings')}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === 'weddings'
                ? 'border-[#A6821E] bg-[#D4AF37] text-[#352A22] shadow-sm'
                : 'border-[#D4AF37]/40 bg-white text-[#6B5B4E] hover:text-[#352A22]'
            }`}
          >
            <Heart className="h-4 w-4" />
            Weddings ({weddings.length})
          </button>
        </div>

        {activeTab === 'events' && !eventsConfigured && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <strong>Events Sheet Not Connected Yet:</strong> Deploy{' '}
            <code>google-apps-script/Code.gs</code> on your new Google Sheet and set{' '}
            <code>EVENTS_APPS_SCRIPT_URL</code> in <code>.env.local</code> / Vercel Environment
            Variables. Your existing Weddings sheet continues working uninterrupted.
          </div>
        )}

        {activeError && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {activeError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5B4E]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === 'weddings'
                  ? 'Search couple, slug, or venue...'
                  : 'Search title, speaker, slug, or venue...'
              }
              className="w-full rounded-xl border border-[#D4AF37]/40 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#A6821E]"
            />
          </div>
          <p className="text-xs text-[#6B5B4E]">
            {activeTab === 'weddings'
              ? `Showing ${filteredWeddings.length} of ${weddings.length} weddings`
              : `Showing ${filteredEvents.length} of ${events.length} Mehfil events`}
          </p>
        </div>

        {activeTab === 'weddings' ? (
          filteredWeddings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4AF37]/50 bg-white/70 px-6 py-12 text-center">
              <p className="font-serif-luxury text-xl font-semibold">No wedding cards found</p>
              <p className="mt-1 text-xs text-[#6B5B4E]">
                Click &ldquo;New Wedding&rdquo; to publish a wedding card to the Weddings sheet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredWeddings.map((w) => (
                <article
                  key={w.slug}
                  className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/40 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <StatusBadge
                        status={w.status}
                        expiresAt={w.expires_at}
                        expired={isWeddingExpired(w)}
                      />
                      <span className="rounded bg-[#FAF6F0] px-2 py-0.5 font-mono text-[11px] text-[#A6821E]">
                        /i/{w.slug}
                      </span>
                    </div>
                    <h2 className="font-serif-luxury mt-3 text-xl font-semibold text-[#352A22]">
                      {w.bride_name} &amp; {w.groom_name}
                    </h2>
                    <p className="mt-1 text-xs text-[#6B5B4E]">
                      {w.display_date} &bull; {w.hijri_date}
                    </p>
                    <p className="mt-1 truncate text-xs text-[#6B5B4E]">{w.venue_name}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#D4AF37]/20 pt-3">
                    <button
                      type="button"
                      onClick={() => copyClientLink(w.slug)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#FAF6F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                    >
                      {copiedSlug === w.slug ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#A6821E]" />
                      )}
                      {copiedSlug === w.slug ? 'Copied' : 'Copy Link'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyHandoverText(w.slug, buildHandoverMessage(resolvedBaseUrl, w))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#FAF6F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                      {copiedHandoverSlug === w.slug ? 'Copied Msg' : 'Handover'}
                    </button>
                    <a
                      href={`/i/${w.slug}?preview=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#A6821E]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview
                    </a>
                    <button
                      type="button"
                      onClick={() => setEditingWedding(w)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWedding(w.slug)}
                      aria-label={`Delete ${w.slug}`}
                      className="ml-auto inline-flex items-center rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#0F2922]/35 bg-white/70 px-6 py-12 text-center">
            <p className="font-serif-luxury text-xl font-semibold">
              No Mehfil-e-Naat &amp; Bayan events found
            </p>
            <p className="mt-1 text-xs text-[#6B5B4E]">
              Click &ldquo;New Mehfil Event&rdquo; to publish your first 8-stage spiritual invitation.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => (
              <article
                key={ev.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#0F2922]/25 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <StatusBadge
                      status={ev.status}
                      expiresAt={ev.expires_at}
                      expired={isEventExpired(ev)}
                    />
                    <span className="rounded bg-[#0F2922]/5 px-2 py-0.5 font-mono text-[11px] text-[#0F2922]">
                      /i/{ev.slug}
                    </span>
                  </div>
                  <h2 className="font-serif-luxury mt-3 text-xl font-semibold text-[#0F2922]">
                    {ev.event_title}
                  </h2>
                  {(ev.bride_name || ev.groom_name) && (
                    <p className="mt-0.5 text-xs font-semibold text-[#352A22]">
                      Wedding of {formatEventCoupleNames(ev.bride_name, ev.groom_name)}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs font-medium text-[#A6821E]">{ev.host_name}</p>
                  <p className="mt-1 text-xs text-[#6B5B4E]">
                    {ev.display_date} &bull; {ev.hijri_date}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#6B5B4E]">
                    {ev.speaker_1_name} &bull; {ev.speaker_2_name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#6B5B4E]">{ev.venue_name}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#D4AF37]/20 pt-3">
                  <button
                    type="button"
                    onClick={() => copyClientLink(ev.slug)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#FAF6F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                  >
                    {copiedSlug === ev.slug ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#A6821E]" />
                    )}
                    {copiedSlug === ev.slug ? 'Copied' : 'Copy Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyHandoverText(ev.slug, buildEventHandoverMessage(resolvedBaseUrl, ev))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#FAF6F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                    {copiedHandoverSlug === ev.slug ? 'Copied Msg' : 'Handover'}
                  </button>
                  <a
                    href={`/i/${ev.slug}?preview=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#0F2922]/30 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0F2922]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Preview
                  </a>
                  <button
                    type="button"
                    onClick={() => setEditingEvent(ev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.slug)}
                    aria-label={`Delete ${ev.slug}`}
                    className="ml-auto inline-flex items-center rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {editingWedding !== undefined && (
        <WeddingFormModal
          initialWedding={editingWedding}
          siteUrl={resolvedBaseUrl}
          defaultTzOffset={defaultTzOffset}
          onClose={() => setEditingWedding(undefined)}
          onSaved={(saved) =>
            setWeddings((prev) => {
              const exists = prev.some(
                (w) => w.slug === saved.slug || (editingWedding && w.slug === editingWedding.slug),
              );
              if (!exists) return [saved, ...prev];
              return prev.map((w) =>
                w.slug === saved.slug || (editingWedding && w.slug === editingWedding.slug)
                  ? saved
                  : w,
              );
            })
          }
        />
      )}

      {editingEvent !== undefined && (
        <EventFormModal
          initialEvent={editingEvent}
          siteUrl={resolvedBaseUrl}
          defaultTzOffset={defaultTzOffset}
          onClose={() => setEditingEvent(undefined)}
          onSaved={(saved) =>
            setEvents((prev) => {
              const exists = prev.some(
                (ev) => ev.slug === saved.slug || (editingEvent && ev.slug === editingEvent.slug),
              );
              if (!exists) return [saved, ...prev];
              return prev.map((ev) =>
                ev.slug === saved.slug || (editingEvent && ev.slug === editingEvent.slug)
                  ? saved
                  : ev,
              );
            })
          }
        />
      )}
    </main>
  );
}
