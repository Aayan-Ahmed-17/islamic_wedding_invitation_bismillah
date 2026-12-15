'use client';

import { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage3ArchProps {
  eventTitle: string;
  hostName: string;
  onComplete: () => void;
}

/** Stage 3: Ornate 3D Islamic pointed arch whose geometric lattice doors swing open on swipe-up. */
export default function Stage3Arch({
  eventTitle,
  hostName,
  onComplete,
}: Stage3ArchProps) {
  const [openProgress, setOpenProgress] = useState(0);
  const [opened, setOpened] = useState(false);
  const startYRef = useRef(0);
  const draggingRef = useRef(false);

  function snapOpen(): void {
    setOpened(true);
    setOpenProgress(1);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }
  }

  const doorAngle = openProgress * 102;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5">
      {!opened && (
        <div className="mb-3">
          <MehfilCoachMark
            text="Swipe up to open arch"
            gesture="swipe-up"
            dismissed={openProgress > 0.25}
          />
        </div>
      )}

      <div
        role="slider"
        tabIndex={0}
        aria-label="Swipe up to swing open Islamic arch doors"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(openProgress * 100)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'Enter') {
            e.preventDefault();
            snapOpen();
          }
        }}
        onPointerDown={(e) => {
          if (opened) return;
          draggingRef.current = true;
          startYRef.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current || opened) return;
          const deltaUp = Math.max(0, startYRef.current - e.clientY);
          const ratio = Math.min(1, deltaUp / 140);
          setOpenProgress(ratio);
          if (ratio >= 0.72) {
            draggingRef.current = false;
            snapOpen();
          }
        }}
        onPointerUp={() => {
          if (!draggingRef.current || opened) return;
          draggingRef.current = false;
          if (openProgress >= 0.45) snapOpen();
          else setOpenProgress(0);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
          if (!opened) setOpenProgress(0);
        }}
        style={{ touchAction: 'none', perspective: '1200px' }}
        className="relative h-[340px] w-full max-w-[360px] select-none overflow-hidden rounded-t-[180px] rounded-b-3xl border-2 border-[#D4AF37]/75 bg-gradient-to-b from-[#FAF6F0] via-[#FFFDF9] to-[#F3E5AB]/30 shadow-[0_24px_55px_rgba(15,41,34,0.28)]"
      >
        {/* Glowing Arch Hall Interior */}
        <div className="flex h-full flex-col items-center justify-center px-7 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#A6821E]">
            In Reverence &amp; Love
          </p>
          <h1 className="font-serif-luxury gold-gradient-text mt-2 text-3xl font-bold leading-tight">
            {eventTitle}
          </h1>
          <div className="mx-auto my-3 h-px w-32 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
          <p className="font-serif-luxury text-sm italic text-[#0F2922]">
            {hostName}
          </p>

          {opened && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onComplete();
              }}
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#0F2922] px-5 py-2 text-xs font-semibold text-[#F3E5AB] shadow-md transition hover:brightness-110"
            >
              Uncover Date
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Left & Right 3D Geometric Lattice Arch Doors */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex"
          style={{ perspective: '1200px' }}
        >
          <div
            className="h-full w-1/2 origin-left border-r border-[#D4AF37]/80 bg-gradient-to-r from-[#0F2922] to-[#173D32] transition-transform duration-300"
            style={{
              transform: `rotateY(${doorAngle.toFixed(1)}deg)`,
              opacity: opened ? 0.15 : 1,
            }}
          >
            <div className="m-3 h-[calc(100%-24px)] rounded-tl-[160px] rounded-bl-2xl border border-[#D4AF37]/55" />
          </div>
          <div
            className="h-full w-1/2 origin-right border-l border-[#D4AF37]/80 bg-gradient-to-l from-[#0F2922] to-[#173D32] transition-transform duration-300"
            style={{
              transform: `rotateY(${(-doorAngle).toFixed(1)}deg)`,
              opacity: opened ? 0.15 : 1,
            }}
          >
            <div className="m-3 h-[calc(100%-24px)] rounded-tr-[160px] rounded-br-2xl border border-[#D4AF37]/55" />
          </div>
        </div>
      </div>
    </div>
  );
}
