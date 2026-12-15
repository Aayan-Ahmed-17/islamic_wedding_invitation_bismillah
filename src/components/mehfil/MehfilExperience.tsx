'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Volume2, VolumeX } from 'lucide-react';
import type { EventRecord } from '@/lib/event-types';
import { formatEventCoupleNames, parseScheduleJson } from '@/lib/event-utils';
import MehfilBackdropDecor from './MehfilBackdropDecor';
import MehfilThreeCanvas from './MehfilThreeCanvas';
import Stage1Seal from './stages/Stage1Seal';
import Stage2Bismillah from './stages/Stage2Bismillah';
import Stage3Arch from './stages/Stage3Arch';
import Stage4DateScratch from './stages/Stage4DateScratch';
import Stage5Speakers from './stages/Stage5Speakers';
import Stage6Timeline from './stages/Stage6Timeline';
import Stage7VenueMap from './stages/Stage7VenueMap';
import Stage8ClosingDua from './stages/Stage8ClosingDua';

gsap.registerPlugin(ScrollTrigger);

interface MehfilExperienceProps {
  event: EventRecord;
}

const CHAPTER_LABELS = [
  'Seal',
  'Bismillah',
  'Arch',
  'Date',
  'Speakers',
  'Schedule',
  'Venue',
  'Dua',
] as const;

const STEP_HINTS: Record<number, string> = {
  0: 'Tap the golden wax seal to open the envelope',
  1: 'Hold the Noor orb to illuminate Bismillah',
  2: 'Tap the golden latch to open the Islamic arch',
  3: 'Scratch the gold foil to uncover the date',
  4: 'Tap both speaker medallions to continue',
  5: 'Pull or tap the golden tassel to view timings',
  6: 'Tap the Venue card to reveal directions',
};

/** Gently glide the window vertically to center the target section. */
function smoothScrollToElement(id: string, durationMs = 1000): void {
  const el = document.getElementById(id);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const targetY = Math.max(
    0,
    window.scrollY + rect.top - (window.innerHeight - rect.height) / 2,
  );
  const startY = window.scrollY;
  const delta = targetY - startY;
  if (Math.abs(delta) < 4) return;
  const startTime = performance.now();

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    window.scrollTo(0, startY + delta * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Single vertical scrolling 3D Mehfil-e-Naat invitation with strict step-by-step scroll gating. */
export default function MehfilExperience({ event }: MehfilExperienceProps) {
  const [unlockedUpTo, setUnlockedUpTo] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [burstCounter, setBurstCounter] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animatedSetRef = useRef<Set<string>>(new Set(['0']));
  const lastTouchYRef = useRef(0);

  const scheduleSlots = parseScheduleJson(event.schedule_json);
  const coupleNames = formatEventCoupleNames(event.bride_name, event.groom_name);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Lock page only while Stage 1 envelope wax seal is still closed
  useEffect(() => {
    const locked = unlockedUpTo === 0;
    document.documentElement.classList.toggle('scroll-locked', locked);
    document.body.classList.toggle('scroll-locked', locked);
    return () => {
      document.documentElement.classList.remove('scroll-locked');
      document.body.classList.remove('scroll-locked');
    };
  }, [unlockedUpTo]);

  // Nudge with toast if guest tries to scroll past the current unlocked boundary
  useEffect(() => {
    if (unlockedUpTo >= 7) return;
    const isAtBottom = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 10;

    const notifyLocked = () => {
      const hint = STEP_HINTS[unlockedUpTo] || 'Complete the current step to continue';
      showToast(hint);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) lastTouchYRef.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      const dy = lastTouchYRef.current - e.touches[0].clientY;
      if (dy > 20 && (unlockedUpTo === 0 || isAtBottom())) {
        notifyLocked();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 14 && (unlockedUpTo === 0 || isAtBottom())) {
        notifyLocked();
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('wheel', onWheel);
    };
  }, [unlockedUpTo, showToast]);

  // Animate newly unlocked vertical chapters & observe active scroll section
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.mehfil-section'));

    for (const sec of sections) {
      const idxStr = sec.dataset.stageIdx || '0';
      if (!animatedSetRef.current.has(idxStr)) {
        animatedSetRef.current.add(idxStr);
        gsap.fromTo(
          sec,
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out' },
        );
      }
    }

    ScrollTrigger.refresh();

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  const idx = Number(entry.target.getAttribute('data-stage-idx') || 0);
                  setActiveChapter(idx);
                }
              }
            },
            { threshold: 0.45 },
          )
        : null;

    if (io) sections.forEach((s) => io.observe(s));
    return () => io?.disconnect();
  }, [unlockedUpTo]);

  const triggerBurst = useCallback(() => {
    setBurstCounter((c) => c + 1);
  }, []);

  const playChime = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !audioOn) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.04, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.08 + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.88);
    });
  }, [audioOn]);

  function toggleAudio(): void {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
    if (audioCtxRef.current.state === 'suspended') void audioCtxRef.current.resume();
    setAudioOn((v) => !v);
  }

  function unlockChapter(nextIdx: number, delayMs = 700): void {
    triggerBurst();
    playChime();
    setUnlockedUpTo((prev) => {
      if (nextIdx <= prev) return prev;
      setTimeout(() => {
        smoothScrollToElement(`mehfil-stage-${nextIdx}`, 1050);
      }, delayMs);
      return nextIdx;
    });
  }

  function scrollToChapter(idx: number): void {
    if (idx > unlockedUpTo) {
      showToast(STEP_HINTS[unlockedUpTo] || 'Complete the current step first');
      return;
    }
    smoothScrollToElement(`mehfil-stage-${idx}`, 950);
  }

  return (
    <div className="relative min-h-dvh text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <MehfilBackdropDecor />
      <MehfilThreeCanvas unlockedUpTo={unlockedUpTo} burstCounter={burstCounter} />

      {/* Top Centered Header (Zero Customize/Edit/Admin UI) */}
      <header className="invite-top-bar">
        <button
          type="button"
          onClick={toggleAudio}
          aria-label="Toggle gentle spiritual chime"
          className={`top-pill-btn ${audioOn ? 'active' : ''}`}
        >
          {audioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        <div className="bismillah-header light-mode">
          <p className="bismillah-ar" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="bismillah-en">{event.event_title}</p>
        </div>

        <div className="w-[38px]" aria-hidden="true" />
      </header>

      {/* Right-Edge Vertical Chapter Stepper */}
      <nav
        aria-label="Invitation sections"
        className="fixed right-2.5 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#FAF6F0]/88 px-1.5 py-2.5 shadow-sm backdrop-blur"
      >
        {CHAPTER_LABELS.map((label, idx) => {
          const unlocked = idx <= unlockedUpTo;
          const active = idx === activeChapter;
          return (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={unlocked ? label : `Complete previous step to unlock ${label}`}
              onClick={() => scrollToChapter(idx)}
              className={`h-2.5 w-2.5 rounded-full border transition-all ${
                active
                  ? 'scale-125 border-[#0F2922] bg-[#0F2922] ring-2 ring-[#D4AF37]/55'
                  : unlocked
                    ? 'border-[#A6821E] bg-[#D4AF37]/80'
                    : 'cursor-not-allowed border-[#D4AF37]/45 bg-transparent opacity-45'
              }`}
            />
          );
        })}
      </nav>

      {/* Single Progressive Vertical Scrolling Page */}
      <main id="mehfil-scroll-root" className="relative z-20 mx-auto w-full max-w-lg pb-10">
        <Stage1Seal
          sealMonogram={event.seal_monogram}
          eventTitle={event.event_title}
          coupleNames={coupleNames}
          onComplete={() => unlockChapter(1, 450)}
        />

        <div className="space-y-4">
          {unlockedUpTo >= 1 && (
            <Stage2Bismillah onIlluminate={() => unlockChapter(2, 750)} />
          )}

          {unlockedUpTo >= 2 && (
            <Stage3Arch
              eventTitle={event.event_title}
              hostName={event.host_name}
              coupleNames={coupleNames}
              onOpen={() => unlockChapter(3, 950)}
            />
          )}

          {unlockedUpTo >= 3 && (
            <Stage4DateScratch
              displayDate={event.display_date}
              hijriDate={event.hijri_date}
              onReveal={() => unlockChapter(4, 750)}
            />
          )}

          {unlockedUpTo >= 4 && (
            <Stage5Speakers
              speaker1Name={event.speaker_1_name}
              speaker1Role={event.speaker_1_role}
              speaker2Name={event.speaker_2_name}
              speaker2Role={event.speaker_2_role}
              onBothFlipped={() => unlockChapter(5, 950)}
            />
          )}

          {unlockedUpTo >= 5 && (
            <Stage6Timeline
              slots={scheduleSlots}
              onUnfold={() => unlockChapter(6, 950)}
            />
          )}

          {unlockedUpTo >= 6 && (
            <Stage7VenueMap
              venueName={event.venue_name}
              venueAddress={event.venue_address}
              googleMapsUrl={event.google_maps_url}
              onOpenMapCard={() => unlockChapter(7, 800)}
            />
          )}

          {unlockedUpTo >= 7 && (
            <Stage8ClosingDua
              slug={event.slug}
              coupleNames={coupleNames}
              closingMessage={event.closing_message}
              closingDuaArabic={event.closing_dua_arabic}
              closingDuaTranslation={event.closing_dua_translation}
              onCurtainOpen={() => {
                triggerBurst();
                playChime();
              }}
              onAmeenBurst={() => {
                triggerBurst();
                playChime();
              }}
            />
          )}
        </div>
      </main>

      <div className={`invite-toast ${toastMsg ? 'show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}
