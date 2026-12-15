'use client';

import { useState } from 'react';
import { ChevronRight, Mic, Sparkles } from 'lucide-react';
import MehfilCoachMark from '../MehfilCoachMark';

interface Stage5SpeakersProps {
  speaker1Name: string;
  speaker1Role: string;
  speaker2Name: string;
  speaker2Role: string;
  onComplete: () => void;
}

/** Stage 5: Two floating 3D circular gold-rimmed medallions flipped independently on tap. */
export default function Stage5Speakers({
  speaker1Name,
  speaker1Role,
  speaker2Name,
  speaker2Role,
  onComplete,
}: Stage5SpeakersProps) {
  const [flipped1, setFlipped1] = useState(false);
  const [flipped2, setFlipped2] = useState(false);

  const bothFlipped = flipped1 && flipped2;

  function flip(which: 1 | 2): void {
    if (which === 1) setFlipped1((v) => !v);
    else setFlipped2((v) => !v);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
      {!bothFlipped && (
        <div className="mb-3">
          <MehfilCoachMark text="Tap medallions to flip" gesture="flip" />
        </div>
      )}

      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2922]">
        Honored Scholars &amp; Naat Khuwans
      </p>
      <h2 className="font-serif-luxury mt-1 text-2xl font-semibold text-[#352A22]">
        Voices of Noor &amp; Bayan
      </h2>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-5">
        {[
          { idx: 1 as const, flipped: flipped1, name: speaker1Name, role: speaker1Role, tag: 'Guest Speaker' },
          { idx: 2 as const, flipped: flipped2, name: speaker2Name, role: speaker2Role, tag: 'Naat Reciter' },
        ].map((sp) => (
          <div
            key={sp.idx}
            role="button"
            tabIndex={0}
            aria-label={`Flip medallion for ${sp.role}`}
            onClick={() => flip(sp.idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                flip(sp.idx);
              }
            }}
            style={{ perspective: '1000px' }}
            className="h-44 w-44 cursor-pointer select-none sm:h-48 sm:w-48"
          >
            <div
              className="relative h-full w-full transition-transform duration-700"
              style={{
                transformStyle: 'preserve-3d',
                transform: sp.flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                animation: sp.flipped ? 'none' : 'sealFloat 3.4s ease-in-out infinite',
              }}
            >
              {/* Front Face */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-2 border-[#D4AF37] bg-gradient-to-br from-[#0F2922] via-[#153A30] to-[#0B1E19] p-4 shadow-[0_18px_40px_rgba(15,41,34,0.35)]"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#F3E5AB]">
                  {sp.idx === 1 ? <Mic className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F3E5AB]">
                  {sp.role}
                </p>
                <p className="mt-1 text-[11px] text-[#FAF6F0]/75">Tap to Reveal</p>
              </div>

              {/* Back Face */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-2 border-[#D4AF37] bg-gradient-to-br from-[#FAF6F0] to-[#F3E5AB]/55 p-5 shadow-[0_18px_40px_rgba(166,130,30,0.22)]"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <span className="rounded-full bg-[#0F2922] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F3E5AB]">
                  {sp.role}
                </span>
                <p className="font-serif-luxury mt-2 text-lg font-bold leading-snug text-[#0F2922]">
                  {sp.name}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-[#A6821E]">
                  {sp.tag}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {bothFlipped && (
        <button
          type="button"
          onClick={onComplete}
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#0F2922] px-5 py-2.5 text-xs font-semibold text-[#F3E5AB] shadow-md transition hover:brightness-110"
        >
          View Gathering Schedule
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
