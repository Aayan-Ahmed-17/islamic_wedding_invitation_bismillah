'use client';

import { useState } from 'react';
import { LockOpen } from 'lucide-react';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage3ArchProps {
  eventTitle: string;
  hostName: string;
  coupleNames?: string;
  onOpen: () => void;
}

/** Chapter 3: Ornate 3D Islamic pointed arch opened smoothly by tapping the golden door latch. */
export default function Stage3Arch({
  eventTitle,
  hostName,
  coupleNames,
  onOpen,
}: Stage3ArchProps) {
  const [opened, setOpened] = useState(false);

  function handleOpenArch(): void {
    if (opened) return;
    setOpened(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }
    onOpen();
  }

  return (
    <section
      id="mehfil-stage-2"
      data-stage-idx="2"
      className="mehfil-section flex w-full flex-col items-center justify-center px-5 py-10"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label="Tap golden latch to swing open the Islamic arch doors"
        onClick={handleOpenArch}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenArch();
          }
        }}
        style={{ perspective: '1200px' }}
        className="relative h-[335px] w-full max-w-[390px] cursor-pointer select-none overflow-hidden rounded-t-[195px] rounded-b-3xl border-2 border-[#D4AF37]/75 bg-gradient-to-b from-[#FAF6F0] via-[#FFFDF9] to-[#F3E5AB]/30 shadow-[0_22px_50px_rgba(15,41,34,0.22)]"
      >
        {/* Glowing Arch Hall Interior */}
        <div className="flex h-full flex-col items-center justify-center px-6 pt-8 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#A6821E]">
            In Reverence &amp; Love
          </p>
          <h1 className="font-serif-luxury gold-gradient-text mt-1.5 text-2xl font-bold leading-tight sm:text-3xl">
            {eventTitle}
          </h1>
          {coupleNames ? (
            <div className="mt-3 w-full max-w-[290px] rounded-2xl border border-[#D4AF37]/75 bg-gradient-to-r from-[#0F2922] via-[#163B30] to-[#0F2922] px-4 py-2.5 shadow-md">
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#F3E5AB]/85">
                Celebrating the Blessed Union of
              </p>
              <p className="font-serif-luxury mt-0.5 text-xl font-bold tracking-wide text-[#F3E5AB] sm:text-2xl">
                {coupleNames}
              </p>
            </div>
          ) : null}
          <div className="mx-auto my-2.5 h-px w-32 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
          <p className="font-serif-luxury text-sm italic text-[#0F2922]">{hostName}</p>
        </div>

        {/* Left & Right 3D Geometric Lattice Arch Doors */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex"
          style={{ perspective: '1200px' }}
        >
          <div
            className="h-full w-1/2 origin-left border-r border-[#D4AF37]/80 bg-gradient-to-r from-[#0F2922] to-[#173D32] transition-all duration-1000 ease-in-out"
            style={{
              transform: opened ? 'rotateY(104deg)' : 'rotateY(0deg)',
              opacity: opened ? 0.14 : 1,
            }}
          >
            <div className="m-3 h-[calc(100%-24px)] rounded-tl-[160px] rounded-bl-2xl border border-[#D4AF37]/55" />
          </div>
          <div
            className="h-full w-1/2 origin-right border-l border-[#D4AF37]/80 bg-gradient-to-l from-[#0F2922] to-[#173D32] transition-all duration-1000 ease-in-out"
            style={{
              transform: opened ? 'rotateY(-104deg)' : 'rotateY(0deg)',
              opacity: opened ? 0.14 : 1,
            }}
          >
            <div className="m-3 h-[calc(100%-24px)] rounded-tr-[160px] rounded-br-2xl border border-[#D4AF37]/55" />
          </div>
        </div>

        {/* Central Golden Mosque-Door Ring Latch */}
        {!opened && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFF3BE] bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#9E7718] text-[#0F2922] shadow-[0_8px_28px_rgba(0,0,0,0.45)] animate-pulse">
              <LockOpen className="h-6 w-6" />
              <MehfilCoachMark
                gesture="tap"
                dismissed={opened}
                className="!absolute -bottom-4 -right-4"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
