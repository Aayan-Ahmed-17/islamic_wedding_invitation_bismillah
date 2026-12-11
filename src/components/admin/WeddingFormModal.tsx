'use client';

import { useState, type FormEvent } from 'react';
import { X, Save, Sparkles, Copy, Check, MessageCircle } from 'lucide-react';
import type { WeddingRecord, WeddingStatus } from '@/lib/types';
import {
  buildHandoverMessage,
  computeDefaultExpiresAt,
  deriveInitials,
  formatDisplayDate,
  slugifyCoupleNames,
} from '@/lib/wedding-utils';
import { BANQUET_PRESETS, DRESS_CODE_PRESETS, HOST_PHRASE_PRESETS } from './presets';

interface WeddingFormModalProps {
  initialWedding: WeddingRecord | null;
  siteUrl: string;
  defaultTzOffset: string;
  onClose: () => void;
  onSaved: (saved: WeddingRecord) => void;
}

interface FormState {
  slug: string;
  status: WeddingStatus;
  bride_name: string;
  groom_name: string;
  initials: string;
  hosts_text: string;
  event_date: string;
  display_date: string;
  hijri_date: string;
  nikah_time: string;
  dinner_time: string;
  dinner_details: string;
  venue_name: string;
  venue_address: string;
  google_maps_url: string;
  dress_code: string;
  rsvp_whatsapp: string;
  cover_image_url: string;
  expires_at: string;
}

function buildInitialState(
  initial: WeddingRecord | null,
  tzOffset: string,
): FormState {
  if (initial) {
    return {
      slug: initial.slug,
      status: initial.status,
      bride_name: initial.bride_name,
      groom_name: initial.groom_name,
      initials: initial.initials,
      hosts_text: initial.hosts_text,
      event_date: initial.event_date,
      display_date: initial.display_date,
      hijri_date: initial.hijri_date,
      nikah_time: initial.nikah_time,
      dinner_time: initial.dinner_time,
      dinner_details: initial.dinner_details,
      venue_name: initial.venue_name,
      venue_address: initial.venue_address,
      google_maps_url: initial.google_maps_url,
      dress_code: initial.dress_code,
      rsvp_whatsapp: initial.rsvp_whatsapp,
      cover_image_url: initial.cover_image_url,
      expires_at: initial.expires_at,
    };
  }
  const defaultDate = '2026-12-20';
  return {
    slug: '',
    status: 'active',
    bride_name: '',
    groom_name: '',
    initials: '',
    hosts_text: 'Together with their families',
    event_date: defaultDate,
    display_date: formatDisplayDate(defaultDate),
    hijri_date: '10 Rajab 1448 AH',
    nikah_time: '7:30 PM Sharp',
    dinner_time: 'Dinner Served at 9:00 PM',
    dinner_details: 'Traditional Royal Mughlai & Continental Banquet',
    venue_name: '',
    venue_address: '',
    google_maps_url: '',
    dress_code: 'Modest Formal — Ivory, Champagne Gold & Soft Blush',
    rsvp_whatsapp: '',
    cover_image_url: '',
    expires_at: computeDefaultExpiresAt(defaultDate, tzOffset),
  };
}

/** Create or edit a client wedding card with auto-slug, expiry, presets, and handover text. */
export default function WeddingFormModal({
  initialWedding,
  siteUrl,
  defaultTzOffset,
  onClose,
  onSaved,
}: WeddingFormModalProps) {
  const isEditing = Boolean(initialWedding);
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialWedding, defaultTzOffset),
  );
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [initialsTouched, setInitialsTouched] = useState(isEditing);
  const [overrideExpiry, setOverrideExpiry] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedRecord, setSavedRecord] = useState<WeddingRecord | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  function updateCoupleField(field: 'bride_name' | 'groom_name', value: string): void {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (!slugTouched) {
        next.slug = slugifyCoupleNames(next.bride_name, next.groom_name);
      }
      if (!initialsTouched) {
        next.initials = deriveInitials(next.bride_name, next.groom_name);
      }
      return next;
    });
  }

  function handleEventDateChange(newDate: string): void {
    setForm((prev) => ({
      ...prev,
      event_date: newDate,
      display_date: formatDisplayDate(newDate) || prev.display_date,
      expires_at: overrideExpiry
        ? prev.expires_at
        : computeDefaultExpiresAt(newDate, defaultTzOffset),
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const endpoint = isEditing
        ? `/api/admin/weddings/${encodeURIComponent(initialWedding!.slug)}`
        : '/api/admin/weddings';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = isEditing
        ? { ...form, original_slug: initialWedding!.slug }
        : form;

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        data?: WeddingRecord;
      };

      if (!res.ok || !data.ok || !data.data) {
        setError(data.error || 'Failed to save wedding.');
        setSaving(false);
        return;
      }

      setSavedRecord(data.data);
      onSaved(data.data);
      setSaving(false);
    } catch {
      setError('Network error while saving wedding.');
      setSaving(false);
    }
  }

  async function copyHandoverMessage(): Promise<void> {
    if (!savedRecord) return;
    const msg = buildHandoverMessage(siteUrl, savedRecord);
    await navigator.clipboard.writeText(msg);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2200);
  }

  const inputCls =
    'w-full rounded-xl border border-[#D4AF37]/40 bg-white px-3 py-2 text-sm text-[#352A22] outline-none transition focus:border-[#A6821E] focus:ring-2 focus:ring-[#D4AF37]/20';
  const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B5B4E]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm">
      <div className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#D4AF37]/50 bg-[#FAF6F0] p-5 text-[#352A22] shadow-2xl sm:p-7">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
              {isEditing ? `Editing /i/${initialWedding?.slug}` : 'New Client Order'}
            </p>
            <h2 className="font-serif-luxury text-2xl font-semibold">
              {isEditing ? 'Update Wedding Invitation' : 'Create Wedding Invitation'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full border border-[#D4AF37]/40 bg-white p-2 text-[#6B5B4E] hover:text-[#352A22]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {savedRecord ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
              Saved <strong>{savedRecord.bride_name} &amp; {savedRecord.groom_name}</strong> to Google Sheets!
            </div>

            <div className="rounded-2xl border border-[#D4AF37]/45 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A6821E]">
                  <MessageCircle className="h-4 w-4" />
                  One-Click Client WhatsApp Handover Message
                </span>
                <button
                  type="button"
                  onClick={copyHandoverMessage}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#352A22] hover:brightness-105"
                >
                  {copiedMsg ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedMsg ? 'Copied!' : 'Copy Message'}
                </button>
              </div>
              <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[#FAF6F0] p-3 font-sans text-xs leading-relaxed text-[#352A22]">
                {buildHandoverMessage(siteUrl, savedRecord)}
              </pre>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#352A22] px-4 py-2 text-xs font-semibold text-white"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="f-groom">Groom Full Name *</label>
                <input
                  id="f-groom"
                  required
                  value={form.groom_name}
                  onChange={(e) => updateCoupleField('groom_name', e.target.value)}
                  placeholder="Aayan Ahmed"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-bride">Bride Full Name *</label>
                <input
                  id="f-bride"
                  required
                  value={form.bride_name}
                  onChange={(e) => updateCoupleField('bride_name', e.target.value)}
                  placeholder="Zoya Siddiqui"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-slug">URL Slug (/i/slug) *</label>
                <input
                  id="f-slug"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((p) => ({ ...p, slug: e.target.value }));
                  }}
                  placeholder="aayan-zoya"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} htmlFor="f-initials">Seal Initials *</label>
                  <input
                    id="f-initials"
                    required
                    value={form.initials}
                    onChange={(e) => {
                      setInitialsTouched(true);
                      setForm((p) => ({ ...p, initials: e.target.value }));
                    }}
                    placeholder="A & Z"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="f-status">Status *</label>
                  <select
                    id="f-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value as WeddingStatus }))
                    }
                    className={inputCls}
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <label className={labelCls} htmlFor="f-hosts">Hosts / Spiritual Phrase *</label>
                <select
                  aria-label="Host phrase preset"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setForm((p) => ({ ...p, hosts_text: e.target.value }));
                  }}
                  className="rounded-lg border border-[#D4AF37]/40 bg-white px-2 py-1 text-[11px] text-[#A6821E]"
                >
                  <option value="">Insert Muslim Wedding Phrase Preset...</option>
                  {HOST_PHRASE_PRESETS.map((p) => (
                    <option key={p.label} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <input
                id="f-hosts"
                required
                value={form.hosts_text}
                onChange={(e) => setForm((p) => ({ ...p, hosts_text: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls} htmlFor="f-date">Event Date (ISO) *</label>
                <input
                  id="f-date"
                  type="date"
                  required
                  value={form.event_date}
                  onChange={(e) => handleEventDateChange(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-display-date">Display Date *</label>
                <input
                  id="f-display-date"
                  required
                  value={form.display_date}
                  onChange={(e) => setForm((p) => ({ ...p, display_date: e.target.value }))}
                  placeholder="Sunday, December 20, 2026"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-hijri">Hijri Date *</label>
                <input
                  id="f-hijri"
                  required
                  value={form.hijri_date}
                  onChange={(e) => setForm((p) => ({ ...p, hijri_date: e.target.value }))}
                  placeholder="10 Rajab 1448 AH"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="f-nikah">Nikah Time *</label>
                <input
                  id="f-nikah"
                  required
                  value={form.nikah_time}
                  onChange={(e) => setForm((p) => ({ ...p, nikah_time: e.target.value }))}
                  placeholder="7:30 PM Sharp"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-dinner-time">Dinner Time *</label>
                <input
                  id="f-dinner-time"
                  required
                  value={form.dinner_time}
                  onChange={(e) => setForm((p) => ({ ...p, dinner_time: e.target.value }))}
                  placeholder="Dinner Served at 9:00 PM"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <label className={labelCls} htmlFor="f-dinner-details">Dinner / Banquet Details *</label>
                <select
                  aria-label="Banquet preset"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setForm((p) => ({ ...p, dinner_details: e.target.value }));
                  }}
                  className="rounded-lg border border-[#D4AF37]/40 bg-white px-2 py-1 text-[11px] text-[#A6821E]"
                >
                  <option value="">Insert Banquet Preset...</option>
                  {BANQUET_PRESETS.map((p) => (
                    <option key={p.label} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <input
                id="f-dinner-details"
                required
                value={form.dinner_details}
                onChange={(e) => setForm((p) => ({ ...p, dinner_details: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="f-venue-name">Venue Name *</label>
                <input
                  id="f-venue-name"
                  required
                  value={form.venue_name}
                  onChange={(e) => setForm((p) => ({ ...p, venue_name: e.target.value }))}
                  placeholder="Pearl Continental Grand Ballroom"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-venue-addr">Venue Full Address *</label>
                <input
                  id="f-venue-addr"
                  required
                  value={form.venue_address}
                  onChange={(e) => setForm((p) => ({ ...p, venue_address: e.target.value }))}
                  placeholder="Club Road, Civil Lines, Karachi"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="f-maps">Google Maps URL</label>
                <input
                  id="f-maps"
                  type="url"
                  value={form.google_maps_url}
                  onChange={(e) => setForm((p) => ({ ...p, google_maps_url: e.target.value }))}
                  placeholder="https://maps.google.com/?q=..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-rsvp">RSVP WhatsApp Number / Link *</label>
                <input
                  id="f-rsvp"
                  required
                  value={form.rsvp_whatsapp}
                  onChange={(e) => setForm((p) => ({ ...p, rsvp_whatsapp: e.target.value }))}
                  placeholder="+92 300 1234567"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <label className={labelCls} htmlFor="f-dress">Dress Code *</label>
                  <select
                    aria-label="Dress code preset"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setForm((p) => ({ ...p, dress_code: e.target.value }));
                    }}
                    className="rounded-lg border border-[#D4AF37]/40 bg-white px-2 py-1 text-[11px] text-[#A6821E]"
                  >
                    <option value="">Insert Dress Preset...</option>
                    {DRESS_CODE_PRESETS.map((p) => (
                      <option key={p.label} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <input
                  id="f-dress"
                  required
                  value={form.dress_code}
                  onChange={(e) => setForm((p) => ({ ...p, dress_code: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="f-cover">Custom Cover Image URL (Optional)</label>
                <input
                  id="f-cover"
                  type="url"
                  value={form.cover_image_url}
                  onChange={(e) => setForm((p) => ({ ...p, cover_image_url: e.target.value }))}
                  placeholder="Leave blank for default luxury couple cover"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/35 bg-white/80 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className={labelCls} htmlFor="f-expires">
                  Auto-Expiration Timestamp (Event Date + 1 Day 11:59 PM)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#6B5B4E]">
                  <input
                    type="checkbox"
                    checked={overrideExpiry}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setOverrideExpiry(checked);
                      if (!checked) {
                        setForm((p) => ({
                          ...p,
                          expires_at: computeDefaultExpiresAt(p.event_date, defaultTzOffset),
                        }));
                      }
                    }}
                  />
                  Manual override
                </label>
              </div>
              <input
                id="f-expires"
                required
                readOnly={!overrideExpiry}
                value={form.expires_at}
                onChange={(e) => setForm((p) => ({ ...p, expires_at: e.target.value }))}
                className={`${inputCls} mt-1 ${!overrideExpiry ? 'bg-[#F2EAE0]/70 text-[#6B5B4E]' : ''}`}
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-[#D4AF37]/30 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#D4AF37]/40 bg-white px-4 py-2 text-xs font-semibold text-[#6B5B4E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#A6821E] px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:brightness-105 disabled:opacity-60"
              >
                {saving ? <Sparkles className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'Saving to Google Sheets...' : isEditing ? 'Save Changes' : 'Create & Generate Handover'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
