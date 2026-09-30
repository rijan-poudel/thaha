import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-[#211e1a] text-[#f2ede6] print:hidden">
      <div className="mx-auto max-w-[1140px] px-4 pb-10 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent font-deva text-[1.35rem] font-bold leading-none text-[#1c1916]">
              थ
            </span>
            <p className="text-[2rem] font-extrabold tracking-[-0.02em]">
              thaha<span className="text-accent">*</span>
            </p>
          </div>
          <p className="meta max-w-[260px] text-right !text-[#b3aca1]">
            <span className="text-accent">*</span> थाहा (n.) — to know. the thing brochures
            were never going to give you.
          </p>
        </div>

        <div className="mt-12 grid gap-10 border-t border-white/15 pt-8 sm:grid-cols-3">
          <div>
            <p className="meta mb-3 !text-[#ff9c6b]">The wall</p>
            <ul className="space-y-2 text-[0.95rem]">
              <li><Link href="/colleges" className="no-underline hover:text-accent">Every college wall</Link></li>
              <li><Link href="/verify" className="no-underline hover:text-accent">Get verified</Link></li>
              <li><Link href="/manifesto" className="no-underline hover:text-accent">Manifesto</Link></li>
            </ul>
          </div>
          <div>
            <p className="meta mb-3 !text-[#ff9c6b]">The promise</p>
            <ul className="space-y-2 text-[0.95rem]">
              <li><Link href="/privacy" className="no-underline hover:text-accent">What we collect (almost nothing)</Link></li>
              <li className="text-[#b3aca1]">No accounts. No names. No ads.</li>
              <li className="text-[#b3aca1]">Your ID never leaves your device.</li>
            </ul>
          </div>
          <div>
            <p className="meta mb-3 !text-[#ff9c6b]">The fine print</p>
            <p className="text-[0.9rem] leading-relaxed text-[#b3aca1]">
              Demo build: the eight colleges and every scream on their walls are fiction,
              written to show the voice. Real walls start blank.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5">
          <p className="meta !text-[#b3aca1]">free forever — run by nobody, paid for by nobody</p>
          <p className="meta !text-[#b3aca1]">© 2026 thaha — built to be harmless</p>
        </div>
      </div>
    </footer>
  );
}
