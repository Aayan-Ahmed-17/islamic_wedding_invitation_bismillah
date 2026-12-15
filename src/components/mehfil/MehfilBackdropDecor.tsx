'use client';

/** Rich layered Islamic architectural & spiritual backdrop decor for Mehfil-e-Naat cards. */
export default function MehfilBackdropDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
      {/* Rich Warm Ivory + Emerald & Champagne Gold Ambient Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(212, 175, 55, 0.2) 0%, transparent 48%), radial-gradient(circle at 12% 72%, rgba(15, 41, 34, 0.14) 0%, transparent 45%), radial-gradient(circle at 88% 82%, rgba(212, 175, 55, 0.18) 0%, transparent 46%), linear-gradient(180deg, #FBF7F1 0%, #F4ECDF 48%, #ECE1CF 100%)',
        }}
      />

      {/* Subtle Islamic Girih Geometric Tessellation Pattern */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="girih-tile" width="96" height="96" patternUnits="userSpaceOnUse">
            <path
              d="M48 4 L92 48 L48 92 L4 48 Z"
              fill="none"
              stroke="#A6821E"
              strokeWidth="1"
            />
            <rect
              x="22"
              y="22"
              width="52"
              height="52"
              fill="none"
              stroke="#0F2922"
              strokeWidth="0.8"
            />
            <circle cx="48" cy="48" r="14" fill="none" stroke="#A6821E" strokeWidth="0.9" />
            <circle cx="48" cy="48" r="3" fill="#D4AF37" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#girih-tile)" />
      </svg>

      {/* Ornate Golden Arch Frame Border */}
      <div className="absolute inset-3 rounded-t-[120px] rounded-b-3xl border border-[#D4AF37]/30 sm:inset-5" />
      <div className="absolute inset-4 rounded-t-[114px] rounded-b-2xl border border-[#0F2922]/10 sm:inset-6" />

      {/* Hanging Golden Fanoos Lanterns (Top Left & Top Right) */}
      <svg
        className="absolute left-4 top-12 h-28 w-12 opacity-65 sm:left-10 sm:h-36 sm:w-14"
        viewBox="0 0 60 150"
        fill="none"
        style={{ animation: 'sealFloat 4.6s ease-in-out infinite' }}
      >
        <line x1="30" y1="0" x2="30" y2="34" stroke="#A6821E" strokeWidth="1.5" />
        <path d="M22 34 H38 L44 50 L30 58 L16 50 Z" fill="#0F2922" stroke="#D4AF37" strokeWidth="1.4" />
        <path d="M16 50 L30 58 L44 50 L46 92 L30 112 L14 92 Z" fill="url(#lanternGlow)" stroke="#D4AF37" strokeWidth="1.5" />
        <line x1="30" y1="58" x2="30" y2="112" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="30" cy="82" r="5" fill="#FFF3BE" opacity="0.85" />
        <path d="M24 112 L30 128 L36 112" stroke="#A6821E" strokeWidth="1.4" />
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFF6CC" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#D4AF37" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0F2922" stopOpacity="0.85" />
          </radialGradient>
        </defs>
      </svg>

      <svg
        className="absolute right-4 top-14 h-24 w-11 opacity-60 sm:right-10 sm:h-32 sm:w-12"
        viewBox="0 0 60 150"
        fill="none"
        style={{ animation: 'sealFloat 5.2s ease-in-out infinite 0.8s' }}
      >
        <line x1="30" y1="0" x2="30" y2="34" stroke="#A6821E" strokeWidth="1.5" />
        <path d="M22 34 H38 L44 50 L30 58 L16 50 Z" fill="#0F2922" stroke="#D4AF37" strokeWidth="1.4" />
        <path d="M16 50 L30 58 L44 50 L46 92 L30 112 L14 92 Z" fill="url(#lanternGlow2)" stroke="#D4AF37" strokeWidth="1.5" />
        <line x1="30" y1="58" x2="30" y2="112" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="30" cy="82" r="5" fill="#FFF3BE" opacity="0.85" />
        <path d="M24 112 L30 128 L36 112" stroke="#A6821E" strokeWidth="1.4" />
        <defs>
          <radialGradient id="lanternGlow2" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFF6CC" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#D4AF37" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0F2922" stopOpacity="0.85" />
          </radialGradient>
        </defs>
      </svg>

      {/* Atmospheric Arabic Dhikr Watermarks */}
      <div className="dhikr-mark" style={{ top: '20%', left: '5%', fontSize: '2.1rem', opacity: 0.14 }}>
        صلّى الله عليه وسلّم<span>Sallallahu Alaihi Wasallam</span>
      </div>
      <div className="dhikr-mark" style={{ top: '46%', right: '5%', fontSize: '2.3rem', opacity: 0.14 }}>
        الحمد لله<span>Alhamdulillah</span>
      </div>
      <div className="dhikr-mark" style={{ bottom: '18%', left: '7%', fontSize: '2.1rem', opacity: 0.14 }}>
        سبحان الله<span>SubhanAllah</span>
      </div>
      <div className="dhikr-mark" style={{ bottom: '8%', right: '8%', fontSize: '2rem', opacity: 0.14 }}>
        ما شاء الله<span>MashaAllah</span>
      </div>
    </div>
  );
}
