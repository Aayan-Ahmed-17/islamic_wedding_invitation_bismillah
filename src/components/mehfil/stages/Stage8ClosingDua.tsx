'use client';

import { useRef, useState } from 'react';
import { CalendarPlus, Sparkles } from 'lucide-react';
import MehfilCoachMark from '../MehfilCoachMark';
import { CornerFiligrees } from '../../guest/CornerFiligrees';

interface Stage8ClosingDuaProps {
  slug: string;
  closingMessage: string;
  closingDuaArabic: string;
  closingDuaTranslation: string;
  onAmeenBurst: () => void;
}

/** Stage 8: Pleated golden curtains swept open by swipe-up to reveal closing Dua & Ameen ripple. */
export default function Stage8ClosingDua({
  slug,
  closingMessage,
  closingDuaArabic,
  closingDuaTranslation,
  onAmeenBurst,
}: Stage8ClosingDuaProps) {
  const [curtainOpen, setCurtainOpen] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ameenCount, setAmeenCount] = useState(0);
  const startYRef = useRef(0);
  const draggingRef = useRef(false);

  function snapCurtains(): void {
    setRevealed(true);
    setCurtainOpen(1);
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

  const curtainShift = curtainOpen * 98;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
      {!revealed && (
        <div className="mb-3">
          <MehfilCoachMark
            text="Swipe up for Dua"
            gesture="swipe-up"
            dismissed={curtainOpen > 0.25}
          />
        </div>
      )}

      <div
        role="region"
        aria-label="Swipe up to sweep golden curtains open for closing Dua"
        onPointerDown={(e) => {
          if (revealed) return;
          draggingRef.current = true;
          startYRef.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current || revealed) return;
          const up = Math.max(0, startYRef.current - e.clientY);
          const ratio = Math.min(1, up / 130);
          setCurtainOpen(ratio);
          if (ratio >= 0.72) {
            draggingRef.current = false;
            snapCurtains();
          }
        }}
        onPointerUp={() => {
          if (!draggingRef.current || revealed) return;
          draggingRef.current = false;
          if (curtainOpen >= 0.45) snapCurtains();
          else setCurtainOpen(0);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
          if (!revealed) setCurtainOpen(0);
        }}
        style={{ touchAction: revealed ? 'auto' : 'none' }}
        className="luxury-card relative min-h-[340px] w-full max-w-[390px] select-none overflow-hidden px-6 py-7"
      >
        <CornerFiligrees />

        <div className="relative z-[1] flex flex-col items-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#0F2922]">
            Sincere Closing Prayer
          </p>
          <p className="font-serif-luxury mt-2 text-sm italic leading-relaxed text-[#352A22]">
            {closingMessage}
          </p>

          <div className="mt-4 w-full rounded-2xl border border-[#D4AF37]/40 bg-[#0F2922]/5 px-4 py-4">
            <p className="font-amiri text-xl leading-loose text-[#A6821E]" dir="rtl">
              {closingDuaArabic}
            </p>
            <p className="font-serif-luxury mt-1.5 text-xs italic leading-relaxed text-[#6B5B4E]">
              {closingDuaTranslation}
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
              href={`/api/events/${encodeURIComponent(slug)}/ics`}
              download={`${slug}-mehfil.ics`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2922]/35 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2922]"
            >
              <CalendarPlus className="h-4 w-4 text-[#A6821E]" />
              Save to Calendar (.ics)
            </a>
          </div>

          {ameenCount > 0 && (
            <p className="mt-3 animate-pulse rounded-full border border-[#D4AF37]/45 bg-[#FAF6F0] px-3.5 py-1 text-[11px] font-medium text-[#0F2922]">
              Ameen — May Allah accept &amp; bless you with Noor
            </p>
          )}
        </div>

        {/* Pleated Golden Ornamental Curtains */}
        {!revealed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5] flex"
          >
            <div
              className="h-full w-1/2 border-r border-[#F3E5AB] transition-transform duration-200"
              style={{
                transform: `translateX(-${curtainShift}%)`,
                background:
                  'repeating-linear-gradient(90deg, #0F2922 0px, #194237 16px, #A6821E 20px, #0F2922 32px)',
              }}
            />
            <div
              className="h-full w-1/2 border-l border-[#F3E5AB] transition-transform duration-200"
              style={{
                transform: `translateX(${curtainShift}%)`,
                background:
                  'repeating-linear-gradient(90deg, #0F2922 0px, #A6821E 12px, #194237 18px, #0F2922 32px)',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
