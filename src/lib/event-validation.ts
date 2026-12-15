import { z } from 'zod';
import { normalizeSlug } from './wedding-utils';

const optionalMapsUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL' },
  );

const scheduleSlotSchema = z
  .object({
    label: z.string().trim().min(1).max(60),
    time: z.string().trim().min(1).max(40),
  })
  .strict();

export const eventMutationSchema = z
  .object({
    original_slug: z.string().trim().max(80).optional(),
    slug: z
      .string()
      .trim()
      .min(2, 'Slug must be at least 2 characters')
      .max(64)
      .transform(normalizeSlug)
      .refine((s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s), {
        message: 'Slug may only contain lowercase letters, numbers, and hyphens',
      }),
    status: z.enum(['active', 'draft', 'expired']),
    event_title: z.string().trim().min(1, 'Event title is required').max(140),
    host_name: z.string().trim().min(1, 'Host name is required').max(220),
    bride_name: z.string().trim().max(120).optional().default(''),
    groom_name: z.string().trim().max(120).optional().default(''),
    seal_monogram: z.string().trim().min(1, 'Seal monogram is required').max(16),
    event_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
    display_date: z.string().trim().min(1, 'Display date is required').max(120),
    hijri_date: z.string().trim().min(1, 'Hijri date is required').max(120),
    speaker_1_name: z.string().trim().min(1, 'Speaker 1 name is required').max(120),
    speaker_1_role: z.string().trim().min(1, 'Speaker 1 role is required').max(80),
    speaker_2_name: z.string().trim().min(1, 'Speaker 2 name is required').max(120),
    speaker_2_role: z.string().trim().min(1, 'Speaker 2 role is required').max(80),
    schedule_json: z
      .string()
      .trim()
      .refine(
        (raw) => {
          try {
            const arr = JSON.parse(raw) as unknown;
            if (!Array.isArray(arr) || arr.length !== 4) return false;
            return arr.every((slot) => scheduleSlotSchema.safeParse(slot).success);
          } catch {
            return false;
          }
        },
        { message: 'Schedule must contain 4 valid timing slots' },
      ),
    venue_name: z.string().trim().min(1, 'Venue name is required').max(180),
    venue_address: z.string().trim().min(1, 'Venue address is required').max(300),
    google_maps_url: optionalMapsUrlSchema,
    closing_message: z.string().trim().min(1, 'Closing message is required').max(500),
    closing_dua_arabic: z.string().trim().min(1, 'Closing Arabic Dua is required').max(500),
    closing_dua_translation: z.string().trim().min(1, 'Dua translation is required').max(500),
    expires_at: z
      .string()
      .trim()
      .min(1, 'Expiration timestamp is required')
      .refine((v) => !Number.isNaN(Date.parse(v)), {
        message: 'Must be a valid ISO date-time string',
      }),
  })
  .strict();

export type ValidatedEventMutation = z.infer<typeof eventMutationSchema>;
