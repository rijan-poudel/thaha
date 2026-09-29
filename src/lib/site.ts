// ---------------------------------------------------------------------------
// Canonical origin for the deployment.
//
// ONE source of truth for: metadataBase, robots.txt, sitemap.xml, and the
// redirect origins baked into Supabase auth emails.
//
// Security note: this is deliberately NOT derived from the `Origin` / `Host`
// request headers. Those are attacker-controlled, and feeding them into
// `emailRedirectTo` produces password-reset and email-confirmation links that
// hand an authenticated session to an attacker's domain. Always configure
// NEXT_PUBLIC_SITE_URL in production; the localhost dev fallbacks are only
// reachable when it is unset.
// ---------------------------------------------------------------------------

/** Fallback used only when NEXT_PUBLIC_SITE_URL is unset (build/dev safety). */
const DEV_ORIGIN = "http://localhost:3000";

function normalize(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** The canonical origin, e.g. `https://thaha.np`. Never has a trailing slash. */
export function siteUrl(): string {
  return (
    normalize(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalize(process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : undefined) ??
    normalize(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
    DEV_ORIGIN
  );
}

/** Absolute URL for a site-relative path. Always same-origin, never user input. */
export function absoluteUrl(path = "/"): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return new URL(suffix, siteUrl()).toString();
}

/**
 * Social-card fields for a specific page.
 *
 * Why this exists: Next merges `metadata` shallowly per field, so a page that
 * declares its own `openGraph` inherits *nothing* from the root — not
 * `siteName`, not `locale`, and critically not `images`. The college pages
 * were quietly losing their `og:image` because of that, and og:title was
 * falling back to the site-wide default. Every page that wants a bespoke
 * social card calls this instead, so the image can never be forgotten.
 */
export function socialCard(
  path: string,
  title: string,
  description: string,
): NonNullable<import("next").Metadata["openGraph"]> {
  return {
    type: "website",
    siteName: "thaha",
    locale: "en_US",
    url: path,
    title,
    description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "thaha — evidence-first college discovery for Nepal",
      },
    ],
  };
}

// NOTE: there is deliberately no `isAllowedRedirectOrigin` helper here. The two
// places that need redirect safety use stricter, different mechanisms:
//   - Outbound auth-email redirects are built from `authOrigin()` (= siteUrl(),
//     the configured canonical origin) in lib/auth/actions.ts — never from a
//     request header or user input, so there is nothing to allow-list.
//   - The `?next=` return path is validated inline in app/auth/callback/page.tsx
//     with a same-origin regex that rejects protocol-relative (`//host`) and
//     backslash (`/\host`) forms.
// A single shared allow-list looked reassuring but was never called, so it could
// drift out of sync with the real validation. Better to have no helper than a
// decorative one.
