export type WeddingStatus = 'active' | 'draft' | 'expired';

export interface WeddingRecord {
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
  created_at: string;
  updated_at: string;
}

export interface ExpiredWeddingPublic {
  expired: true;
  slug: string;
  bride_name: string;
  groom_name: string;
  display_date: string;
  hijri_date: string;
}

export interface ActiveWeddingPublic {
  expired: false;
  wedding: WeddingRecord;
}

export type PublicWeddingResult =
  | { found: false }
  | { found: true; payload: ExpiredWeddingPublic }
  | { found: true; payload: ActiveWeddingPublic };

export type WeddingMutationInput = Omit<WeddingRecord, 'created_at' | 'updated_at'>;
