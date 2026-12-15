'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Volume2, VolumeX } from 'lucide-react';
import type { EventRecord } from '@/lib/event-types';
import { parseScheduleJson } from '@/lib/event-utils';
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

/** Single vertical scrolling 3D Mehfil-e-Naat & Bayan luxury invitation (zero admin UI). */
export default function MehfilExperience({ event }: MehfilExperienceProps) {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [burstCounter, setBurstCounter] = useState(0);
  const [audioOn, setAudioOn] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const scheduleSlots = parseScheduleJson(event.schedule_json);

  // Lock page only while the opening envelope wax seal is still closed
  useEffect(() => {
    const locked = !envelopeOpened;
    document.documentElement.classList.toggle('scroll-locked', locked);
    document.body.classList.toggle('scroll-locked', locked);
    return () => {
      document.documentElement.classList.remove('scroll-locked');
      document.body.classList.remove('scroll-locked');
    };
  }, [envelopeOpened]);

  // Animate each vertical chapter gently into view on scroll & track active dot
  useEffect(() => {
    if (!envelopeOpened) return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>('.mehfil-section'));
    const animations: gsap.core.Tween[] = [];

    for (const sec of sections) {
      if (sec.dataset.stageIdx === '0') continue;
      animations.push(
        gsap.fromTo(
          sec,
          { opacity: 0.25, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 84%',
              once: true,
            },
          },
        ),
      );
    }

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
            { threshold: 0.48 },
          )
        : null;

    if (io) sections.forEach((s) => io.observe(s));

    return () => {
      animations.forEach((t) => t.kill());
      io?.disconnect();
    };
  }, [envelopeOpened]);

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

  function handleEnvelopeOpen(): void {
    triggerBurst();
    playChime();
    setEnvelopeOpened(true);
    setTimeout(() => {
      document.getElementById('mehfil-stage-1')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 180);
  }

  function scrollToChapter(idx: number): void {
    if (!envelopeOpened && idx > 0) return;
    document.getElementById(`mehfil-stage-${idx}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }

  return (
    <div className="relative min-h-dvh bg-gradient-to-b from-[#FAF6F0] via-[#F7F1E7] to-[#EFE6D8] text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <MehfilThreeCanvas unlocked={envelopeOpened} burstCounter={burstCounter} />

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
        className="fixed right-2.5 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#FAF6F0]/85 px-1.5 py-2.5 shadow-sm backdrop-blur"
      >
        {CHAPTER_LABELS.map((label, idx) => {
          const enabled = envelopeOpened || idx === 0;
          const active = idx === activeChapter;
          return (
            <button
              key={label}
              type="button"
              disabled={!enabled}
              aria-label={label}
              title={label}
              onClick={() => scrollToChapter(idx)}
              className={`h-2.5 w-2.5 rounded-full border transition-all ${
                active
                  ? 'scale-125 border-[#0F2922] bg-[#0F2922] ring-2 ring-[#D4AF37]/50'
                  : enabled
                    ? 'border-[#A6821E] bg-[#D4AF37]/75'
                    : 'cursor-not-allowed border-[#D4AF37]/40 bg-transparent opacity-45'
              }`}
            />
          );
        })}
      </nav>

      {/* Single Continuous Vertical Scrolling Page */}
      <main id="mehfil-scroll-root" className="relative z-20 mx-auto w-full max-w-lg pb-8">
        <Stage1Seal
          sealMonogram={event.seal_monogram}
          eventTitle={event.event_title}
          onComplete={handleEnvelopeOpen}
        />

        {envelopeOpened && (
          <div className="space-y-4">
            <Stage2Bismillah
              onIlluminate={() => {
                triggerBurst();
                playChime();
              }}
            />

            <Stage3Arch
              eventTitle={event.event_title}
              hostName={event.host_name}
              onOpen={() => {
                triggerBurst();
                playChime();
              }}
            />

            <Stage4DateScratch
              displayDate={event.display_date}
              hijriDate={event.hijri_date}
              onReveal={() => {
                triggerBurst();
                playChime();
              }}
            />

            <Stage5Speakers
              speaker1Name={event.speaker_1_name}
              speaker1Role={event.speaker_1_role}
              speaker2Name={event.speaker_2_name}
              speaker2Role={event.speaker_2_role}
              onBothFlipped={() => {
                triggerBurst();
                playChime();
              }}
            />

            <Stage6Timeline
              slots={scheduleSlots}
              onUnfold={() => {
                triggerBurst();
                playChime();
              }}
            />

            <Stage7VenueMap
              venueName={event.venue_name}
              venueAddress={event.venue_address}
              googleMapsUrl={event.google_maps_url}
              onOpenMapCard={() => {
                triggerBurst();
                playChime();
              }}
            />

            <Stage8ClosingDua
              slug={event.slug}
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
          </div>
        )}
      </main>
    </div>
  );
}
