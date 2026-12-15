'use client';

export type MehfilGestureType =
  | 'tap'
  | 'hold'
  | 'swipe-up'
  | 'scratch'
  | 'flip'
  | 'drag-down'
  | 'pinch';

interface MehfilCoachMarkProps {
  text: string;
  gesture: MehfilGestureType;
  dismissed?: boolean;
}

/** Compact frosted-ivory floating coach pill (<12% viewport height) with gesture-matched SVG. */
export default function MehfilCoachMark({
  text,
  gesture,
  dismissed = false,
}: MehfilCoachMarkProps) {
  const animStyle =
    gesture === 'swipe-up'
      ? 'animate-bounce'
      : gesture === 'drag-down'
        ? 'animate-bounce'
        : gesture === 'hold'
          ? 'animate-pulse'
          : gesture === 'scratch'
            ? 'anim-rub'
            : gesture === 'pinch'
              ? 'animate-pulse'
              : 'anim-tap';

  return (
    <div
      className={`pointer-events-none inline-flex max-h-[10dvh] items-center gap-2 rounded-full border border-[#D4AF37]/70 bg-[#FAF6F0]/92 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#0F2922] shadow-lg backdrop-blur-md transition-all duration-300 ${
        dismissed ? 'scale-95 opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
    >
      <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#F3E5AB]/45 text-[#A6821E]">
        {gesture === 'pinch' ? (
          <svg
            className={`h-3.5 w-3.5 ${animStyle}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 3h6v6" />
            <path d="M9 21H3v-6" />
            <path d="M21 3l-7 7" />
            <path d="M3 21l7-7" />
          </svg>
        ) : gesture === 'swipe-up' ? (
          <svg
            className={`h-3.5 w-3.5 ${animStyle}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
        ) : gesture === 'drag-down' ? (
          <svg
            className={`h-3.5 w-3.5 ${animStyle}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
          </svg>
        ) : (
          <svg
            className={`h-3.5 w-3.5 ${animStyle}`}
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
        )}
      </span>
      <span className="whitespace-nowrap">{text}</span>
    </div>
  );
}
