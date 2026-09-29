import { MicroLabel } from "@/components/design/primitives";
import type { SourceRef } from "@/lib/data/types";

const KIND_LABEL: Record<SourceRef["kind"], string> = {
  official: "official",
  announcement: "announcement",
  press: "press",
  reddit: "forum",
  video: "video",
};

/**
 * The official/public sources behind this college's claims. Rendered on the
 * timeline page so that a claim's `refIds` have somewhere real to land — the
 * evidence panel deep-links to `#<sourceId>` here.
 */
export function Sources({ sources }: { sources: SourceRef[] }) {
  if (!sources.length) return null;

  return (
    <section id="sources" className="mt-14 scroll-mt-28">
      <MicroLabel tone="ink">
        <span aria-hidden className="mr-1.5">
          ✳
        </span>
        sources on file
      </MicroLabel>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mut dark:text-cream-2">
        Documents and announcements this college&apos;s record is built on. Where a
        URL exists, it is linked; where it doesn&apos;t, the note describes what
        was seen and when.
      </p>

      <ul className="mt-6 space-y-4">
        {sources.map((s) => (
          <li
            key={s.id}
            id={s.id}
            className="scroll-mt-28 border-l-2 border-line pl-4 dark:border-white/15"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="microlabel text-signal">{KIND_LABEL[s.kind]}</span>
              <span className="font-mono text-[0.62rem] tracking-wide text-mut">
                published {s.published} · retrieved {s.retrieved}
              </span>
            </div>
            <p className="mt-1 text-[1.02rem] font-semibold leading-snug text-ink dark:text-cream">
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-dotted underline-offset-4 hover:text-signal"
                >
                  {s.title} ↗
                </a>
              ) : (
                s.title
              )}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-mut dark:text-cream-2">
              “{s.snippet}”
            </p>
            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-widest text-mut">
              {s.note}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
