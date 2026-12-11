import type { ExpiredWeddingPublic, WeddingRecord } from './types';

const DEFAULT_TZ_OFFSET = process.env.NEXT_PUBLIC_DEFAULT_TZ_OFFSET || '+05:00';

/** Normalize bride and groom names into a URL-safe slug. */
export function slugifyCoupleNames(brideName: string, groomName: string): string {
  const combined = `${groomName} ${brideName}`.trim() || `${brideName} ${groomName}`.trim();
  return combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/** Normalize an arbitrary slug string to safe URL characters. */
export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/** Derive couple initials such as "A & Z" from bride and groom names. */
export function deriveInitials(brideName: string, groomName: string): string {
  const g = groomName.trim().charAt(0).toUpperCase();
  const b = brideName.trim().charAt(0).toUpperCase();
  if (g && b) return `${g} & ${b}`;
  if (b) return b;
  if (g) return g;
  return 'B & G';
}

/** Compute expires_at as the day after event_date at 23:59:59 in the configured offset. */
export function computeDefaultExpiresAt(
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
  return `${yyyy}-${mm}-${dd}T23:59:59${safeOffset}`;
}

/** Format an ISO YYYY-MM-DD date string into a readable Gregorian display date. */
export function formatDisplayDate(eventDateIso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDateIso.trim());
  if (!match) return '';
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

/** Determine whether a wedding record is expired at the given timestamp. */
export function isWeddingExpired(
  record: Pick<WeddingRecord, 'status' | 'expires_at'>,
  nowMs: number = Date.now(),
): boolean {
  if (record.status === 'expired') return true;
  if (!record.expires_at) return false;
  const expiresMs = Date.parse(record.expires_at);
  if (Number.isNaN(expiresMs)) return false;
  return nowMs > expiresMs;
}

/** Strip sensitive operational fields from an expired wedding payload. */
export function stripSensitiveFields(record: WeddingRecord): ExpiredWeddingPublic {
  return {
    expired: true,
    slug: record.slug,
    bride_name: record.bride_name,
    groom_name: record.groom_name,
    display_date: record.display_date,
    hijri_date: record.hijri_date,
  };
}

/** Return whole days remaining until expires_at (negative when already past). */
export function getDaysUntilExpiry(expiresAt: string, nowMs: number = Date.now()): number | null {
  const expMs = Date.parse(expiresAt);
  if (Number.isNaN(expMs)) return null;
  return Math.ceil((expMs - nowMs) / (1000 * 60 * 60 * 24));
}

/** Allow only http(s) or root-relative image/link URLs; return empty string otherwise. */
export function sanitizeExternalUrl(raw: string | undefined | null, allowRelative = false): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

/** Build a safe Google Maps destination link from custom URL or venue text. */
export function buildMapsUrl(customUrl: string, venueName: string, venueAddress: string): string {
  const safeCustom = sanitizeExternalUrl(customUrl);
  if (safeCustom) return safeCustom;
  const query = [venueName, venueAddress].filter(Boolean).join(', ').trim() || 'Wedding Banquet Hall';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Build a WhatsApp RSVP URL from a phone number or URL. */
export function buildWhatsAppRsvpUrl(contact: string, bride: string, groom: string): string {
  const safeUrl = sanitizeExternalUrl(contact);
  if (safeUrl) return safeUrl;
  const digits = contact.replace(/[^\d]/g, '');
  const message = encodeURIComponent(
    `Assalamu Alaikum! Confirming our joyful attendance for the wedding of ${bride} & ${groom}.`,
  );
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${message}`;
  }
  return `mailto:?subject=${encodeURIComponent(`RSVP: ${bride} & ${groom}`)}&body=${message}`;
}

/** Parse a human time like "7:30 PM Sharp" into 24h { hour, minute }. */
function parseTimeOfDay(timeStr: string, fallbackHour: number, fallbackMin: number): { hour: number; min: number } {
  const match = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(timeStr);
  if (!match) return { hour: fallbackHour, min: fallbackMin };
  let hour = Number(match[1]);
  const min = Number(match[2]);
  const meridiem = (match[3] || '').toUpperCase();
  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  return { hour: Math.min(23, Math.max(0, hour)), min: Math.min(59, Math.max(0, min)) };
}

/** Format a local YYYY-MM-DD + time into an ICS floating/UTC-friendly timestamp YYYYMMDDTHHMMSS. */
function formatIcsStamp(eventDate: string, hour: number, min: number): string {
  const cleanDate = eventDate.replace(/[^0-9]/g, '').slice(0, 8) || '20261220';
  return `${cleanDate}T${String(hour).padStart(2, '0')}${String(min).padStart(2, '0')}00`;
}

/** Escape special characters for RFC 5545 ICS text properties. */
function escapeIcsText(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

/** Build an RFC 5545 .ics calendar payload containing Nikah & Walima events. */
export function buildIcsContent(wedding: WeddingRecord): string {
  const nikah = parseTimeOfDay(wedding.nikah_time, 19, 30);
  const dinner = parseTimeOfDay(wedding.dinner_time, 21, 0);
  const nikahEndHour = Math.min(23, nikah.hour + 1);
  const dinnerEndHour = Math.min(23, dinner.hour + 2);
  const location = escapeIcsText([wedding.venue_name, wedding.venue_address].filter(Boolean).join(', '));
  const couple = escapeIcsText(`${wedding.bride_name} & ${wedding.groom_name}`);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bismillah Luxury Invitations//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${wedding.slug}-nikah@bismillah-invites`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${formatIcsStamp(wedding.event_date, nikah.hour, nikah.min)}`,
    `DTEND:${formatIcsStamp(wedding.event_date, nikahEndHour, nikah.min)}`,
    `SUMMARY:Nikah Ceremony — ${couple}`,
    `DESCRIPTION:${escapeIcsText(`Bismillah. ${wedding.nikah_time} | ${wedding.hijri_date}`)}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'BEGIN:VEVENT',
    `UID:${wedding.slug}-walima@bismillah-invites`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${formatIcsStamp(wedding.event_date, dinner.hour, dinner.min)}`,
    `DTEND:${formatIcsStamp(wedding.event_date, dinnerEndHour, dinner.min)}`,
    `SUMMARY:Walima & Dinner — ${couple}`,
    `DESCRIPTION:${escapeIcsText(`${wedding.dinner_time} | ${wedding.dinner_details}`)}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Build a ready-to-send WhatsApp client handover message for a saved wedding. */
export function buildHandoverMessage(siteUrl: string, wedding: WeddingRecord): string {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  const liveUrl = `${cleanBase}/i/${wedding.slug}`;
  const expiryNote = wedding.expires_at ? wedding.expires_at.slice(0, 10) : 'the day after the wedding';
  return [
    `Assalamu Alaikum! ✨`,
    `Your luxury 3D wedding invitation for *${wedding.bride_name} & ${wedding.groom_name}* is now live:`,
    ``,
    `🔗 *Invitation Link:* ${liveUrl}`,
    `📅 *Event Date:* ${wedding.display_date} (${wedding.hijri_date})`,
    `⏳ *Active Until:* ${expiryNote} (automatically transitions to an Alhamdulillah keepsake page after the celebration).`,
    ``,
    `You can forward this link directly to your guests on WhatsApp. BarakAllahu Lakuma!`,
  ].join('\n');
}
