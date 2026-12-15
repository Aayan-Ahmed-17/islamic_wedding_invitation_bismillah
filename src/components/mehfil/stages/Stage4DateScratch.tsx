'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import MehfilCoachMark from '../MehfilCoachMark';
import { CornerFiligrees } from '../../guest/CornerFiligrees';

interface Stage4DateScratchProps {
  displayDate: string;
  hijriDate: string;
  onComplete: () => void;
}

/** Stage 4: Champagne-gold geometric foil scratch card revealing Gregorian & Hijri date (>=45%). */
export default function Stage4DateScratch({
  displayDate,
  hijriDate,
  onComplete,
}: Stage4DateScratchProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const strokesRef = useRef(0);
  const clearedRef = useRef(false);

  const [pct, setPct] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [coachDismissed, setCoachDismissed] = useState(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(176, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#DFBE57');
    grad.addColorStop(0.3, '#F3E5AB');
    grad.addColorStop(0.6, '#C89E2A');
    grad.addColorStop(1, '#A6821E');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Islamic geometric diamond lattice lines
    ctx.strokeStyle = 'rgba(15, 41, 34, 0.16)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + h, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(paintFoil);
    window.addEventListener('resize', paintFoil);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', paintFoil);
    };
  }, [paintFoil]);

  function evaluateCoverage(): void {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearedPx = 0;
    const step = 16;
    const total = Math.floor(data.length / (4 * step));
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 128) clearedPx++;
    }
    const nextPct = Math.min(100, Math.round((clearedPx / Math.max(1, total)) * 100));
    setPct(nextPct);

    if (nextPct >= 45) {
      clearedRef.current = true;
      setCleared(true);
      setPct(100);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([25, 35, 25]);
      }
    }
  }

  function scratchAt(clientX: number, clientY: number): void {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    const rad = ctx.createRadialGradient(x, y, 4, x, y, 28);
    rad.addColorStop(0, 'rgba(0,0,0,1)');
    rad.addColorStop(1, 'rgba(0,0,0,0.85)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    strokesRef.current += 1;
    if (strokesRef.current % 5 === 0) evaluateCoverage();
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5">
      <div className="luxury-card">
        <CornerFiligrees />
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2922]">
          Blessed Evening Date
        </p>
        <h2 className="font-serif-luxury mt-1 text-2xl font-semibold text-[#352A22]">
          Save the Sacred Date
        </h2>

        <div className="scratch-frame">
          <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center p-4 text-center">
            <p className="font-serif-luxury text-2xl font-bold text-[#0F2922]">{displayDate}</p>
            <p className="font-serif-luxury mt-1.5 text-base font-semibold text-[#A6821E]">
              {hijriDate}
            </p>
          </div>

          <canvas
            ref={canvasRef}
            className={`scratch-canvas ${cleared ? 'cleared' : ''}`}
            onPointerDown={(e) => {
              setCoachDismissed(true);
              scratchingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!scratchingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              if (scratchingRef.current) {
                scratchingRef.current = false;
                evaluateCoverage();
              }
            }}
            onPointerCancel={() => {
              scratchingRef.current = false;
            }}
          />

          {!cleared && (
            <div className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center">
              <MehfilCoachMark
                text="Scratch gold for date"
                gesture="scratch"
                dismissed={coachDismissed}
              />
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between text-xs text-[#6B5B4E]">
          <span>Gold Foil</span>
          <div className="mx-2.5 h-1.5 flex-1 overflow-hidden rounded-full bg-[#D4AF37]/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#0F2922] transition-all duration-150"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span>{cleared ? 'Revealed!' : `${pct}%`}</span>
        </div>

        {cleared && (
          <button
            type="button"
            onClick={onComplete}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F2922] px-5 py-2 text-xs font-semibold text-[#F3E5AB] shadow-md transition hover:brightness-110"
          >
            Meet Speakers
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
