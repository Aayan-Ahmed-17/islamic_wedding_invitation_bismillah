'use client';

import { useState, type FormEvent } from 'react';
import { X, Save, Sparkles, Copy, Check, MessageCircle } from 'lucide-react';
import type { EventRecord, EventStatus, ScheduleSlot } from '@/lib/event-types';
import {
  DEFAULT_SCHEDULE_SLOTS,
  buildEventHandoverMessage,
  computeEventExpiresAt,
  formatEventDisplayDate,
  parseScheduleJson,
  slugifyEventTitle,
} from '@/lib/event-utils';

interface EventFormModalProps {
  initialEvent: EventRecord | null;
  siteUrl: string;
  defaultTzOffset: string;
  onClose: () => void;
  onSaved: (saved: EventRecord) => void;
}

interface EventFormState {
  slug: string;
  status: EventStatus;
  event_title: string;
  host_name: string;
  bride_name: string;
  groom_name: string;
  seal_monogram: string;
  event_date: string;
  display_date: string;
  hijri_date: string;
  speaker_1_name: string;
  speaker_1_role: string;
  speaker_2_name: string;
  speaker_2_role: string;
  scheduleSlots: [ScheduleSlot, ScheduleSlot, ScheduleSlot, ScheduleSlot];
  venue_name: string;
  venue_address: string;
  google_maps_url: string;
  closing_message: string;
  closing_dua_arabic: string;
  closing_dua_translation: string;
  expires_at: string;
}

const CLOSING_DUA_PRESETS: ReadonlyArray<{
  label: string;
  arabic: string;
  translation: string;
}> = [
  {
    label: 'Durood & Acceptance Dua',
    arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ',
    translation:
      'Our Lord, accept this gathering from us. Indeed, You are the All-Hearing, the All-Knowing.',
  },
  {
    label: 'Peace, Mercy & Barakah Dua',
    arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ وَبَارِكْ وَسَلِّمْ',
    translation:
      'O Allah, send eternal peace, mercy, and blessings upon Prophet Muhammad (ﷺ) and his noble family.',
  },
];

function toFourSlots(slots: ScheduleSlot[]): [ScheduleSlot, ScheduleSlot, ScheduleSlot, ScheduleSlot] {
  return [
    slots[0] || { ...DEFAULT_SCHEDULE_SLOTS[0] },
    slots[1] || { ...DEFAULT_SCHEDULE_SLOTS[1] },
    slots[2] || { ...DEFAULT_SCHEDULE_SLOTS[2] },
    slots[3] || { ...DEFAULT_SCHEDULE_SLOTS[3] },
  ];
}

function buildInitialState(initial: EventRecord | null, tzOffset: string): EventFormState {
  if (initial) {
    return {
      slug: initial.slug,
      status: initial.status,
      event_title: initial.event_title,
      host_name: initial.host_name,
      bride_name: initial.bride_name || '',
      groom_name: initial.groom_name || '',
      seal_monogram: initial.seal_monogram,
      event_date: initial.event_date,
      display_date: initial.display_date,
      hijri_date: initial.hijri_date,
      speaker_1_name: initial.speaker_1_name,
      speaker_1_role: initial.speaker_1_role,
      speaker_2_name: initial.speaker_2_name,
      speaker_2_role: initial.speaker_2_role,
      scheduleSlots: toFourSlots(parseScheduleJson(initial.schedule_json)),
      venue_name: initial.venue_name,
      venue_address: initial.venue_address,
      google_maps_url: initial.google_maps_url,
      closing_message: initial.closing_message,
      closing_dua_arabic: initial.closing_dua_arabic,
      closing_dua_translation: initial.closing_dua_translation,
      expires_at: initial.expires_at,
    };
  }
  const defaultDate = '2026-12-20';
  return {
    slug: 'mehfil-e-naat-2026',
    status: 'active',
    event_title: 'Mehfil-e-Naat & Bayan',
    host_name: 'Hosted by Al-Madina Islamic Committee',
    bride_name: '',
    groom_name: '',
    seal_monogram: 'ﷺ',
    event_date: defaultDate,
    display_date: formatEventDisplayDate(defaultDate),
    hijri_date: '10 Rajab 1448 AH',
    speaker_1_name: 'Allama Ahmed Raza',
    speaker_1_role: 'Bayan',
    speaker_2_name: 'Bilal Qadri',
    speaker_2_role: 'Naat Khuwani',
    scheduleSlots: toFourSlots([...DEFAULT_SCHEDULE_SLOTS]),
    venue_name: '3 Star Banquet',
    venue_address: '',
    google_maps_url: '',
    closing_message:
      'Your presence and sincere duas will illuminate this blessed gathering of remembrance and Durood.',
    closing_dua_arabic: CLOSING_DUA_PRESETS[0].arabic,
    closing_dua_translation: CLOSING_DUA_PRESETS[0].translation,
    expires_at: computeEventExpiresAt(defaultDate, tzOffset),
  };
}

/** Create or edit a Mehfil-e-Naat & Bayan invitation in the Events Google Sheet. */
export default function EventFormModal({
  initialEvent,
  siteUrl,
  defaultTzOffset,
  onClose,
  onSaved,
}: EventFormModalProps) {
  const isEditing = Boolean(initialEvent);
  const [form, setForm] = useState<EventFormState>(() =>
    buildInitialState(initialEvent, defaultTzOffset),
  );
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [overrideExpiry, setOverrideExpiry] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedRecord, setSavedRecord] = useState<EventRecord | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  function handleTitleChange(title: string): void {
    setForm((prev) => ({
      ...prev,
      event_title: title,
      slug: slugTouched ? prev.slug : slugifyEventTitle(title, prev.event_date),
    }));
  }

  function handleEventDateChange(newDate: string): void {
    setForm((prev) => ({
      ...prev,
      event_date: newDate,
      display_date: formatEventDisplayDate(newDate) || prev.display_date,
      slug: slugTouched ? prev.slug : slugifyEventTitle(prev.event_title, newDate),
      expires_at: overrideExpiry
        ? prev.expires_at
        : computeEventExpiresAt(newDate, defaultTzOffset),
    }));
  }

  function updateSlot(index: 0 | 1 | 2 | 3, field: 'label' | 'time', value: string): void {
    setForm((prev) => {
      const nextSlots: [ScheduleSlot, ScheduleSlot, ScheduleSlot, ScheduleSlot] = [
        { ...prev.scheduleSlots[0] },
        { ...prev.scheduleSlots[1] },
        { ...prev.scheduleSlots[2] },
        { ...prev.scheduleSlots[3] },
      ];
      nextSlots[index][field] = value;
      return { ...prev, scheduleSlots: nextSlots };
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const endpoint = isEditing
        ? `/api/admin/events/${encodeURIComponent(initialEvent!.slug)}`
        : '/api/admin/events';
      const method = isEditing ? 'PUT' : 'POST';

      const { scheduleSlots, ...rest } = form;
      const payload = {
        ...rest,
        schedule_json: JSON.stringify(scheduleSlots),
        ...(isEditing ? { original_slug: initialEvent!.slug } : {}),
      };

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        data?: EventRecord;
      };

      if (!res.ok || !data.ok || !data.data) {
        setError(data.error || 'Failed to save Mehfil event.');
        setSaving(false);
        return;
      }

      setSavedRecord(data.data);
      onSaved(data.data);
      setSaving(false);
    } catch {
      setError('Network error while saving event.');
      setSaving(false);
    }
  }

  async function copyHandoverMessage(): Promise<void> {
    if (!savedRecord) return;
    await navigator.clipboard.writeText(buildEventHandoverMessage(siteUrl, savedRecord));
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2200);
  }

  const inputCls =
    'w-full rounded-xl border border-[#D4AF37]/40 bg-white px-3 py-2 text-sm text-[#352A22] outline-none transition focus:border-[#0F2922] focus:ring-2 focus:ring-[#D4AF37]/25';
  const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B5B4E]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm">
      <div className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#D4AF37]/50 bg-[#FAF6F0] p-5 text-[#352A22] shadow-2xl sm:p-7">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2922]">
              {isEditing ? `Editing /i/${initialEvent?.slug}` : 'New Mehfil-e-Naat & Bayan'}
            </p>
            <h2 className="font-serif-luxury text-2xl font-semibold">
              {isEditing ? 'Update Spiritual Gathering' : 'Create Mehfil-e-Naat Invitation'}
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
              Saved <strong>{savedRecord.event_title}</strong> to the <code>Events</code> Google Sheet!
            </div>

            <div className="rounded-2xl border border-[#D4AF37]/45 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F2922]">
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
                {buildEventHandoverMessage(siteUrl, savedRecord)}
              </pre>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#0F2922] px-4 py-2 text-xs font-semibold text-white"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="e-title">Event Title *</label>
                <input
                  id="e-title"
                  required
                  value={form.event_title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-host">Host / Organizer *</label>
                <input
                  id="e-host"
                  required
                  value={form.host_name}
                  onChange={(e) => setForm((p) => ({ ...p, host_name: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-bride">Bride Name (Wedding Event)</label>
                <input
                  id="e-bride"
                  value={form.bride_name}
                  onChange={(e) => setForm((p) => ({ ...p, bride_name: e.target.value }))}
                  placeholder="Optional — e.g. Zoya Siddiqui"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-groom">Groom Name (Wedding Event)</label>
                <input
                  id="e-groom"
                  value={form.groom_name}
                  onChange={(e) => setForm((p) => ({ ...p, groom_name: e.target.value }))}
                  placeholder="Optional — e.g. Aayan Ahmed"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-slug">URL Slug (/i/slug) *</label>
                <input
                  id="e-slug"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((p) => ({ ...p, slug: e.target.value }));
                  }}
                  placeholder="mehfil-e-naat-dec"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} htmlFor="e-seal">Wax Seal Monogram *</label>
                  <input
                    id="e-seal"
                    required
                    value={form.seal_monogram}
                    onChange={(e) => setForm((p) => ({ ...p, seal_monogram: e.target.value }))}
                    placeholder="ﷺ or M & N"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="e-status">Status *</label>
                  <select
                    id="e-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value as EventStatus }))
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls} htmlFor="e-date">Event Date (ISO) *</label>
                <input
                  id="e-date"
                  type="date"
                  required
                  value={form.event_date}
                  onChange={(e) => handleEventDateChange(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-display-date">Display Date *</label>
                <input
                  id="e-display-date"
                  required
                  value={form.display_date}
                  onChange={(e) => setForm((p) => ({ ...p, display_date: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-hijri">Hijri Date *</label>
                <input
                  id="e-hijri"
                  required
                  value={form.hijri_date}
                  onChange={(e) => setForm((p) => ({ ...p, hijri_date: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#D4AF37]/30 bg-white/70 p-3.5 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="e-s1-name">Speaker 1 Name *</label>
                <input
                  id="e-s1-name"
                  required
                  value={form.speaker_1_name}
                  onChange={(e) => setForm((p) => ({ ...p, speaker_1_name: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-s1-role">Speaker 1 Role *</label>
                <input
                  id="e-s1-role"
                  required
                  value={form.speaker_1_role}
                  onChange={(e) => setForm((p) => ({ ...p, speaker_1_role: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-s2-name">Speaker 2 Name *</label>
                <input
                  id="e-s2-name"
                  required
                  value={form.speaker_2_name}
                  onChange={(e) => setForm((p) => ({ ...p, speaker_2_name: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-s2-role">Speaker 2 Role *</label>
                <input
                  id="e-s2-role"
                  required
                  value={form.speaker_2_role}
                  onChange={(e) => setForm((p) => ({ ...p, speaker_2_role: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/30 bg-white/70 p-3.5">
              <p className={labelCls}>4-Slot Gathering Timeline (Stage 6 Scroll)</p>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {([0, 1, 2, 3] as const).map((idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-2">
                    <input
                      required
                      aria-label={`Slot ${idx + 1} label`}
                      value={form.scheduleSlots[idx].label}
                      onChange={(e) => updateSlot(idx, 'label', e.target.value)}
                      placeholder="Program slot"
                      className={`${inputCls} col-span-3`}
                    />
                    <input
                      required
                      aria-label={`Slot ${idx + 1} time`}
                      value={form.scheduleSlots[idx].time}
                      onChange={(e) => updateSlot(idx, 'time', e.target.value)}
                      placeholder="7:30 PM"
                      className={`${inputCls} col-span-2`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls} htmlFor="e-venue">Venue Name *</label>
                <input
                  id="e-venue"
                  required
                  value={form.venue_name}
                  onChange={(e) => setForm((p) => ({ ...p, venue_name: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-addr">Venue Full Address *</label>
                <input
                  id="e-addr"
                  required
                  value={form.venue_address}
                  onChange={(e) => setForm((p) => ({ ...p, venue_address: e.target.value }))}
                  placeholder="Block 7, Gulshan-e-Iqbal, Karachi"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="e-maps">Google Maps URL</label>
                <input
                  id="e-maps"
                  type="url"
                  value={form.google_maps_url}
                  onChange={(e) => setForm((p) => ({ ...p, google_maps_url: e.target.value }))}
                  placeholder="https://maps.google.com/?q=..."
                  className={inputCls}
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-white/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className={labelCls} htmlFor="e-closing">Closing Note &amp; Dua (Stage 8)</label>
                <select
                  aria-label="Closing Dua preset"
                  value=""
                  onChange={(e) => {
                    const preset = CLOSING_DUA_PRESETS.find((p) => p.label === e.target.value);
                    if (preset) {
                      setForm((p) => ({
                        ...p,
                        closing_dua_arabic: preset.arabic,
                        closing_dua_translation: preset.translation,
                      }));
                    }
                  }}
                  className="rounded-lg border border-[#D4AF37]/40 bg-white px-2 py-1 text-[11px] text-[#0F2922]"
                >
                  <option value="">Insert Closing Dua Preset...</option>
                  {CLOSING_DUA_PRESETS.map((p) => (
                    <option key={p.label} value={p.label}>{p.label}</option>
                  ))}
                </select>
              </div>
              <input
                id="e-closing"
                required
                value={form.closing_message}
                onChange={(e) => setForm((p) => ({ ...p, closing_message: e.target.value }))}
                className={inputCls}
              />
              <input
                aria-label="Closing Arabic Dua"
                required
                dir="rtl"
                value={form.closing_dua_arabic}
                onChange={(e) => setForm((p) => ({ ...p, closing_dua_arabic: e.target.value }))}
                className={`${inputCls} font-amiri text-base`}
              />
              <input
                aria-label="Closing Dua Translation"
                required
                value={form.closing_dua_translation}
                onChange={(e) =>
                  setForm((p) => ({ ...p, closing_dua_translation: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div className="rounded-xl border border-[#D4AF37]/35 bg-white/80 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className={labelCls} htmlFor="e-expires">
                  Auto-Expiration (Event Date + 1 Day 11:59 PM +05:00)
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
                          expires_at: computeEventExpiresAt(p.event_date, defaultTzOffset),
                        }));
                      }
                    }}
                  />
                  Manual override
                </label>
              </div>
              <input
                id="e-expires"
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
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2922] px-5 py-2.5 text-xs font-semibold text-[#F3E5AB] shadow-md hover:brightness-110 disabled:opacity-60"
              >
                {saving ? <Sparkles className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'Saving to Events Sheet...' : isEditing ? 'Save Changes' : 'Create & Generate Handover'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
