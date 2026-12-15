'use client';

import { useState } from 'react';
import { MapPin, Shirt, CalendarPlus, MessageCircle, Download } from 'lucide-react';
import type { WeddingRecord } from '@/lib/types';
import { downloadWeddingKeepsakePng } from '@/lib/keepsake-canvas';
import { buildMapsUrl, buildWhatsAppRsvpUrl } from '@/lib/wedding-utils';
import { CoachMark } from './CornerFiligrees';

interface KeepsakeFlipCardsProps {
  visible: boolean;
  wedding: WeddingRecord;
  onToast: (msg: string) => void;
}

/** Checkpoint 4: Tap-to-flip 3D keepsake cards for Venue, Dress Code, and RSVP / Calendar. */
export default function KeepsakeFlipCards({
  visible,
  wedding,
  onToast,
}: KeepsakeFlipCardsProps) {
  const [flipped, setFlipped] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [coachDismissed, setCoachDismissed] = useState(false);

  function toggleCard(idx: 0 | 1 | 2): void {
    setCoachDismissed(true);
    setFlipped((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[idx] = !next[idx];
      return next;
    });
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(20);
    }
  }

  const mapsHref = buildMapsUrl(
    wedding.google_maps_url,
    wedding.venue_name,
    wedding.venue_address,
  );
  const rsvpHref = buildWhatsAppRsvpUrl(
    wedding.rsvp_whatsapp,
    wedding.bride_name,
    wedding.groom_name,
  );
  const icsHref = `/api/weddings/${encodeURIComponent(wedding.slug)}/ics`;

  return (
    <section
      id="panel-details"
      data-panel-idx="4"
      className={`chapter-panel ${visible ? '' : 'locked-screen'}`}
    >
      <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
        <CoachMark
          text="Tap cards to flip"
          gesture="tap"
          dismissed={coachDismissed}
        />

        <div className="flex w-full flex-col gap-3">
          {/* Card 1: Venue & Google Maps */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Flip Venue and Directions Card"
            className={`flip-card ${flipped[0] ? 'flipped' : ''}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a')) return;
              toggleCard(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleCard(0);
              }
            }}
          >
            <div className="flip-card-inner">
              <div className="flip-face flip-front">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
                  Venue &amp; Directions
                </p>
                <p className="font-serif-luxury mt-1 text-xl font-semibold text-[#352A22]">
                  {wedding.venue_name}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#6B5B4E]">
                  <MapPin className="h-3.5 w-3.5 text-[#A6821E]" />
                  Tap to reveal address &amp; pin
                </span>
              </div>
              <div className="flip-face flip-back">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
                  Banquet Address
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#352A22]">
                  {wedding.venue_address}
                </p>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-action-btn"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Open Google Maps
                </a>
              </div>
            </div>
          </div>

          {/* Card 2: Dress Code Palette */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Flip Dress Code Card"
            className={`flip-card ${flipped[1] ? 'flipped' : ''}`}
            onClick={() => toggleCard(1)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleCard(1);
              }
            }}
          >
            <div className="flip-card-inner">
              <div className="flip-face flip-front">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
                  Dress Code &amp; Palette
                </p>
                <p className="font-serif-luxury mt-1 text-xl font-semibold text-[#352A22]">
                  Modest Formal Elegance
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#6B5B4E]">
                  <Shirt className="h-3.5 w-3.5 text-[#A6821E]" />
                  Tap to view colors &amp; attire
                </span>
              </div>
              <div className="flip-face flip-back">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
                  Recommended Attire
                </p>
                <p className="font-serif-luxury mt-1 text-base text-[#352A22]">
                  {wedding.dress_code}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="h-5 w-5 rounded-full border border-[#D4AF37]/60 bg-[#FAF6F0]" title="Cotton Ivory" />
                  <span className="h-5 w-5 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]" title="Champagne Gold" />
                  <span className="h-5 w-5 rounded-full border border-[#D4AF37]/60 bg-[#F4C2C2]" title="Blush Pink" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: WhatsApp RSVP & Add to Calendar (.ics) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Flip RSVP and Calendar Card"
            className={`flip-card ${flipped[2] ? 'flipped' : ''}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a')) return;
              toggleCard(2);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleCard(2);
              }
            }}
          >
            <div className="flip-card-inner">
              <div className="flip-face flip-front">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
                  RSVP &amp; Save Date
                </p>
                <p className="font-serif-luxury mt-1 text-xl font-semibold text-[#352A22]">
                  Confirm Your Prayers &amp; Attendance
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#6B5B4E]">
                  <CalendarPlus className="h-3.5 w-3.5 text-[#A6821E]" />
                  Tap for WhatsApp RSVP &amp; Calendar (.ics)
                </span>
              </div>
              <div className="flip-face flip-back">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
                  Kindly Confirm
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={rsvpHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-action-btn"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp RSVP
                  </a>
                  <a href={icsHref} download={`${wedding.slug}-wedding.ics`} className="gold-action-btn outline">
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Add to Calendar (.ics)
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            downloadWeddingKeepsakePng(wedding);
            onToast('Keepsake invitation PNG downloaded!');
          }}
          className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#D4AF37]/70 bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#C29724] px-4 py-3 text-xs font-semibold tracking-wider text-[#352A22] shadow-md transition active:scale-[0.99]"
        >
          <Download className="h-4 w-4" />
          Download Keepsake Card (PNG)
        </button>
      </div>
    </section>
  );
}
