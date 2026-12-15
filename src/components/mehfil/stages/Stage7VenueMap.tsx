'use client';

import { useState } from 'react';
import { ArrowUpRight, Compass, MapPin, Navigation } from 'lucide-react';
import { buildEventMapsUrl } from '@/lib/event-utils';
import MehfilCoachMark from '../MehfilCoachMark';
import { CornerFiligrees } from '../../guest/CornerFiligrees';

interface Stage7VenueMapProps {
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
  onOpenMapCard: () => void;
}

/** Chapter 7: Clean, visually appealing Venue & Directions card with stylized route map & Google Maps CTA. */
export default function Stage7VenueMap({
  venueName,
  venueAddress,
  googleMapsUrl,
  onOpenMapCard,
}: Stage7VenueMapProps) {
  const [revealed, setRevealed] = useState(false);
  const mapsHref = buildEventMapsUrl(googleMapsUrl, venueName, venueAddress);

  function handleReveal(): void {
    if (revealed) return;
    setRevealed(true);
    onOpenMapCard();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }
  }

  return (
    <section
      id="mehfil-stage-6"
      data-stage-idx="6"
      className="mehfil-section flex w-full flex-col items-center justify-center px-5 py-10"
    >
      <div
        role={revealed ? undefined : 'button'}
        tabIndex={revealed ? undefined : 0}
        aria-label={revealed ? undefined : 'Tap to reveal venue map and directions'}
        onClick={revealed ? undefined : handleReveal}
        onKeyDown={
          revealed
            ? undefined
            : (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleReveal();
                }
              }
        }
        className={`luxury-card relative w-full max-w-[400px] overflow-hidden p-0 text-center transition-all duration-500 ${
          revealed ? '' : 'cursor-pointer hover:shadow-xl'
        }`}
      >
        <CornerFiligrees />

        {!revealed ? (
          /* Simple, Elegant Unopened Direction Cover */
          <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#0F2922] via-[#14352B] to-[#0A1E19] px-6 py-10 text-[#FAF6F0]">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#D4AF37]/15 text-[#F3E5AB] shadow-inner">
              <Compass className="h-7 w-7" />
            </div>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#F3E5AB]">
              Venue &amp; Directions
            </p>
            <h2 className="font-serif-luxury mt-1 text-2xl font-bold text-[#FAF6F0]">
              {venueName}
            </h2>
            <span className="relative mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-[#FAF6F0]/10 px-4 py-1.5 text-xs font-medium text-[#F3E5AB]">
              <MapPin className="h-3.5 w-3.5" />
              Tap to View Map &amp; Route
              <MehfilCoachMark
                gesture="tap"
                dismissed={revealed}
                className="!absolute -bottom-5 -right-4"
              />
            </span>
          </div>
        ) : (
          /* Clean, Spacious, High-Contrast Map & Directions View */
          <div className="flex flex-col">
            {/* Stylized Luxury Route Map Illustration */}
            <div className="relative h-44 w-full overflow-hidden border-b border-[#D4AF37]/40 bg-[#F4EFE4]">
              <svg
                aria-hidden="true"
                viewBox="0 0 400 180"
                className="h-full w-full"
                preserveAspectRatio="xMidYMid slice"
              >
                {/* Clean City Blocks & Soft Park Accent */}
                <rect x="0" y="0" width="400" height="180" fill="#F4EFE4" />
                <rect x="24" y="20" width="92" height="54" rx="10" fill="#EAE2D0" />
                <rect x="136" y="16" width="110" height="48" rx="10" fill="#DFEAE2" />
                <rect x="268" y="22" width="108" height="58" rx="10" fill="#EAE2D0" />
                <rect x="24" y="96" width="112" height="62" rx="10" fill="#DFEAE2" />
                <rect x="156" y="88" width="104" height="68" rx="10" fill="#EAE2D0" />
                <rect x="280" y="102" width="96" height="56" rx="10" fill="#EAE2D0" />

                {/* Subtle Ivory/Gold Roads */}
                <path d="M0 82 H400 M126 0 V180 M258 0 V180" stroke="#FAF6F0" strokeWidth="10" />
                <path d="M0 82 H400 M126 0 V180 M258 0 V180" stroke="#D4AF37" strokeOpacity="0.32" strokeWidth="1" />

                {/* Smooth Glowing Route Path to Venue Pin */}
                <path
                  d="M 52 146 C 110 146, 126 112, 126 82 S 196 82, 224 62"
                  fill="none"
                  stroke="#0F2922"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="7 6"
                />
                {/* Route Origin Dot */}
                <circle cx="52" cy="146" r="6" fill="#D4AF37" stroke="#FAF6F0" strokeWidth="2.5" />
              </svg>

              {/* Destination Beacon Pin */}
              <div className="pointer-events-none absolute left-[56%] top-[34%] -translate-x-1/2 -translate-y-1/2">
                <span className="absolute -inset-3 animate-ping rounded-full bg-[#D4AF37]/45" />
                <div className="relative flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F3E5AB] bg-[#0F2922] text-[#F3E5AB] shadow-lg">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <span className="mt-1 whitespace-nowrap rounded-full border border-[#D4AF37]/60 bg-[#FAF6F0]/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0F2922] shadow-sm">
                    {venueName}
                  </span>
                </div>
              </div>
            </div>

            {/* Clear Address & Prominent Directions Button */}
            <div className="px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
                Gathering Location
              </p>
              <h3 className="font-serif-luxury mt-1 text-xl font-bold text-[#0F2922]">
                {venueName}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B5B4E]">
                {venueAddress}
              </p>

              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2922] px-4 py-3 text-xs font-semibold tracking-wide text-[#F3E5AB] shadow-md transition hover:brightness-110"
              >
                <Navigation className="h-4 w-4" />
                Open Google Maps Directions
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
