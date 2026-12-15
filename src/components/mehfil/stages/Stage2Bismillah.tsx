'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage2BismillahProps {
  onIlluminate: () => void;
}

const HOLD_DURATION_MS = 1350;

/** Chapter 2: Dim emerald sanctuary illuminated by pressing and holding the Noor orb. */
export default function Stage2Bismillah({ onIlluminate }: Stage2BismillahProps) {
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const holdingRef = useRef(false);
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);
  const progressRef = useRef(0);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  function stepAnimation(ts: number): void {
    const dt = lastTsRef.current ? ts - lastTsRef.current : 16;
    lastTsRef.current = ts;

    if (holdingRef.current) {
      progressRef.current = Math.min(1, progressRef.current + dt / HOLD_DURATION_MS);
    } else {
      progressRef.current = Math.max(0, progressRef.current - dt / 450);
    }
    setProgress(progressRef.current);

    if (progressRef.current >= 1 && !revealed) {
      holdingRef.current = false;
      setRevealed(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([25, 35, 25]);
      }
      onIlluminate();
      return;
    }

    if (holdingRef.current || progressRef.current > 0) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    }
  }

  function startHold(): void {
    if (revealed) return;
    holdingRef.current = true;
    lastTsRef.current = 0;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(stepAnimation);
  }

  function stopHold(): void {
    if (revealed) return;
    holdingRef.current = false;
  }

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <section
      id="mehfil-stage-1"
      data-stage-idx="1"
      className="mehfil-section flex w-full flex-col items-center justify-center px-5 py-10"
    >
      {!revealed && (
        <div className="mb-3">
          <MehfilCoachMark text="Hold orb for Noor light" gesture="hold" dismissed={progress > 0.15} />
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        aria-label="Press and hold orb to illuminate Bismillah and Durood"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            progressRef.current = 1;
            setProgress(1);
            setRevealed(true);
            onIlluminate();
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          startHold();
        }}
        onPointerUp={stopHold}
        onPointerCancel={stopHold}
        style={{ touchAction: 'none' }}
        className="relative flex w-full max-w-[400px] select-none flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#D4AF37]/55 bg-[#0F2922] px-6 py-8 text-center shadow-[0_20px_50px_rgba(15,41,34,0.32)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: revealed ? 1 : 0.2 + progress * 0.8,
            background: `radial-gradient(circle at 50% 50%, rgba(243, 229, 171, ${
              revealed ? 0.3 : 0.16 + progress * 0.2
            }) 0%, rgba(212, 175, 55, ${revealed ? 0.14 : progress * 0.12}) ${
              25 + progress * 55
            }%, transparent 80%)`,
          }}
        />

        <div
          className="relative z-10 transition-all duration-700"
          style={{
            opacity: revealed ? 1 : 0.28 + progress * 0.72,
            filter: revealed ? 'none' : `blur(${((1 - progress) * 2).toFixed(2)}px)`,
          }}
        >
          <p className="font-amiri text-2xl font-bold leading-loose text-[#F3E5AB]" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-[#FAF6F0]/80">
            Bismillahir Rahmanir Rahim
          </p>

          <div className="mx-auto my-3.5 h-px w-40 bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />

          <p className="font-amiri text-xl leading-loose text-[#F3E5AB]" dir="rtl">
            اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ
          </p>
          <p className="font-serif-luxury mt-1 text-xs italic text-[#F4C2C2]">
            Durood-o-Salam upon the Beloved Messenger (ﷺ)
          </p>
        </div>

        {!revealed ? (
          <div className="relative z-10 mt-5 flex h-20 w-20 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={radius}
                stroke="rgba(212, 175, 55, 0.25)"
                strokeWidth="4"
                fill="none"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                stroke="#F3E5AB"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div
              className="absolute h-10 w-10 rounded-full transition-transform duration-150"
              style={{
                transform: `scale(${1 + progress * 0.35})`,
                background:
                  'radial-gradient(circle, #FFF8DC 0%, #D4AF37 55%, rgba(212,175,55,0.2) 100%)',
                boxShadow: '0 0 22px rgba(243, 229, 171, 0.75)',
              }}
            />
          </div>
        ) : (
          <div className="relative z-10 mt-4 inline-flex items-center gap-1 text-[11px] font-medium tracking-wider text-[#F3E5AB]/90">
            <span>Noor Illuminated &bull; Continue scrolling</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </div>
        )}
      </div>
    </section>
  );
}
