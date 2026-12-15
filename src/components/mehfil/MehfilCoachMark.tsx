'use client';

export type MehfilGestureType =
  | 'tap'
  | 'hold'
  | 'scratch'
  | 'flip'
  | 'drag-down';

interface MehfilCoachMarkProps {
  text?: string;
  gesture: MehfilGestureType;
  dismissed?: boolean;
  className?: string;
}

/** Direct on-target pointer hand + pulsing click ripple (no capsule/pill). */
export default function MehfilCoachMark({
  text,
  gesture,
  dismissed = false,
  className = '',
}: MehfilCoachMarkProps) {
  if (dismissed) return null;

  const animClass =
    gesture === 'hold'
      ? 'anim-hold'
      : gesture === 'scratch'
        ? 'anim-scratch'
        : gesture === 'drag-down'
          ? 'anim-pull'
          : 'anim-tap';

  return (
    <span
      aria-hidden="true"
      title={text}
      className={`pointer-events-none relative inline-flex items-center justify-center select-none ${className}`}
    >
      {/* Pulsing Golden Click/Tap Target Ring at the fingertip */}
      <span
        className="absolute -left-2 -top-2 h-7 w-7 rounded-full border-2 border-[#F3E5AB]"
        style={{ animation: 'goldRingPulse 1.6s cubic-bezier(0.2, 0.7, 0.3, 1) infinite' }}
      />
      <span
        className="absolute -left-1 -top-1 h-5 w-5 rounded-full bg-[#D4AF37]/35 blur-[2px]"
      />

      {/* Crisp Ivory + Deep Emerald Hand Pointer SVG */}
      <svg
        className={`h-9 w-9 drop-shadow-[0_4px_10px_rgba(15,41,34,0.45)] ${animClass}`}
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="M12.5 5.5a2 2 0 0 1 4 0v9.2l1.6-.6a2 2 0 0 1 2.6 1.2l.2.5 1.5-.3a2 2 0 0 1 2.4 1.9v.5l1 .2a2 2 0 0 1 1.6 2v2.4c0 4.4-3.2 7.5-7.6 7.5h-2.1c-3.1 0-5.4-1.6-6.9-4.5l-3.1-5.8a1.9 1.9 0 0 1 3.1-2.1l1.7 1.8V5.5Z"
          fill="#FFFDF9"
          stroke="#0F2922"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="14.5" cy="5.5" r="1.4" fill="#D4AF37" />
      </svg>
    </span>
  );
}
