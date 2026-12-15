'use client';

import { useState } from 'react';
import { CalendarPlus, Download, MoonStar, Sparkles } from 'lucide-react';
import type { EventRecord } from '@/lib/event-types';
import { downloadMehfilKeepsakePng } from '@/lib/keepsake-canvas';
import MehfilCoachMark from '../MehfilCoachMark';
import { CornerFiligrees } from '../../guest/CornerFiligrees';

interface Stage8ClosingDuaProps {
  event: EventRecord;
  coupleNames?: string;
  onAmeenBurst: () => void;
  onCurtainOpen: () => void;
  onDownloaded?: () => void;
}

/** Chapter 8: Pleated golden curtains parted by tapping the central Crescent Clasp. */
export default function Stage8ClosingDua({
  event,
  coupleNames,
  onAmeenBurst,
  onCurtainOpen,
  onDownloaded,
}: Stage8ClosingDuaProps) {
  const [revealed, setRevealed] = useState(false);
  const [ameenCount, setAmeenCount] = useState(0);

  function handlePartCurtains(): void {
    if (revealed) return;
    setRevealed(true);
    onCurtainOpen();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(35);
    }
  }

  function handleAmeen(): void {
    setAmeenCount((c) => c + 1);
    onAmeenBurst();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([20, 30, 20]);
    }
  }

  return (
    <section
      id="mehfil-stage-7"
      data-stage-idx="7"
      className="mehfil-section flex w-full flex-col items-center justify-center px-5 pb-16 pt-10 text-center"
    >
      <div className="luxury-card relative min-h-[320px] w-full max-w-[400px] overflow-hidden px-6 py-7">
        <CornerFiligrees />

        <div className="relative z-[1] flex flex-col items-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#0F2922]">
            {coupleNames ? 'Sincere Duas for' : 'Sincere Closing Prayer'}
          </p>
          {coupleNames ? (
            <p className="font-serif-luxury gold-gradient-text mt-1 text-2xl font-bold">
              {coupleNames}
            </p>
          ) : null}
          <p className="font-serif-luxury mt-2 text-sm italic leading-relaxed text-[#352A22]">
            {event.closing_message}
          </p>

          <div className="mt-4 w-full rounded-2xl border border-[#D4AF37]/40 bg-[#0F2922]/5 px-4 py-4">
            <p className="font-amiri text-xl leading-loose text-[#A6821E]" dir="rtl">
              {event.closing_dua_arabic}
            </p>
            <p className="font-serif-luxury mt-1.5 text-xs italic leading-relaxed text-[#6B5B4E]">
              {event.closing_dua_translation}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleAmeen}
              className="relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B88E22] px-5 py-2.5 text-xs font-bold text-[#0F2922] shadow-md transition active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              Ameen (آمِين)
              {ameenCount > 0 && (
                <span className="rounded-full bg-[#0F2922] px-2 py-0.5 text-[10px] text-[#F3E5AB]">
                  +{ameenCount}
                </span>
              )}
            </button>

            <a
              href={`/api/events/${encodeURIComponent(event.slug)}/ics`}
              download={`${event.slug}-mehfil.ics`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2922]/35 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2922]"
            >
              <CalendarPlus className="h-4 w-4 text-[#A6821E]" />
              Save to Calendar (.ics)
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              downloadMehfilKeepsakePng(event);
              onDownloaded?.();
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2922] px-4 py-3 text-xs font-semibold tracking-wide text-[#F3E5AB] shadow-md transition hover:brightness-110 active:scale-[0.99]"
          >
            <Download className="h-4 w-4" />
            Download Invitation Card (PNG)
          </button>

          {ameenCount > 0 && (
            <p className="mt-3 rounded-full border border-[#D4AF37]/45 bg-[#FAF6F0] px-3.5 py-1 text-[11px] font-medium text-[#0F2922]">
              Ameen — May Allah accept &amp; bless you with Noor
            </p>
          )}
        </div>

        {/* Pleated Ornamental Curtains + Central Crescent Clasp */}
        <div
          aria-hidden={revealed}
          className={`absolute inset-0 z-[5] flex transition-opacity duration-1000 ${
            revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <div
            className="h-full w-1/2 border-r border-[#F3E5AB] transition-transform duration-1000 ease-in-out"
            style={{
              transform: revealed ? 'translateX(-100%)' : 'translateX(0%)',
              background:
                'repeating-linear-gradient(90deg, #0F2922 0px, #194237 16px, #A6821E 20px, #0F2922 32px)',
            }}
          />
          <div
            className="h-full w-1/2 border-l border-[#F3E5AB] transition-transform duration-1000 ease-in-out"
            style={{
              transform: revealed ? 'translateX(100%)' : 'translateX(0%)',
              background:
                'repeating-linear-gradient(90deg, #0F2922 0px, #A6821E 12px, #194237 18px, #0F2922 32px)',
            }}
          />

          {!revealed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={handlePartCurtains}
                aria-label="Tap crescent clasp to part curtains and reveal closing Dua"
                className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFF3BE] bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#9E7718] text-[#0F2922] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition active:scale-95"
              >
                <MoonStar className="h-6 w-6" />
                <MehfilCoachMark
                  gesture="tap"
                  dismissed={revealed}
                  className="!absolute -bottom-4 -right-4"
                />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
