export type EventStatus = 'active' | 'draft' | 'expired';

export interface ScheduleSlot {
  label: string;
  time: string;
}

export interface EventRecord {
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
  schedule_json: string;
  venue_name: string;
  venue_address: string;
  google_maps_url: string;
  closing_message: string;
  closing_dua_arabic: string;
  closing_dua_translation: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface ExpiredEventPublic {
  expired: true;
  slug: string;
  event_title: string;
  bride_name: string;
  groom_name: string;
  display_date: string;
  hijri_date: string;
}

export interface ActiveEventPublic {
  expired: false;
  event: EventRecord;
}

export type PublicEventResult =
  | { found: false }
  | { found: true; payload: ExpiredEventPublic }
  | { found: true; payload: ActiveEventPublic };

export type EventMutationInput = Omit<EventRecord, 'created_at' | 'updated_at'>;
