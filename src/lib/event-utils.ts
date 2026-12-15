import type { EventRecord, ExpiredEventPublic, ScheduleSlot } from './event-types';
import { formatDisplayDate, sanitizeExternalUrl } from './wedding-utils';

const DEFAULT_TZ_OFFSET = process.env.NEXT_PUBLIC_DEFAULT_TZ_OFFSET || '+05:00';

export const DEFAULT_SCHEDULE_SLOTS: ReadonlyArray<ScheduleSlot> = [
  { label: 'Arrival & Tilawat', time: '7:30 PM' },
  { label: 'Bayan', time: '8:15 PM' },
  { label: 'Naat Khuwani', time: '9:15 PM' },
  { label: 'Dua & Tabarruk', time: '10:15 PM' },
];

/** Generate a URL-safe slug from an event title and optional ISO date. */
export function slugifyEventTitle(title: string, eventDate = ''): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const yearOrMonth = eventDate ? eventDate.slice(0, 4) : '';
  const combined = [base || 'mehfil-e-naat', yearOrMonth].filter(Boolean).join('-');
  return combined.slice(0, 64);
}

/** Format an ISO YYYY-MM-DD date string into "Sunday, 20 December 2026". */
export function formatEventDisplayDate(eventDateIso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDateIso.trim());
  if (!match) return formatDisplayDate(eventDateIso);
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

/** Compute expires_at as the day after event_date at 23:59:00+05:00 (Asia/Karachi). */
export function computeEventExpiresAt(
  eventDateIso: string,
  tzOffset: string = DEFAULT_TZ_OFFSET,
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDateIso.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const nextDayUtc = new Date(Date.UTC(year, month - 1, day + 1));
  const yyyy = nextDayUtc.getUTCFullYear();
  const mm = String(nextDayUtc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(nextDayUtc.getUTCDate()).padStart(2, '0');
  const safeOffset = /^[+-]\d{2}:\d{2}$/.test(tzOffset) ? tzOffset : '+05:00';
  return `${yyyy}-${mm}-${dd}T23:59:00${safeOffset}`;
}

/** Determine whether a Mehfil-e-Naat event record is expired at the given timestamp. */
export function isEventExpired(
  record: Pick<EventRecord, 'status' | 'expires_at'>,
  nowMs: number = Date.now(),
): boolean {
  if (record.status === 'expired') return true;
  if (!record.expires_at) return false;
  const expiresMs = Date.parse(record.expires_at);
  if (Number.isNaN(expiresMs)) return false;
  return nowMs > expiresMs;
}

/** Strip sensitive venue/schedule details from an expired event response. */
export function stripSensitiveEventFields(record: EventRecord): ExpiredEventPublic {
  return {
    expired: true,
    slug: record.slug,
    event_title: record.event_title,
    bride_name: record.bride_name || '',
    groom_name: record.groom_name || '',
    display_date: record.display_date,
    hijri_date: record.hijri_date,
  };
}

/** Format bride & groom names cleanly when one or both are present. */
export function formatEventCoupleNames(brideName: string, groomName: string): string {
  const b = (brideName || '').trim();
  const g = (groomName || '').trim();
  if (b && g) return `${b} & ${g}`;
  return b || g;
}

/** Parse schedule_json safely into 4 timeline slots, falling back to defaults. */
export function parseScheduleJson(raw: string): ScheduleSlot[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...DEFAULT_SCHEDULE_SLOTS];
    const clean = parsed
      .filter(
        (item): item is { label: string; time: string } =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as { label?: unknown }).label === 'string' &&
          typeof (item as { time?: unknown }).time === 'string',
      )
      .map((item) => ({ label: item.label.trim(), time: item.time.trim() }))
      .filter((item) => item.label && item.time)
      .slice(0, 6);
    return clean.length > 0 ? clean : [...DEFAULT_SCHEDULE_SLOTS];
  } catch {
    return [...DEFAULT_SCHEDULE_SLOTS];
  }
}

/** Build a safe Google Maps destination link for a Mehfil venue. */
export function buildEventMapsUrl(
  customUrl: string,
  venueName: string,
  venueAddress: string,
): string {
  const safeCustom = sanitizeExternalUrl(customUrl);
  if (safeCustom) return safeCustom;
  const query = [venueName, venueAddress].filter(Boolean).join(', ').trim() || 'Mehfil Banquet Hall';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function escapeIcs(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function parseSlotTime(timeStr: string): { hour: number; min: number } {
  const match = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(timeStr);
  if (!match) return { hour: 19, min: 30 };
  let hour = Number(match[1]);
  const min = Number(match[2]);
  const meridiem = (match[3] || '').toUpperCase();
  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  return { hour: Math.min(23, Math.max(0, hour)), min: Math.min(59, Math.max(0, min)) };
}

/** Build an RFC 5545 .ics calendar payload for a Mehfil-e-Naat & Bayan gathering. */
export function buildEventIcsContent(event: EventRecord): string {
  const slots = parseScheduleJson(event.schedule_json);
  const first = parseSlotTime(slots[0]?.time || '7:30 PM');
  const last = parseSlotTime(slots[slots.length - 1]?.time || '10:30 PM');
  const cleanDate = event.event_date.replace(/[^0-9]/g, '').slice(0, 8) || '20261220';
  const dtStart = `${cleanDate}T${String(first.hour).padStart(2, '0')}${String(first.min).padStart(2, '0')}00`;
  const endHour = Math.max(first.hour + 2, Math.min(23, last.hour + 1));
  const dtEnd = `${cleanDate}T${String(endHour).padStart(2, '0')}${String(last.min).padStart(2, '0')}00`;
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const scheduleSummary = slots.map((s) => `${s.label}: ${s.time}`).join(' | ');
  const couple = formatEventCoupleNames(event.bride_name, event.groom_name);
  const coupleLine = couple ? `Wedding Celebration of ${couple}. ` : '';
  const description = `${coupleLine}${event.host_name}. ${event.speaker_1_role}: ${event.speaker_1_name} | ${event.speaker_2_role}: ${event.speaker_2_name}. ${scheduleSummary}`;
  const location = [event.venue_name, event.venue_address].filter(Boolean).join(', ');
  const summary = couple ? `${event.event_title} — ${couple}` : event.event_title;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bismillah Mehfil Invitations//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.slug}@mehfil-invites`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Build a ready-to-copy WhatsApp client handover message for a saved Mehfil event. */
export function buildEventHandoverMessage(siteUrl: string, event: EventRecord): string {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  const liveUrl = `${cleanBase}/i/${event.slug}`;
  const expiryNote = event.expires_at ? event.expires_at.slice(0, 10) : 'the day after the gathering';
  const couple = formatEventCoupleNames(event.bride_name, event.groom_name);
  return [
    `Assalamu Alaikum Wa Rahmatullahi Wa Barakatuh ✨`,
    `Your luxury 3D invitation for *${event.event_title}*${couple ? ` (${couple})` : ''} is now live:`,
    ``,
    `🔗 *Invitation Link:* ${liveUrl}`,
    `📅 *Date:* ${event.display_date} (${event.hijri_date})`,
    `🎙️ *${event.speaker_1_role}:* ${event.speaker_1_name}`,
    `🕌 *${event.speaker_2_role}:* ${event.speaker_2_name}`,
    `📍 *Venue:* ${event.venue_name}`,
    `⏳ *Active Until:* ${expiryNote} (automatically turns into an Alhamdulillah keepsake afterwards).`,
    ``,
    `JazakAllah Khair — you can share this link directly with guests on WhatsApp.`,
  ].join('\n');
}
