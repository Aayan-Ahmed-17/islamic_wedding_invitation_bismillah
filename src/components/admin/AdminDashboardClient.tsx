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
} from 'lucide-react';
import type { WeddingRecord } from '@/lib/types';
import {
  buildHandoverMessage,
  getDaysUntilExpiry,
  isWeddingExpired,
} from '@/lib/wedding-utils';
import WeddingFormModal from './WeddingFormModal';

interface AdminDashboardClientProps {
  initialWeddings: WeddingRecord[];
  initialError?: string;
  brandName: string;
  siteUrl: string;
  defaultTzOffset: string;
}

function StatusBadge({ wedding }: { wedding: WeddingRecord }) {
  if (wedding.status === 'draft') {
    return (
      <span className="inline-flex items-center rounded-full border border-stone-300 bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
        Draft
      </span>
    );
  }
  if (isWeddingExpired(wedding)) {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
        Expired
      </span>
    );
  }
  const days = getDaysUntilExpiry(wedding.expires_at);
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

/** Mobile-and-desktop Admin dashboard for managing client wedding invitations. */
export default function AdminDashboardClient({
  initialWeddings,
  initialError,
  brandName,
  siteUrl,
  defaultTzOffset,
}: AdminDashboardClientProps) {
  const [weddings, setWeddings] = useState<WeddingRecord[]>(initialWeddings);
  const [query, setQuery] = useState('');
  const [error, setError] = useState(initialError || '');
  const [editing, setEditing] = useState<WeddingRecord | null | undefined>(undefined);
  const [copiedSlug, setCopiedSlug] = useState<string>('');
  const [copiedHandoverSlug, setCopiedHandoverSlug] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);

  const resolvedBaseUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      const isLocal =
        origin.includes('localhost') || origin.includes('127.0.0.1');
      if (!isLocal) return origin;
    }
    if (siteUrl && !siteUrl.includes('your-brand-name')) {
      return siteUrl.replace(/\/+$/, '');
    }
    if (typeof window !== 'undefined') return window.location.origin;
    return 'https://your-brand-name.vercel.app';
  }, [siteUrl]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return weddings;
    return weddings.filter((w) =>
      [w.slug, w.bride_name, w.groom_name, w.venue_name].some((f) =>
        f.toLowerCase().includes(q),
      ),
    );
  }, [weddings, query]);

  async function refreshList(): Promise<void> {
    setRefreshing(true);
    setError('');
    try {
      const res = await fetch('/api/admin/weddings', { cache: 'no-store' });
      const data = (await res.json()) as { ok?: boolean; data?: WeddingRecord[]; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Failed to refresh list.');
      } else {
        setWeddings(data.data || []);
      }
    } catch {
      setError('Network error while refreshing.');
    } finally {
      setRefreshing(false);
    }
  }

  async function copyClientLink(slug: string): Promise<void> {
    await navigator.clipboard.writeText(`${resolvedBaseUrl}/i/${slug}`);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 2000);
  }

  async function copyWhatsAppHandover(wedding: WeddingRecord): Promise<void> {
    const msg = buildHandoverMessage(resolvedBaseUrl, wedding);
    await navigator.clipboard.writeText(msg);
    setCopiedHandoverSlug(wedding.slug);
    setTimeout(() => setCopiedHandoverSlug(''), 2000);
  }

  async function handleDelete(slug: string): Promise<void> {
    if (!window.confirm(`Delete wedding card "/i/${slug}" permanently from Google Sheets?`)) {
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

  async function handleLogout(): Promise<void> {
    await fetch('/api/admin/login', { method: 'DELETE' });
    window.location.reload();
  }

  function handleSaved(saved: WeddingRecord): void {
    setWeddings((prev) => {
      const exists = prev.some((w) => w.slug === saved.slug || (editing && w.slug === editing.slug));
      if (!exists) return [saved, ...prev];
      return prev.map((w) =>
        w.slug === saved.slug || (editing && w.slug === editing.slug) ? saved : w,
      );
    });
  }

  return (
    <main className="min-h-dvh bg-[#FAF6F0] px-4 py-6 text-[#352A22] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/40 bg-white/85 px-5 py-4 shadow-sm backdrop-blur">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
              {brandName} &bull; Google Sheets CMS
            </p>
            <h1 className="font-serif-luxury text-2xl font-semibold sm:text-3xl">
              Wedding Invitations Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshList}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#FAF6F0] px-3 py-2 text-xs font-medium text-[#6B5B4E] hover:text-[#352A22]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Sync
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#A6821E] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              New Wedding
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

        {error && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5B4E]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search couple, slug, or venue..."
              className="w-full rounded-xl border border-[#D4AF37]/40 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#A6821E]"
            />
          </div>
          <p className="text-xs text-[#6B5B4E]">
            Showing {filtered.length} of {weddings.length} client orders
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4AF37]/50 bg-white/70 px-6 py-12 text-center">
            <p className="font-serif-luxury text-xl font-semibold">No wedding cards found</p>
            <p className="mt-1 text-xs text-[#6B5B4E]">
              Click &ldquo;New Wedding&rdquo; to publish your first luxury 3D invitation to Google Sheets.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((w) => (
              <article
                key={w.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/40 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <StatusBadge wedding={w} />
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
                    onClick={() => copyWhatsAppHandover(w)}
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
                    onClick={() => setEditing(w)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#352A22]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(w.slug)}
                    aria-label={`Delete ${w.slug}`}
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

      {editing !== undefined && (
        <WeddingFormModal
          initialWedding={editing}
          siteUrl={resolvedBaseUrl}
          defaultTzOffset={defaultTzOffset}
          onClose={() => setEditing(undefined)}
          onSaved={handleSaved}
        />
      )}
    </main>
  );
}
