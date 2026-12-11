'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CoachMark, CornerFiligrees } from './CornerFiligrees';

interface ScratchDateCardProps {
  visible: boolean;
  displayDate: string;
  hijriDate: string;
  nikahTime: string;
  nudged: boolean;
  onUnlocked: () => void;
  onScrollNext: () => void;
}

/** Checkpoint 2: Gold-foil HTML5 canvas scratch card unlocking at >= 45% cleared. */
export default function ScratchDateCard({
  visible,
  displayDate,
  hijriDate,
  nikahTime,
  nudged,
  onUnlocked,
  onScrollNext,
}: ScratchDateCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const strokesRef = useRef(0);
  const clearedRef = useRef(false);

  const [pct, setPct] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [coachDismissed, setCoachDismissed] = useState(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(176, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#DFBE57');
    grad.addColorStop(0.28, '#F3E5AB');
    grad.addColorStop(0.55, '#C89E2A');
    grad.addColorStop(0.82, '#F1D781');
    grad.addColorStop(1, '#B3891C');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 250, 224, 0.25)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 22) {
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
    if (!visible || clearedRef.current) return;
    const id = requestAnimationFrame(paintFoil);
    window.addEventListener('resize', paintFoil);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', paintFoil);
    };
  }, [visible, paintFoil]);

  function evaluateCoverage(): void {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearedPixels = 0;
    const step = 16;
    const totalSamples = Math.floor(imgData.length / (4 * step));
    for (let i = 3; i < imgData.length; i += 4 * step) {
      if (imgData[i] < 128) clearedPixels++;
    }
    const nextPct = Math.min(100, Math.round((clearedPixels / Math.max(1, totalSamples)) * 100));
    setPct(nextPct);

    if (nextPct >= 45) {
      clearedRef.current = true;
      setCleared(true);
      setPct(100);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([30, 40, 30]);
      }
      onUnlocked();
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
    <section
      id="panel-scratch"
      data-panel-idx="2"
      className={`chapter-panel ${visible ? '' : 'locked-screen'}`}
    >
      <div className="luxury-card">
        <CornerFiligrees />
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
          Sacred Union &amp; Nikah
        </p>
        <h2 className="font-serif-luxury mt-1 text-3xl font-semibold text-[#352A22]">
          Save the Blessed Date
        </h2>

        <div className="scratch-frame">
          <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center p-3 text-center">
            <p className="font-serif-luxury text-2xl font-bold text-[#352A22]">{displayDate}</p>
            <p className="font-serif-luxury mt-1 text-base font-medium text-[#A6821E]">{hijriDate}</p>
            <span className="mt-2.5 inline-block rounded-full border border-[#D4AF37]/45 bg-[#F4C2C2]/35 px-3.5 py-1 text-xs font-medium text-[#352A22]">
              Nikah: {nikahTime}
            </span>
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
          />

          {!cleared && (
            <div className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center">
              <CoachMark
                text="Rub gold for date"
                gesture="rub"
                dismissed={coachDismissed}
                nudged={nudged}
              />
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between text-xs text-[#6B5B4E]">
          <span>Gold Foil Reveal</span>
          <div className="mx-2.5 h-1.5 flex-1 overflow-hidden rounded-full bg-[#D4AF37]/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#D99B9B] transition-all duration-150"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span>{cleared ? 'Revealed!' : `${pct}%`}</span>
        </div>

        {cleared && (
          <button type="button" onClick={onScrollNext} className="scroll-cue">
            Scroll to Walima &amp; Dinner
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}
