import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHandoverMessage,
  buildIcsContent,
  computeDefaultExpiresAt,
  deriveInitials,
  isWeddingExpired,
  sanitizeExternalUrl,
  slugifyCoupleNames,
  stripSensitiveFields,
} from '../src/lib/wedding-utils';
import { weddingMutationSchema } from '../src/lib/validation';
import {
  createSessionToken,
  verifyAdminPassword,
  verifySessionToken,
} from '../src/lib/session-crypto';
import type { WeddingRecord } from '../src/lib/types';

const SAMPLE_WEDDING: WeddingRecord = {
  slug: 'aayan-zoya',
  status: 'active',
  bride_name: 'Zoya Siddiqui',
  groom_name: 'Aayan Ahmed',
  initials: 'A & Z',
  hosts_text: 'Together with their families',
  event_date: '2026-12-20',
  display_date: 'Sunday, December 20, 2026',
  hijri_date: '10 Rajab 1448 AH',
  nikah_time: '7:30 PM Sharp',
  dinner_time: 'Dinner Served at 9:00 PM',
  dinner_details: 'Traditional Royal Mughlai & Continental Banquet',
  venue_name: 'Pearl Continental Grand Ballroom',
  venue_address: 'Club Road, Civil Lines, Karachi',
  google_maps_url: 'https://maps.google.com/?q=Pearl+Continental+Karachi',
  dress_code: 'Modest Formal — Ivory, Champagne Gold & Soft Blush',
  rsvp_whatsapp: '+923001234567',
  cover_image_url: '',
  expires_at: '2026-12-21T23:59:59+05:00',
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-01T10:00:00.000Z',
};

describe('wedding-utils', () => {
  it('slugifies bride and groom names into URL-safe slugs', () => {
    assert.equal(slugifyCoupleNames('Zoya Siddiqui', 'Aayan Ahmed'), 'aayan-ahmed-zoya-siddiqui');
    assert.equal(deriveInitials('Zoya', 'Aayan'), 'A & Z');
  });

  it('computes expires_at as event_date + 1 day at 23:59:59 including year rollover', () => {
    assert.equal(computeDefaultExpiresAt('2026-12-20', '+05:00'), '2026-12-21T23:59:59+05:00');
    assert.equal(computeDefaultExpiresAt('2026-12-31', '+05:00'), '2027-01-01T23:59:59+05:00');
  });

  it('enforces expiration by status or server timestamp and strips sensitive fields', () => {
    const beforeExpiry = Date.parse('2026-12-21T23:59:58+05:00');
    const afterExpiry = Date.parse('2026-12-22T00:00:00+05:00');

    assert.equal(isWeddingExpired(SAMPLE_WEDDING, beforeExpiry), false);
    assert.equal(isWeddingExpired(SAMPLE_WEDDING, afterExpiry), true);
    assert.equal(isWeddingExpired({ ...SAMPLE_WEDDING, status: 'expired' }, beforeExpiry), true);

    const stripped = stripSensitiveFields(SAMPLE_WEDDING);
    assert.deepEqual(stripped, {
      expired: true,
      slug: 'aayan-zoya',
      bride_name: 'Zoya Siddiqui',
      groom_name: 'Aayan Ahmed',
      display_date: 'Sunday, December 20, 2026',
      hijri_date: '10 Rajab 1448 AH',
    });
    assert.equal('venue_address' in stripped, false);
    assert.equal('google_maps_url' in stripped, false);
    assert.equal('rsvp_whatsapp' in stripped, false);
    assert.equal('dinner_details' in stripped, false);
  });

  it('rejects javascript: and non-http URLs', () => {
    assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeExternalUrl('https://maps.google.com/?q=Karachi'), 'https://maps.google.com/?q=Karachi');
    assert.equal(sanitizeExternalUrl('/images/couple-bg.jpg', true), '/images/couple-bg.jpg');
  });

  it('builds valid .ics calendar and WhatsApp handover messages', () => {
    const ics = buildIcsContent(SAMPLE_WEDDING);
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /SUMMARY:Nikah Ceremony/);
    assert.match(ics, /SUMMARY:Walima & Dinner/);

    const msg = buildHandoverMessage('https://noor-nikah.vercel.app/', SAMPLE_WEDDING);
    assert.match(msg, /https:\/\/noor-nikah\.vercel\.app\/i\/aayan-zoya/);
    assert.match(msg, /2026-12-21/);
  });
});

describe('validation', () => {
  it('validates clean wedding payloads and rejects unknown fields', () => {
    const { created_at: _c, updated_at: _u, ...input } = SAMPLE_WEDDING;
    const valid = weddingMutationSchema.safeParse(input);
    assert.equal(valid.success, true);

    const withExtra = weddingMutationSchema.safeParse({ ...input, unexpected_field: 'nope' });
    assert.equal(withExtra.success, false);
  });
});

describe('admin auth tokens', () => {
  it('verifies ADMIN_PASSWORD and signs/verifies HMAC session tokens', () => {
    process.env.ADMIN_PASSWORD = 'test-strong-password';
    process.env.SESSION_SECRET = 'test-session-secret-0123456789abcdef';

    assert.equal(verifyAdminPassword('test-strong-password'), true);
    assert.equal(verifyAdminPassword('wrong-password'), false);

    const now = 1_700_000_000_000;
    const token = createSessionToken(now);
    assert.equal(verifySessionToken(token, now + 1000), true);
    assert.equal(verifySessionToken(`${token}tampered`, now + 1000), false);
    assert.equal(verifySessionToken(token, now + 1000 * 60 * 60 * 13), false);
  });
});
