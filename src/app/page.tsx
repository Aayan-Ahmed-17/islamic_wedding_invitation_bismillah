import { Sparkles } from 'lucide-react';

export default function HomePage() {
  const brandName = process.env.NEXT_PUBLIC_BRAND_NAME || 'Noor & Nikah';

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#FAF6F0] px-6 py-16 text-center text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 50% 32%, rgba(244, 194, 194, 0.35), transparent 55%), radial-gradient(circle at 80% 80%, rgba(212, 175, 55, 0.16), transparent 48%)',
        }}
      />

      <section className="luxury-card relative z-10 max-w-md px-7 py-10">
        <p className="font-amiri text-2xl font-bold text-[#A6821E]" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.26em] text-[#6B5B4E]">
          {brandName}
        </p>

        <div className="divider-ornament my-5">
          <Sparkles className="h-4 w-4 text-[#D4AF37]" />
        </div>

        <h1 className="font-serif-luxury text-3xl font-semibold text-[#352A22]">
          Bespoke 3D Muslim Wedding Invitations
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6B5B4E]">
          If you received a wedding invitation link from a family, please open the exact
          <span className="mx-1 rounded bg-[#F2EAE0] px-1.5 py-0.5 font-mono text-xs text-[#A6821E]">
            /i/couple-name
          </span>
          URL shared with you.
        </p>

        <div className="mt-6 rounded-xl border border-[#D4AF37]/35 bg-[#FAF6F0]/80 px-4 py-3 text-xs text-[#6B5B4E]">
          Warm Cotton Ivory &bull; Champagne Gold Foil &bull; Blush Silk Keepsakes
        </div>
      </section>
    </main>
  );
}
