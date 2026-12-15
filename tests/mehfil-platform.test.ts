import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEventHandoverMessage,
  buildEventIcsContent,
  computeEventExpiresAt,
  formatEventDisplayDate,
  parseScheduleJson,
  slugifyEventTitle,
  isEventExpired,
  stripSensitiveEventFields,
} from '../src/lib/event-utils';
import { eventMutationSchema } from '../src/lib/event-validation';
import { wrapCanvasLines } from '../src/lib/keepsake-canvas';
import type { EventRecord } from '../src/lib/event-types';

const SAMPLE_EVENT: EventRecord = {
  slug: 'mehfil-e-naat-dec',
  status: 'active',
  event_title: 'Mehfil-e-Naat & Bayan',
  host_name: 'Hosted by Al-Madina Islamic Committee',
  bride_name: 'Zoya Siddiqui',
  groom_name: 'Aayan Ahmed',
  seal_monogram: 'ﷺ',
  event_date: '2026-12-20',
  display_date: 'Sunday, 20 December 2026',
  hijri_date: '10 Rajab 1448 AH',
  speaker_1_name: 'Allama Ahmed Raza',
  speaker_1_role: 'Bayan',
  speaker_2_name: 'Bilal Qadri',
  speaker_2_role: 'Naat Khuwani',
  schedule_json: JSON.stringify([
    { label: 'Arrival & Tilawat', time: '7:30 PM' },
    { label: 'Bayan', time: '8:15 PM' },
    { label: 'Naat Khuwani', time: '9:15 PM' },
    { label: 'Dua & Tabarruk', time: '10:15 PM' },
  ]),
  venue_name: '3 Star Banquet',
  venue_address: 'Main Shahrah-e-Faisal, Karachi',
  google_maps_url: 'https://maps.google.com/?q=3+Star+Banquet',
  closing_message: 'Join us with your family for Durood & Dua.',
  closing_dua_arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا',
  closing_dua_translation: 'Our Lord, accept this from us.',
  expires_at: '2026-12-21T23:59:00+05:00',
  created_at: '2026-12-10T10:00:00.000Z',
  updated_at: '2026-12-10T10:00:00.000Z',
};

describe('event-utils', () => {
  it('generates URL-safe event slugs and formatted display dates', () => {
    assert.equal(slugifyEventTitle('Mehfil-e-Naat & Bayan', '2026-12-20'), 'mehfil-e-naat-bayan-2026');
    assert.equal(formatEventDisplayDate('2026-12-20'), 'Sunday, 20 December 2026');
  });

  it('computes expires_at as event_date + 1 day at 23:59:00+05:00', () => {
    assert.equal(computeEventExpiresAt('2026-12-20', '+05:00'), '2026-12-21T23:59:00+05:00');
    assert.equal(computeEventExpiresAt('2026-12-31', '+05:00'), '2027-01-01T23:59:00+05:00');
  });

  it('enforces event expiry and strips venue_address, google_maps_url, and schedule_json', () => {
    const before = Date.parse('2026-12-21T23:58:59+05:00');
    const after = Date.parse('2026-12-21T23:59:01+05:00');

    assert.equal(isEventExpired(SAMPLE_EVENT, before), false);
    assert.equal(isEventExpired(SAMPLE_EVENT, after), true);
    assert.equal(isEventExpired({ ...SAMPLE_EVENT, status: 'expired' }, before), true);

    const stripped = stripSensitiveEventFields(SAMPLE_EVENT);
    assert.deepEqual(stripped, {
      expired: true,
      slug: 'mehfil-e-naat-dec',
      event_title: 'Mehfil-e-Naat & Bayan',
      bride_name: 'Zoya Siddiqui',
      groom_name: 'Aayan Ahmed',
      display_date: 'Sunday, 20 December 2026',
      hijri_date: '10 Rajab 1448 AH',
    });
    assert.equal('venue_address' in stripped, false);
    assert.equal('google_maps_url' in stripped, false);
    assert.equal('schedule_json' in stripped, false);
  });

  it('parses schedule_json safely and creates valid ICS and WhatsApp handover messages', () => {
    const slots = parseScheduleJson(SAMPLE_EVENT.schedule_json);
    assert.equal(slots.length, 4);
    assert.equal(slots[1].label, 'Bayan');

    const ics = buildEventIcsContent(SAMPLE_EVENT);
    assert.match(ics, /SUMMARY:Mehfil-e-Naat & Bayan — Zoya Siddiqui & Aayan Ahmed/);
    assert.match(ics, /LOCATION:3 Star Banquet/);

    const msg = buildEventHandoverMessage('https://digicard-studio.vercel.app/', SAMPLE_EVENT);
    assert.match(msg, /https:\/\/digicard-studio\.vercel\.app\/i\/mehfil-e-naat-dec/);
    assert.match(msg, /Zoya Siddiqui & Aayan Ahmed/);
    assert.match(msg, /Allama Ahmed Raza/);
  });
});

describe('event-validation', () => {
  it('validates 22-column event payloads and rejects unknown fields', () => {
    const { created_at: _c, updated_at: _u, ...input } = SAMPLE_EVENT;
    assert.equal(eventMutationSchema.safeParse(input).success, true);
    assert.equal(eventMutationSchema.safeParse({ ...input, extra_col: 'x' }).success, false);
  });
});

describe('keepsake-canvas wrapping', () => {
  it('wraps long venue and closing messages cleanly without exceeding maxWidth', () => {
    const mockCtx = {
      measureText: (txt: string) => ({ width: txt.length * 10 }),
    } as unknown as CanvasRenderingContext2D;

    const lines = wrapCanvasLines(
      mockCtx,
      'Pearl Continental Grand Ballroom Block 7 Gulshan Iqbal Karachi Pakistan',
      240,
    );
    assert.ok(lines.length >= 3);
    for (const line of lines) {
      assert.ok(line.length * 10 <= 240);
    }
  });
});
