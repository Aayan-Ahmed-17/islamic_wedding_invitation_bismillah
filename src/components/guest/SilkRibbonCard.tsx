'use client';

import { useRef, useState } from 'react';
import { ChevronDown, ChevronsRight } from 'lucide-react';
import { CoachMark, CornerFiligrees } from './CornerFiligrees';

interface SilkRibbonCardProps {
  visible: boolean;
  dinnerTime: string;
  dinnerDetails: string;
  venueName: string;
  nudged: boolean;
  onUnlocked: () => void;
  onScrollNext: () => void;
}

/** Checkpoint 3: Blush silk ribbon slider unlocking at >= 80% travel. */
export default function SilkRibbonCard({
  visible,
  dinnerTime,
  dinnerDetails,
  venueName,
  nudged,
  onUnlocked,
  onScrollNext,
}: SilkRibbonCardProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const unlockedRef = useRef(false);

  const [ratio, setRatio] = useState(0);
  const [pulled, setPulled] = useState(false);
  const [coachDismissed, setCoachDismissed] = useState(false);

  function completePull(): void {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    draggingRef.current = false;
    setRatio(1);
    setPulled(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(45);
    }
    onUnlocked();
  }

  function handlePointer(clientX: number): void {
    if (unlockedRef.current || !trackRef.current || !handleRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const maxTravel = Math.max(1, rect.width - handleRef.current.clientWidth - 8);
    const nextRatio = Math.max(0, Math.min(1, (clientX - rect.left - 24) / maxTravel));
    setRatio(nextRatio);
    if (nextRatio >= 0.8) {
      completePull();
    }
  }

  function springBack(fromRatio: number): void {
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / 260);
      setRatio(fromRatio * (1 - elapsed));
      if (elapsed < 1 && !draggingRef.current && !unlockedRef.current) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }

  const maxTravelPx =
    trackRef.current && handleRef.current
      ? Math.max(1, trackRef.current.clientWidth - handleRef.current.clientWidth - 8)
      : 220;
  const handleX = ratio * maxTravelPx;
  const insertTranslate = -88 + ratio * 88;

  return (
    <section
      id="panel-ribbon"
      data-panel-idx="3"
      className={`chapter-panel ${visible ? '' : 'locked-screen'}`}
    >
      <div className="luxury-card">
        <CornerFiligrees />
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
          Walima &amp; Royal Feast
        </p>
        <h2 className="font-serif-luxury mt-1 text-3xl font-semibold text-[#352A22]">
          Dinner &amp; Hospitality
        </h2>

        <div className="ribbon-pocket">
          <div
            className={`dinner-insert ${pulled ? 'revealed' : ''}`}
            style={{
              transform: `translateX(${insertTranslate.toFixed(1)}%)`,
              opacity: pulled ? 1 : 0.35 + ratio * 0.65,
            }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#D4AF37]/30 py-1.5 text-left">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6821E]">
                Walima Timing
              </span>
              <span className="font-serif-luxury text-right text-base font-semibold text-[#352A22]">
                {dinnerTime}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#D4AF37]/30 py-1.5 text-left">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6821E]">
                Banquet Menu
              </span>
              <span className="font-serif-luxury text-right text-base font-semibold text-[#352A22]">
                {dinnerDetails}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-1.5 text-left">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6821E]">
                Banquet Hall
              </span>
              <span className="font-serif-luxury text-right text-base font-semibold text-[#352A22]">
                {venueName}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-2.5 flex justify-center">
          <CoachMark
            text="Slide ribbon for dinner"
            gesture="swipe"
            dismissed={coachDismissed || pulled}
            nudged={nudged}
          />
        </div>

        <div
          ref={trackRef}
          className="ribbon-track"
          role="slider"
          aria-label="Slide blush silk ribbon to reveal dinner details"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(ratio * 100)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'Enter') {
              setCoachDismissed(true);
              completePull();
            }
          }}
          onPointerDown={(e) => {
            if (unlockedRef.current) return;
            setCoachDismissed(true);
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            handlePointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current || unlockedRef.current) return;
            handlePointer(e.clientX);
          }}
          onPointerUp={() => {
            if (!draggingRef.current) return;
            draggingRef.current = false;
            if (!unlockedRef.current && ratio < 0.8) {
              springBack(ratio);
            }
          }}
        >
          <div
            className="pointer-events-none absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${handleX + 48}px`,
              background: 'linear-gradient(90deg, rgba(212,175,55,0.32), rgba(244,194,194,0.85))',
            }}
          />
          <div
            ref={handleRef}
            className="absolute left-1 z-[4] flex h-11 w-11 cursor-grab items-center justify-center rounded-full text-[#4A3306] shadow-md active:cursor-grabbing"
            style={{
              transform: `translateX(${handleX.toFixed(1)}px)`,
              background: 'linear-gradient(135deg, #FFF3BE 0%, #D4AF37 55%, #9E7718 100%)',
            }}
          >
            <ChevronsRight className="h-5 w-5" />
          </div>
          <span className="pointer-events-none w-full pl-8 text-center text-xs font-medium uppercase tracking-[0.12em] text-[#6E4444]">
            {pulled ? 'Walima Details Unlocked ✓' : 'Pull Blush Silk Ribbon'}
          </span>
        </div>

        {pulled && (
          <button type="button" onClick={onScrollNext} className="scroll-cue">
            Scroll to Venue &amp; RSVP
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}
