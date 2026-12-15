'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Clock, GripHorizontal } from 'lucide-react';
import type { ScheduleSlot } from '@/lib/event-types';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage6TimelineProps {
  slots: ScheduleSlot[];
  onUnfold: () => void;
}

/** Chapter 6: Folded golden scroll unfolded by dragging down or tapping the tassel handle. */
export default function Stage6Timeline({ slots, onUnfold }: Stage6TimelineProps) {
  const [pullRatio, setPullRatio] = useState(0);
  const [unfolded, setUnfolded] = useState(false);
  const startYRef = useRef(0);
  const movedRef = useRef(false);
  const draggingRef = useRef(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (unfolded && listRef.current) {
      gsap.fromTo(
        listRef.current.children,
        { opacity: 0, y: -12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.15,
          ease: 'power2.out',
        },
      );
    }
  }, [unfolded]);

  function finishUnfold(): void {
    if (unfolded) return;
    setUnfolded(true);
    setPullRatio(1);
    onUnfold();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(35);
    }
  }

  const maxPullPx = 96;
  const tasselOffset = unfolded ? 0 : pullRatio * 48;

  return (
    <section
      id="mehfil-stage-5"
      data-stage-idx="5"
      className="mehfil-section flex w-full flex-col items-center justify-center px-5 py-10"
    >
      {!unfolded && (
        <div className="mb-3">
          <MehfilCoachMark
            text="Pull or tap tassel for timings"
            gesture="drag-down"
            dismissed={pullRatio > 0.25}
          />
        </div>
      )}

      <div className="w-full max-w-[400px]">
        <div className="rounded-t-2xl border-2 border-[#D4AF37] bg-gradient-to-r from-[#0F2922] via-[#173E33] to-[#0F2922] px-5 py-3.5 text-center shadow-lg">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F3E5AB]">
            Blessed Evening Sequence
          </p>
          <h2 className="font-serif-luxury text-xl font-semibold text-[#FAF6F0]">
            Program &amp; Timings
          </h2>
        </div>

        <div
          className="overflow-hidden rounded-b-2xl border-x-2 border-b-2 border-[#D4AF37]/65 bg-[#FAF6F0]/95 shadow-xl transition-all duration-700"
          style={{
            maxHeight: unfolded ? '340px' : `${Math.round(pullRatio * 220)}px`,
            opacity: unfolded ? 1 : 0.25 + pullRatio * 0.75,
          }}
        >
          <div ref={listRef} className="divide-y divide-[#D4AF37]/25 px-4 py-3">
            {slots.map((slot, idx) => (
              <div
                key={`${slot.label}-${idx}`}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2922] text-[11px] font-bold text-[#F3E5AB]">
                    {idx + 1}
                  </span>
                  <span className="font-serif-luxury text-base font-semibold text-[#352A22]">
                    {slot.label}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 bg-[#F3E5AB]/35 px-3 py-0.5 text-xs font-semibold text-[#0F2922]">
                  <Clock className="h-3 w-3 text-[#A6821E]" />
                  {slot.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {!unfolded && (
          <div className="flex flex-col items-center">
            <div
              className="w-0.5 bg-gradient-to-b from-[#D4AF37] to-[#A6821E] transition-all"
              style={{ height: `${20 + tasselOffset}px` }}
            />
            <button
              type="button"
              aria-label="Drag down or tap golden tassel to unfold schedule"
              onPointerDown={(e) => {
                draggingRef.current = true;
                movedRef.current = false;
                startYRef.current = e.clientY;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                const dy = Math.max(0, e.clientY - startYRef.current);
                if (dy > 8) movedRef.current = true;
                const r = Math.min(1, dy / maxPullPx);
                setPullRatio(r);
                if (r >= 0.72) {
                  draggingRef.current = false;
                  finishUnfold();
                }
              }}
              onPointerUp={() => {
                if (!draggingRef.current) return;
                draggingRef.current = false;
                if (!movedRef.current || pullRatio >= 0.6) finishUnfold();
                else setPullRatio(0);
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
                setPullRatio(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'Enter') {
                  e.preventDefault();
                  finishUnfold();
                }
              }}
              style={{ touchAction: 'none' }}
              className="flex h-12 w-12 cursor-grab items-center justify-center rounded-full border-2 border-[#FFF3BE] bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#9E7718] text-[#352A22] shadow-lg active:cursor-grabbing"
            >
              <GripHorizontal className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
