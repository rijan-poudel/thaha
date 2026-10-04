// ---------------------------------------------------------------------------
// Content-Security-Policy builder — called from the middleware (proxy) with a
// fresh per-request nonce.
//
// The old static policy shipped `script-src 'unsafe-inline'`, which let any
// injected inline script run — negating the CSP's XSS value. Now: inline
// scripts execute only with the request's nonce (Next.js parses this header
// during SSR and stamps its own scripts; the theme bootstrap in layout.tsx
// receives the nonce explicitly), and 'strict-dynamic' lets the nonce'd
// entry script load Next's chunks. Dynamic rendering is required for
// nonces — every route already is (locale cookie in the root layout).
//
// `style-src 'unsafe-inline'` stays deliberately: the motion library toggles
// CSS through the DOM and several surfaces rely on inline style attributes;
// style injection is a far weaker attack vector than script injection.
// ---------------------------------------------------------------------------
import { getSupabaseConfig } from "@/lib/env";

export function generateNonce(): string {
  // Middleware runs on the nodejs runtime (see src/middleware.ts config).
  return Buffer.from(crypto.randomUUID()).toString("base64");
}

export function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";

  // connections: self + supabase; dev adds HMR websockets on localhost.
  const config = getSupabaseConfig("publishable");
  const supabaseOrigins = [
    "https://*.supabase.co",
    config?.url ?? null, // exact project origin when known
  ]
    .filter((o): o is string => Boolean(o))
    .join(" ");

  const connect = ["'self'", supabaseOrigins];
  if (isDev) {
    connect.push("ws://localhost:*", "ws://127.0.0.1:*", "http://localhost:*", "http://127.0.0.1:*");
  }

  const img = ["'self'", "data:", "blob:", "https://*.supabase.co"];

  return [
    "default-src 'self'",
    // 'self' is ignored under 'strict-dynamic' by modern browsers but kept as
    // a fallback for old ones; 'unsafe-eval' exists for React dev tooling only.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img.join(" ")}`,
    "font-src 'self' data:",
    `connect-src ${connect.join(" ")}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
}
