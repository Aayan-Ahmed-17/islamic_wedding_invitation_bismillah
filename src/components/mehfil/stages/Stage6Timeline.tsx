'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronRight, Clock, GripHorizontal } from 'lucide-react';
import type { ScheduleSlot } from '@/lib/event-types';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage6TimelineProps {
  slots: ScheduleSlot[];
  onComplete: () => void;
}

/** Stage 6: Folded golden scroll unfolded by dragging down the hanging tassel handle. */
export default function Stage6Timeline({ slots, onComplete }: Stage6TimelineProps) {
  const [pullRatio, setPullRatio] = useState(0);
  const [unfolded, setUnfolded] = useState(false);
  const startYRef = useRef(0);
  const draggingRef = useRef(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (unfolded && listRef.current) {
      gsap.fromTo(
        listRef.current.children,
        { opacity: 0, y: -12, rotateX: -35 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.45,
          stagger: 0.1,
          ease: 'power2.out',
        },
      );
    }
  }, [unfolded]);

  function finishUnfold(): void {
    setUnfolded(true);
    setPullRatio(1);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(35);
    }
  }

  const maxPullPx = 110;
  const tasselOffset = unfolded ? 0 : pullRatio * 56;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5">
      {!unfolded && (
        <div className="mb-3">
          <MehfilCoachMark
            text="Pull down for timings"
            gesture="drag-down"
            dismissed={pullRatio > 0.25}
          />
        </div>
      )}

      <div className="w-full max-w-[380px]">
        {/* Golden Scroll Header */}
        <div className="rounded-t-2xl border-2 border-[#D4AF37] bg-gradient-to-r from-[#0F2922] via-[#173E33] to-[#0F2922] px-5 py-3.5 text-center shadow-lg">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F3E5AB]">
            Blessed Evening Sequence
          </p>
          <h2 className="font-serif-luxury text-xl font-semibold text-[#FAF6F0]">
            Program &amp; Timings
          </h2>
        </div>

        {/* Unfolding Pleated Parchment Body */}
        <div
          className="overflow-hidden rounded-b-2xl border-x-2 border-b-2 border-[#D4AF37]/65 bg-[#FAF6F0]/95 shadow-xl transition-all duration-300"
          style={{
            maxHeight: unfolded ? '340px' : `${Math.round(pullRatio * 240)}px`,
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

        {/* Hanging Golden Tassel Handle */}
        {!unfolded ? (
          <div className="flex flex-col items-center">
            <div
              className="w-0.5 bg-gradient-to-b from-[#D4AF37] to-[#A6821E] transition-all"
              style={{ height: `${22 + tasselOffset}px` }}
            />
            <button
              type="button"
              aria-label="Drag down golden tassel to unfold schedule"
              onPointerDown={(e) => {
                draggingRef.current = true;
                startYRef.current = e.clientY;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                const dy = Math.max(0, e.clientY - startYRef.current);
                const r = Math.min(1, dy / maxPullPx);
                setPullRatio(r);
                if (r >= 0.75) {
                  draggingRef.current = false;
                  finishUnfold();
                }
              }}
              onPointerUp={() => {
                if (!draggingRef.current) return;
                draggingRef.current = false;
                if (pullRatio >= 0.65) finishUnfold();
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
        ) : (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2922] px-5 py-2.5 text-xs font-semibold text-[#F3E5AB] shadow-md transition hover:brightness-110"
            >
              Unfold Venue Map
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
