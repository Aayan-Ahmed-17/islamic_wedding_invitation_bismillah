'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage1SealProps {
  sealMonogram: string;
  eventTitle: string;
  coupleNames?: string;
  onComplete: () => void;
}

/** Chapter 1: Sealed 3D luxury envelope + raised wax seal broken by tap. */
export default function Stage1Seal({
  sealMonogram,
  eventTitle,
  coupleNames,
  onComplete,
}: Stage1SealProps) {
  const [broken, setBroken] = useState(false);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const cardLiftRef = useRef<HTMLDivElement | null>(null);

  function handleBreak(): void {
    if (broken) return;
    setBroken(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(40);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onComplete();
      },
    });
    if (flapRef.current) {
      tl.to(flapRef.current, {
        rotateX: 115,
        opacity: 0,
        duration: 0.85,
        ease: 'power2.inOut',
      });
    }
    if (cardLiftRef.current) {
      tl.to(
        cardLiftRef.current,
        {
          y: -12,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
        },
        '-=0.35',
      );
    }
  }

  return (
    <section
      id="mehfil-stage-0"
      data-stage-idx="0"
      className="mehfil-section relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 pb-12 pt-20"
    >
      <div className="relative z-10 mb-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A6821E]">
          {coupleNames ? 'Celebrating the Wedding of' : 'You Are Invited'}
        </p>
        {coupleNames ? (
          <div className="mt-2 inline-block rounded-2xl border border-[#D4AF37]/65 bg-[#0F2922] px-6 py-2.5 shadow-[0_10px_28px_rgba(15,41,34,0.22)]">
            <p className="font-serif-luxury text-2xl font-bold tracking-wide text-[#F3E5AB] sm:text-3xl">
              {coupleNames}
            </p>
          </div>
        ) : null}
        <p className="font-serif-luxury mt-2 text-base italic text-[#352A22]">
          An Evening of Noor, Naat &amp; Sacred Remembrance
        </p>
      </div>

      {/* 3D Luxury Envelope */}
      <div className="relative w-full max-w-[340px]" style={{ perspective: '1200px' }}>
        <div className="relative h-[232px] w-full rounded-2xl border-2 border-[#D4AF37]/70 bg-gradient-to-br from-[#0F2922] via-[#13352B] to-[#0A1D18] p-5 shadow-[0_24px_60px_rgba(15,41,34,0.4)]">
          <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#D4AF37]/45" />

          {/* Rising Inner Ivory Card */}
          <div
            ref={cardLiftRef}
            className="pointer-events-none absolute inset-x-5 top-5 z-[1] rounded-xl border border-[#D4AF37]/60 bg-[#FAF6F0] px-4 py-4 text-center opacity-0 shadow-lg"
          >
            <p className="font-amiri text-base font-bold text-[#A6821E]" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <p className="font-serif-luxury mt-1 text-sm font-semibold text-[#0F2922]">
              {eventTitle}
            </p>
            {coupleNames ? (
              <p className="font-serif-luxury mt-0.5 text-xs font-medium text-[#A6821E]">
                {coupleNames}
              </p>
            ) : null}
          </div>

          {/* 3D Top Envelope Flap (clipped inside envelope bounds when closed, fades out on open) */}
          <div
            ref={flapRef}
            className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-[116px] origin-top rounded-t-2xl border-b border-[#D4AF37]/65 bg-gradient-to-b from-[#173E33] to-[#0F2922] shadow-md"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
          />

          <div className="absolute inset-x-0 bottom-4 z-[1] text-center">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#F3E5AB]/80">
              Sacred Gathering Invitation
            </p>
          </div>

          <div className="absolute inset-0 z-[3] flex items-center justify-center">
            <button
              type="button"
              onClick={handleBreak}
              aria-label="Tap golden wax seal to open envelope"
              className={`wax-seal-btn ${broken ? 'broken' : ''}`}
            >
              <span className="font-amiri z-[2] text-2xl font-bold text-[#4D3506]">
                {sealMonogram}
              </span>
              <MehfilCoachMark
                gesture="tap"
                dismissed={broken}
                className="!absolute -bottom-3 -right-3 z-[4]"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
