export default function InvitationNotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-[#FAF6F0] px-6 py-12 text-center text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <section className="luxury-card relative z-10 max-w-md px-7 py-10">
        <p className="font-amiri text-2xl font-bold text-[#A6821E]" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <h1 className="font-serif-luxury mt-4 text-3xl font-semibold">
          Invitation Unavailable
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6B5B4E]">
          This wedding invitation link could not be found or has not been published yet. Please
          verify the exact link shared by the family.
        </p>
      </section>
    </main>
  );
}
