import { z } from 'zod';
import { normalizeSlug } from './wedding-utils';

export const loginSchema = z
  .object({
    password: z.string().min(1, 'Password is required').max(256),
  })
  .strict();

const optionalUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL or root-relative path' },
  );

export const weddingMutationSchema = z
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
    bride_name: z.string().trim().min(1, 'Bride name is required').max(120),
    groom_name: z.string().trim().min(1, 'Groom name is required').max(120),
    initials: z.string().trim().min(1, 'Initials are required').max(16),
    hosts_text: z.string().trim().min(1, 'Hosts line is required').max(240),
    event_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
    display_date: z.string().trim().min(1, 'Display date is required').max(120),
    hijri_date: z.string().trim().min(1, 'Hijri date is required').max(120),
    nikah_time: z.string().trim().min(1, 'Nikah time is required').max(120),
    dinner_time: z.string().trim().min(1, 'Dinner time is required').max(120),
    dinner_details: z.string().trim().min(1, 'Dinner details are required').max(300),
    venue_name: z.string().trim().min(1, 'Venue name is required').max(180),
    venue_address: z.string().trim().min(1, 'Venue address is required').max(300),
    google_maps_url: optionalUrlSchema,
    dress_code: z.string().trim().min(1, 'Dress code is required').max(240),
    rsvp_whatsapp: z.string().trim().min(3, 'RSVP contact is required').max(240),
    cover_image_url: optionalUrlSchema,
    expires_at: z
      .string()
      .trim()
      .min(1, 'Expiration timestamp is required')
      .refine((v) => !Number.isNaN(Date.parse(v)), {
        message: 'Must be a valid ISO date-time string',
      }),
  })
  .strict();

export type ValidatedWeddingMutation = z.infer<typeof weddingMutationSchema>;
