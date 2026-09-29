import type { NextConfig } from "next";

// CSP is intentionally strict in production. Two deliberately separate policy
// shapes:
//   * production — tight; only self + self-hosted fonts/images + supabase.
//   * development — strictly additive: HMR WebSocket + localhost for tooling.
// We never weaken general directives (no unsafe-eval, no *-src *) to fix one
// issue; instead the specific origin is added.

const supabaseOrigins = [
  "https://*.supabase.co", // API + storage + realtime
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? null, // exact project origin when known
]
  .filter((o): o is string => Boolean(o))
  .join(" ");

function buildCsp(): string {
  const isDev = process.env.NODE_ENV === "development";

  // connections: self + supabase; dev adds HMR websockets on localhost.
  const connect = ["'self'", supabaseOrigins];
  if (isDev) {
    connect.push("ws://localhost:*", "ws://127.0.0.1:*", "http://localhost:*", "http://127.0.0.1:*");
  }

  const img = ["'self'", "data:", "blob:", "https://*.supabase.co"];

  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'", // Next runtime (no unsafe-eval)
    "style-src 'self' 'unsafe-inline'", // inlined/`style` attributes (motion)
    `img-src ${img.join(" ")}`,
    "font-src 'self' data:",
    `connect-src ${connect.join(" ")}`,
    `object-src 'none'`,
    `frame-ancestors 'none'`,
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
}

const csp = buildCsp();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["*.monkeycode-ai.live"],

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
};

export default nextConfig;