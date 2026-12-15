import { Sparkles } from 'lucide-react';
import type { ExpiredEventPublic } from '@/lib/event-types';
import { formatEventCoupleNames } from '@/lib/event-utils';

interface MehfilExpiredKeepsakeProps {
  data: ExpiredEventPublic;
}

/** Serene Warm Ivory & Champagne Gold keepsake screen rendered when a Mehfil link expires. */
export default function MehfilExpiredKeepsake({ data }: MehfilExpiredKeepsakeProps) {
  const coupleNames = formatEventCoupleNames(data.bride_name, data.groom_name);
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#FAF6F0] px-5 py-12 text-center text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(212, 175, 55, 0.16), transparent 55%), radial-gradient(circle at 50% 80%, rgba(15, 41, 34, 0.08), transparent 55%)',
        }}
      />

      <section className="luxury-card relative z-10 max-w-md px-7 py-10">
        <p className="font-amiri text-4xl font-bold text-[#A6821E]" dir="rtl">
          الْحَمْدُ لِلَّهِ
        </p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6B5B4E]">
          Alhamdulillah
        </p>

        <div className="divider-ornament my-5">
          <Sparkles className="h-4 w-4 text-[#D4AF37]" />
        </div>

        <h1 className="font-serif-luxury gold-gradient-text text-3xl font-semibold">
          {data.event_title}
        </h1>
        {coupleNames ? (
          <p className="font-serif-luxury mt-1 text-lg font-semibold text-[#0F2922]">
            {coupleNames}
          </p>
        ) : null}
        <p className="font-serif-luxury mt-2 text-xs font-medium tracking-wide text-[#0F2922]">
          {data.display_date} &bull; {data.hijri_date}
        </p>

        <p className="font-serif-luxury mt-5 text-lg italic leading-relaxed text-[#352A22]">
          &ldquo;This blessed gathering has concluded. JazakAllah Khair for your presence and
          prayers.&rdquo;
        </p>

        <div className="mt-6 rounded-2xl border border-[#D4AF37]/35 bg-[#0F2922]/5 px-4 py-4">
          <p className="font-amiri text-xl text-[#A6821E]" dir="rtl">
            رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ
          </p>
          <p className="font-serif-luxury mt-2 text-sm italic text-[#6B5B4E]">
            May Allah accept every Durood, Naat, and prayer offered in this gathering. Ameen.
          </p>
        </div>
      </section>
    </main>
  );
}
