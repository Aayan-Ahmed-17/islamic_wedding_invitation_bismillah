import { Sparkles } from 'lucide-react';
import type { ExpiredWeddingPublic } from '@/lib/types';

interface ExpiredKeepsakeProps {
  data: ExpiredWeddingPublic;
}

/** Graceful Ivory & Champagne Gold keepsake UI rendered when an invitation has expired. */
export default function ExpiredKeepsake({ data }: ExpiredKeepsakeProps) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#FAF6F0] px-5 py-12 text-center text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <div
        className="pointer-events-none fixed inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(244, 194, 194, 0.28), transparent 56%), radial-gradient(circle at 50% 76%, rgba(212, 175, 55, 0.16), transparent 52%)',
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
          {data.bride_name} &amp; {data.groom_name}
        </h1>

        <p className="mt-2 text-xs font-medium tracking-wide text-[#A6821E]">
          {data.display_date} &bull; {data.hijri_date}
        </p>

        <p className="mt-5 font-serif-luxury text-lg italic leading-relaxed text-[#352A22]">
          &ldquo;This celebration has concluded. Thank you for your prayers, love, and warm wishes
          for {data.bride_name} &amp; {data.groom_name}.&rdquo;
        </p>

        <div className="mt-6 rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#F4C2C2]/20 to-[#D4AF37]/10 px-4 py-4">
          <p className="font-amiri text-xl text-[#A6821E]" dir="rtl">
            بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
          </p>
          <p className="mt-2 font-serif-luxury text-sm italic leading-relaxed text-[#6B5B4E]">
            May Allah bless their union forever, surround their home with mercy and tranquility, and
            accept every prayer offered on their behalf. Ameen.
          </p>
        </div>
      </section>
    </main>
  );
}
