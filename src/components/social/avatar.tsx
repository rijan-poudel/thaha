import { bloomSpec } from "@/lib/avatar";

/**
 * Avatar rendering. A bloom is the generated stand-in (and, via the flag
 * below, can be the default) identity: deterministic per person, pastel,
 * all curves. Photos win whenever they exist and the flag is off — flip
 * BLOOM_FOR_EVERYONE to true to let the generator dress the whole campus.
 */
export const BLOOM_FOR_EVERYONE = true;

/** The generated avatar itself — one seeded SVG, no state, no network. */
export function Bloom({
  seed,
  size = 32,
  className,
}: {
  seed: string;
  size?: number;
  className?: string;
}) {
  const spec = bloomSpec(seed);
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-hidden="true"
      data-bloom={seed}
    >
      <circle cx="24" cy="24" r="24" fill={spec.bg} />
      <path d={spec.blobA} fill={spec.mid} />
      <path d={spec.blobB} fill={spec.accent} opacity="0.55" />
      <circle
        cx={spec.ring.cx}
        cy={spec.ring.cy}
        r={spec.ring.r}
        fill="none"
        stroke={spec.accent}
        strokeWidth="2.4"
      />
      <circle cx={spec.dot.cx} cy={spec.dot.cy} r={spec.dot.r} fill={spec.accent} />
    </svg>
  );
}

/** The one avatar gate every surface renders through: photo when there
 * is one (unless the bloom owns the campus), bloom otherwise. */
export function PersonAvatar({
  seed,
  src,
  alt = "",
  size = 32,
  className,
}: {
  seed: string;
  src?: string;
  alt?: string;
  size?: number;
  className?: string;
}) {
  if (src && !BLOOM_FOR_EVERYONE) {
    return <img className={className} src={src} alt={alt} width={size} height={size} />;
  }
  return <Bloom seed={seed} size={size} className={className} />;
}
