'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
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

interface MehfilExperienceProps {
  event: EventRecord;
}

const STAGE_LABELS = [
  'Seal',
  'Bismillah',
  'Arch',
  'Date',
  'Speakers',
  'Schedule',
  'Venue',
  'Closing Dua',
] as const;

/** 8-stage 100dvh interactive 3D Mehfil-e-Naat & Bayan experience (zero admin UI). */
export default function MehfilExperience({ event }: MehfilExperienceProps) {
  const [currentStage, setCurrentStage] = useState(0);
  const [maxUnlocked, setMaxUnlocked] = useState(0);
  const [burstCounter, setBurstCounter] = useState(0);
  const [audioOn, setAudioOn] = useState(false);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const scheduleSlots = parseScheduleJson(event.schedule_json);

  // Lock 100dvh viewport on mount so mobile overscroll doesn't disrupt gestures
  useEffect(() => {
    document.documentElement.classList.add('scroll-locked');
    document.body.classList.add('scroll-locked');
    return () => {
      document.documentElement.classList.remove('scroll-locked');
      document.body.classList.remove('scroll-locked');
    };
  }, []);

  // GSAP entrance transition whenever stage changes
  useEffect(() => {
    if (!stageContainerRef.current) return;
    gsap.fromTo(
      stageContainerRef.current,
      { opacity: 0, y: 18, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' },
    );
  }, [currentStage]);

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

  function advanceTo(nextStage: number): void {
    setBurstCounter((c) => c + 1);
    playChime();
    setMaxUnlocked((m) => Math.max(m, nextStage));
    setCurrentStage(nextStage);
  }

  function toggleAudio(): void {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
    if (audioCtxRef.current.state === 'suspended') void audioCtxRef.current.resume();
    setAudioOn((v) => !v);
  }

  return (
    <div
      className="relative h-dvh w-full overflow-hidden bg-gradient-to-b from-[#FAF6F0] via-[#F7F1E7] to-[#EFE6D8] text-[#352A22]"
    >
      <div className="paper-grain" aria-hidden="true" />
      <MehfilThreeCanvas currentStage={currentStage} burstCounter={burstCounter} />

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

      {/* 8-Step Progress Stepper */}
      <nav
        aria-label="Invitation stages"
        className="fixed right-2.5 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#FAF6F0]/80 px-1.5 py-2.5 shadow-sm backdrop-blur"
      >
        {STAGE_LABELS.map((label, idx) => {
          const unlocked = idx <= maxUnlocked;
          const active = idx === currentStage;
          return (
            <button
              key={label}
              type="button"
              disabled={!unlocked}
              aria-label={`Stage ${idx + 1}: ${label}`}
              title={unlocked ? label : `Complete previous gesture to unlock ${label}`}
              onClick={() => {
                if (unlocked) setCurrentStage(idx);
              }}
              className={`h-2.5 w-2.5 rounded-full border transition-all ${
                active
                  ? 'scale-125 border-[#0F2922] bg-[#0F2922] ring-2 ring-[#D4AF37]/50'
                  : unlocked
                    ? 'border-[#A6821E] bg-[#D4AF37]'
                    : 'cursor-not-allowed border-[#D4AF37]/45 bg-transparent opacity-50'
              }`}
            />
          );
        })}
      </nav>

      {/* Active Stage Viewport */}
      <main
        ref={stageContainerRef}
        className="relative z-20 flex h-full w-full items-center justify-center pb-6 pt-16"
      >
        {currentStage === 0 && (
          <Stage1Seal
            sealMonogram={event.seal_monogram}
            eventTitle={event.event_title}
            onComplete={() => advanceTo(1)}
          />
        )}
        {currentStage === 1 && <Stage2Bismillah onComplete={() => advanceTo(2)} />}
        {currentStage === 2 && (
          <Stage3Arch
            eventTitle={event.event_title}
            hostName={event.host_name}
            onComplete={() => advanceTo(3)}
          />
        )}
        {currentStage === 3 && (
          <Stage4DateScratch
            displayDate={event.display_date}
            hijriDate={event.hijri_date}
            onComplete={() => advanceTo(4)}
          />
        )}
        {currentStage === 4 && (
          <Stage5Speakers
            speaker1Name={event.speaker_1_name}
            speaker1Role={event.speaker_1_role}
            speaker2Name={event.speaker_2_name}
            speaker2Role={event.speaker_2_role}
            onComplete={() => advanceTo(5)}
          />
        )}
        {currentStage === 5 && (
          <Stage6Timeline slots={scheduleSlots} onComplete={() => advanceTo(6)} />
        )}
        {currentStage === 6 && (
          <Stage7VenueMap
            venueName={event.venue_name}
            venueAddress={event.venue_address}
            googleMapsUrl={event.google_maps_url}
            onComplete={() => advanceTo(7)}
          />
        )}
        {currentStage === 7 && (
          <Stage8ClosingDua
            slug={event.slug}
            closingMessage={event.closing_message}
            closingDuaArabic={event.closing_dua_arabic}
            closingDuaTranslation={event.closing_dua_translation}
            onAmeenBurst={() => {
              setBurstCounter((c) => c + 1);
              playChime();
            }}
          />
        )}
      </main>
    </div>
  );
}
