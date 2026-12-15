'use client';

import { useRef, useState } from 'react';
import { ChevronRight, MapPin, Navigation } from 'lucide-react';
import { buildEventMapsUrl } from '@/lib/event-utils';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage7VenueMapProps {
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
  onComplete: () => void;
}

/** Stage 7: 3D tri-fold architectural map card unfolded via two-finger pinch or tap. */
export default function Stage7VenueMap({
  venueName,
  venueAddress,
  googleMapsUrl,
  onComplete,
}: Stage7VenueMapProps) {
  const [unfolded, setUnfolded] = useState(false);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const startDistRef = useRef<number | null>(null);

  const mapsHref = buildEventMapsUrl(googleMapsUrl, venueName, venueAddress);

  function triggerUnfold(): void {
    if (unfolded) return;
    setUnfolded(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }
  }

  function pointerDistance(): number | null {
    const pts = Array.from(pointersRef.current.values());
    if (pts.length < 2) return null;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
      {!unfolded && (
        <div className="mb-3">
          <MehfilCoachMark text="Pinch or tap map" gesture="pinch" />
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        aria-label="Pinch outward or tap to unfold venue map"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) return;
          triggerUnfold();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerUnfold();
          }
        }}
        onPointerDown={(e) => {
          if (unfolded) return;
          pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const d = pointerDistance();
          if (d !== null) startDistRef.current = d;
        }}
        onPointerMove={(e) => {
          if (unfolded || !pointersRef.current.has(e.pointerId)) return;
          pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const d = pointerDistance();
          if (d !== null && startDistRef.current !== null && d - startDistRef.current > 35) {
            triggerUnfold();
          }
        }}
        onPointerUp={(e) => {
          pointersRef.current.delete(e.pointerId);
          if (pointersRef.current.size < 2) startDistRef.current = null;
        }}
        onPointerCancel={(e) => {
          pointersRef.current.delete(e.pointerId);
          startDistRef.current = null;
        }}
        style={{ perspective: '1200px', touchAction: 'none' }}
        className="w-full max-w-[390px] cursor-pointer select-none"
      >
        <div className="relative flex min-h-[260px] w-full overflow-hidden rounded-2xl border-2 border-[#D4AF37]/75 bg-[#FAF6F0] shadow-[0_24px_55px_rgba(15,41,34,0.28)]">
          {/* Left Fold Flap */}
          <div
            className="w-1/4 origin-right border-r border-[#D4AF37]/40 bg-gradient-to-b from-[#0F2922]/90 to-[#14352C]/90 p-2 text-[#F3E5AB] transition-all duration-700"
            style={{
              transform: unfolded ? 'rotateY(0deg)' : 'rotateY(72deg)',
              opacity: unfolded ? 1 : 0.9,
            }}
          >
            <div className="flex h-full flex-col items-center justify-center rounded-lg border border-[#D4AF37]/40 p-1">
              <Navigation className="h-4 w-4 text-[#D4AF37]" />
              <span className="mt-1 text-[9px] uppercase tracking-widest">North</span>
            </div>
          </div>

          {/* Center Stylized Luxury Map Illustration */}
          <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#FFFDF9] p-4">
            {/* Architectural Map Grid Background */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
              viewBox="0 0 200 200"
            >
              <path d="M0 50H200M0 110H200M0 160H200M50 0V200M130 0V200" stroke="#D4AF37" strokeWidth="1" />
              <path d="M10 180 Q 95 95 190 25" stroke="#0F2922" strokeWidth="2.5" fill="none" strokeDasharray="5 4" />
            </svg>

            <div className="relative z-10 flex flex-col items-center">
              <div className="animate-bounce rounded-full border-2 border-[#F3E5AB] bg-[#0F2922] p-2.5 text-[#F3E5AB] shadow-lg">
                <MapPin className="h-5 w-5" />
              </div>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
                Gathering Venue
              </p>
              <h3 className="font-serif-luxury mt-1 text-xl font-bold text-[#0F2922]">
                {venueName}
              </h3>
              {unfolded ? (
                <>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B5B4E]">{venueAddress}</p>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-action-btn mt-3"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Open in Google Maps
                  </a>
                </>
              ) : (
                <p className="mt-2 text-xs text-[#6B5B4E]">Map folded — pinch or tap to unfold</p>
              )}
            </div>
          </div>

          {/* Right Fold Flap */}
          <div
            className="w-1/4 origin-left border-l border-[#D4AF37]/40 bg-gradient-to-b from-[#0F2922]/90 to-[#14352C]/90 p-2 text-[#F3E5AB] transition-all duration-700"
            style={{
              transform: unfolded ? 'rotateY(0deg)' : 'rotateY(-72deg)',
              opacity: unfolded ? 1 : 0.9,
            }}
          >
            <div className="flex h-full flex-col items-center justify-center rounded-lg border border-[#D4AF37]/40 p-1">
              <MapPin className="h-4 w-4 text-[#D4AF37]" />
              <span className="mt-1 text-[9px] uppercase tracking-widest">Pin</span>
            </div>
          </div>
        </div>
      </div>

      {unfolded && (
        <button
          type="button"
          onClick={onComplete}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0F2922] px-5 py-2.5 text-xs font-semibold text-[#F3E5AB] shadow-md transition hover:brightness-110"
        >
          Proceed to Closing Dua
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
