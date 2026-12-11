'use client';

interface CoachMarkProps {
  text: string;
  gesture: 'tap' | 'rub' | 'swipe';
  dismissed: boolean;
  nudged?: boolean;
}

/** Four Islamic geometric gold-foil corner ornaments for luxury cards. */
export function CornerFiligrees() {
  const corners = ['corner-tl', 'corner-tr', 'corner-bl', 'corner-br'] as const;
  return (
    <>
      {corners.map((cls) => (
        <svg
          key={cls}
          className={`corner-filigree ${cls}`}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 4H46C30 10 10 30 4 46V4Z" stroke="#D4AF37" strokeWidth="1.5" />
          <path d="M10 10H32C22 14 14 22 10 32V10Z" stroke="#D4AF37" strokeWidth="1" opacity="0.7" />
          <circle cx="14" cy="14" r="2.2" fill="#D4AF37" />
        </svg>
      ))}
    </>
  );
}

/** Compact floating frosted-ivory coach pill (<15% screen height) with ghost-finger SVG. */
export function CoachMark({ text, gesture, dismissed, nudged }: CoachMarkProps) {
  const animClass =
    gesture === 'tap' ? 'anim-tap' : gesture === 'rub' ? 'anim-rub' : 'anim-swipe';

  return (
    <div
      className={`coach-mark ${dismissed ? 'dismissed' : ''} ${nudged ? 'nudge' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="relative inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#F3E5AB]/35">
        <svg
          className={`h-4 w-4 text-[#A6821E] ${animClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 11V6a2 2 0 1 1 4 0v5" />
          <path d="M13 10a2 2 0 1 1 4 0v4" />
          <path d="M17 12a2 2 0 1 1 3 0v3c0 4-3 7-7 7h-1c-3 0-5-2-6-5l-1.5-4a1.5 1.5 0 0 1 2.7-1.2L9 14" />
        </svg>
      </span>
      <span>{text}</span>
    </div>
  );
}
