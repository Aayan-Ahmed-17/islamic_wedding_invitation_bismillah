'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ChevronDown } from 'lucide-react';
import type { WeddingRecord } from '@/lib/types';
import ThreeBackdropStage from './ThreeBackdropStage';
import { CoachMark, CornerFiligrees } from './CornerFiligrees';
import ScratchDateCard from './ScratchDateCard';
import SilkRibbonCard from './SilkRibbonCard';
import KeepsakeFlipCards from './KeepsakeFlipCards';

interface InvitationExperienceProps {
  wedding: WeddingRecord;
}

/** Public 3D luxury Muslim wedding invitation with 4 scroll-locking checkpoints (zero admin UI). */
export default function InvitationExperience({ wedding }: InvitationExperienceProps) {
  const [unlockedStage, setUnlockedStage] = useState(0);
  const [currentPanel, setCurrentPanel] = useState(0);
  const [lightHeader, setLightHeader] = useState(false);
  const [sealBroken, setSealBroken] = useState(false);
  const [coach1Dismissed, setCoach1Dismissed] = useState(false);
  const [nudgedStage, setNudgedStage] = useState<number | null>(null);
  const [burstSignal, setBurstSignal] = useState({ count: 0, originY: -1.4 });
  const [toastMsg, setToastMsg] = useState('');
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const duffIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTouchYRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2600);
  }, []);

  const triggerBurst = useCallback((originY: number) => {
    setBurstSignal((prev) => ({ count: prev.count + 1, originY }));
  }, []);

  const playChime = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !audioPlaying) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.045, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.08 + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.92);
    });
  }, [audioPlaying]);

  const playDuffBeat = useCallback((ctx: AudioContext) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);

    const notes = [293.66, 311.13, 369.99, 392.0, 440.0];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const harp = ctx.createOscillator();
    const hGain = ctx.createGain();
    harp.type = 'triangle';
    harp.frequency.setValueAtTime(freq, now + 0.12);
    hGain.gain.setValueAtTime(0.0005, now + 0.12);
    hGain.gain.linearRampToValueAtTime(0.025, now + 0.18);
    hGain.gain.exponentialRampToValueAtTime(0.0005, now + 1.35);
    harp.connect(hGain);
    hGain.connect(ctx.destination);
    harp.start(now + 0.12);
    harp.stop(now + 1.4);
  }, []);

  function toggleAudio(): void {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) {
      showToast('Ambient audio unavailable on this browser');
      return;
    }
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }

    const next = !audioPlaying;
    setAudioPlaying(next);
    if (next) {
      playDuffBeat(audioCtxRef.current);
      if (duffIntervalRef.current) clearInterval(duffIntervalRef.current);
      duffIntervalRef.current = setInterval(() => {
        if (audioCtxRef.current) playDuffBeat(audioCtxRef.current);
      }, 1450);
      showToast('Soft ambient duff & melody enabled');
    } else {
      if (duffIntervalRef.current) clearInterval(duffIntervalRef.current);
      showToast('Ambient audio muted');
    }
  }

  useEffect(() => {
    return () => {
      if (duffIntervalRef.current) clearInterval(duffIntervalRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Hard scroll-lock until Checkpoint 1 wax seal is tapped
  useEffect(() => {
    const locked = unlockedStage === 0;
    document.documentElement.classList.toggle('scroll-locked', locked);
    document.body.classList.toggle('scroll-locked', locked);
    return () => {
      document.documentElement.classList.remove('scroll-locked');
      document.body.classList.remove('scroll-locked');
    };
  }, [unlockedStage]);

  // Nudge active coach mark if guest tries to scroll past a locked boundary
  useEffect(() => {
    const triggerNudge = () => {
      setNudgedStage(unlockedStage);
      setTimeout(() => setNudgedStage(null), 500);
    };
    const isAtBottom = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) lastTouchYRef.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      const dy = lastTouchYRef.current - e.touches[0].clientY;
      if (dy > 16 && (unlockedStage === 0 || (isAtBottom() && unlockedStage < 3))) {
        triggerNudge();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 10 && (unlockedStage === 0 || (isAtBottom() && unlockedStage < 3))) {
        triggerNudge();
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
  }, [unlockedStage]);

  // Observe visible chapter panel for progress dots
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const panels = document.querySelectorAll<HTMLElement>('.chapter-panel:not(.locked-screen)');
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCurrentPanel(Number(entry.target.getAttribute('data-panel-idx') || 0));
          }
        }
      },
      { threshold: 0.55 },
    );
    panels.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [unlockedStage]);

  function scrollToPanel(id: string): void {
    const el = document.getElementById(id);
    if (!el || el.classList.contains('locked-screen')) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleBreakSeal(): void {
    if (sealBroken) return;
    setSealBroken(true);
    setCoach1Dismissed(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(40);
    }
    triggerBurst(-1.5);
    playChime();
    setUnlockedStage((s) => Math.max(s, 1));
    setTimeout(() => scrollToPanel('panel-couple'), 360);
  }

  const activeDotIdx =
    currentPanel === 0
      ? 0
      : currentPanel === 1 || currentPanel === 2
        ? 1
        : currentPanel === 3
          ? 2
          : 3;

  return (
    <div className="relative min-h-dvh">
      <div className="paper-grain" aria-hidden="true" />

      <header className="invite-top-bar">
        <button
          type="button"
          onClick={toggleAudio}
          aria-label="Toggle ambient duff music"
          className={`top-pill-btn ${audioPlaying ? 'active' : ''}`}
        >
          {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        <div className={`bismillah-header ${lightHeader ? 'light-mode' : ''}`}>
          <p className="bismillah-ar" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="bismillah-en">In the Name of Allah</p>
        </div>

        {/* Spacer for balanced centered Bismillah without any Admin/Customize control */}
        <div className="w-[38px]" aria-hidden="true" />
      </header>

      <nav className="progress-dots" aria-label="Invitation milestones">
        {[
          { step: 0, target: 'panel-gate', label: 'Banquet Gate' },
          { step: 1, target: 'panel-scratch', label: 'Date Card' },
          { step: 2, target: 'panel-ribbon', label: 'Walima Dinner' },
          { step: 3, target: 'panel-details', label: 'Venue & RSVP' },
        ].map((dot) => {
          const isUnlocked = dot.step <= unlockedStage;
          return (
            <button
              key={dot.step}
              type="button"
              aria-label={dot.label}
              onClick={() => {
                if (!isUnlocked) {
                  setNudgedStage(unlockedStage);
                  setTimeout(() => setNudgedStage(null), 500);
                  showToast('Complete the current tactile reveal to unlock');
                  return;
                }
                scrollToPanel(dot.target);
              }}
              className={`p-dot ${isUnlocked ? 'unlocked' : ''} ${
                activeDotIdx === dot.step ? 'active' : ''
              }`}
            />
          );
        })}
      </nav>

      <ThreeBackdropStage
        coverImageUrl={wedding.cover_image_url}
        unlockedStage={unlockedStage}
        burstSignal={burstSignal}
        onLightModeChange={setLightHeader}
      />

      <main id="panels-root" className="relative z-20 w-full">
        {/* CHECKPOINT 1: BANQUET GATE & GOLD WAX SEAL */}
        <section
          id="panel-gate"
          data-panel-idx="0"
          className="chapter-panel justify-between pb-11 pt-24"
        >
          <div className="max-w-[340px] text-center text-[#FAF6F0] drop-shadow">
            <p className="font-serif-luxury text-lg italic tracking-wide">
              Two souls, one sacred covenant under the shade of His mercy
            </p>
          </div>

          <div className="mb-2 flex flex-col items-center justify-center">
            <div className="mb-3.5">
              <CoachMark
                text="Tap seal to enter"
                gesture="tap"
                dismissed={coach1Dismissed}
                nudged={nudgedStage === 0}
              />
            </div>

            <button
              type="button"
              onPointerDown={() => setCoach1Dismissed(true)}
              onClick={handleBreakSeal}
              aria-label="Tap wax seal to open banquet gate"
              className={`wax-seal-btn ${sealBroken ? 'broken' : ''}`}
            >
              <span className="font-serif-luxury z-[2] text-2xl font-bold tracking-wider text-[#4D3506]">
                {wedding.initials}
              </span>
            </button>
          </div>
        </section>

        {/* CHAPTER 1B: COUPLE NAMES & SUNNAH DUA */}
        <section
          id="panel-couple"
          data-panel-idx="1"
          className={`chapter-panel ${unlockedStage >= 1 ? '' : 'locked-screen'}`}
        >
          <div className="luxury-card">
            <CornerFiligrees />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A6821E]">
              Nikah &amp; Walima Invitation
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B5B4E]">
              {wedding.hosts_text}
            </p>

            <h1 className="font-serif-luxury gold-gradient-text mt-2 text-3xl font-semibold sm:text-4xl">
              {wedding.bride_name}
            </h1>
            <span className="font-serif-luxury my-1 block text-2xl italic text-[#D4AF37]">
              &amp;
            </span>
            <h1 className="font-serif-luxury gold-gradient-text text-3xl font-semibold sm:text-4xl">
              {wedding.groom_name}
            </h1>

            <div className="divider-ornament">
              <span className="text-xs text-[#D4AF37]">&#10022;</span>
            </div>

            <div className="mt-3 rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#F4C2C2]/20 to-[#D4AF37]/10 px-3.5 py-3">
              <p className="font-amiri text-xl leading-loose text-[#A6821E]" dir="rtl">
                بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
              </p>
              <p className="font-serif-luxury mt-1 text-sm italic text-[#6B5B4E]">
                &ldquo;May Allah bless you both, shower His blessings upon you, and unite you in
                goodness.&rdquo;
              </p>
            </div>

            <button
              type="button"
              onClick={() => scrollToPanel('panel-scratch')}
              className="scroll-cue"
            >
              Scroll to Uncover Date
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* CHECKPOINT 2: GOLD-FOIL SCRATCH CARD */}
        <ScratchDateCard
          visible={unlockedStage >= 1}
          displayDate={wedding.display_date}
          hijriDate={wedding.hijri_date}
          nikahTime={wedding.nikah_time}
          nudged={nudgedStage === 1}
          onUnlocked={() => {
            triggerBurst(0.2);
            playChime();
            setUnlockedStage((s) => Math.max(s, 2));
            showToast('Nikah Date uncovered — scroll down for Walima!');
          }}
          onScrollNext={() => scrollToPanel('panel-ribbon')}
        />

        {/* CHECKPOINT 3: BLUSH SILK RIBBON SLIDER */}
        <SilkRibbonCard
          visible={unlockedStage >= 2}
          dinnerTime={wedding.dinner_time}
          dinnerDetails={wedding.dinner_details}
          venueName={wedding.venue_name}
          nudged={nudgedStage === 2}
          onUnlocked={() => {
            triggerBurst(0.1);
            playChime();
            setUnlockedStage((s) => Math.max(s, 3));
            showToast('Walima & Dinner revealed — scroll to final keepsakes!');
          }}
          onScrollNext={() => scrollToPanel('panel-details')}
        />

        {/* CHECKPOINT 4: KEEPSAKE FLIP CARDS */}
        <KeepsakeFlipCards
          visible={unlockedStage >= 3}
          wedding={wedding}
          onToast={showToast}
        />
      </main>

      <div className={`invite-toast ${toastMsg ? 'show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}
