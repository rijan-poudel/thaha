import type { NextConfig } from "next";

// CSP stays strict. The one deliberate addition vs a plain content site:
// tesseract.js loads its worker, wasm core and language data from public CDNs
// so the ID scan can run entirely in the browser (nothing is ever uploaded).
//   * cdn.jsdelivr.net          — worker script + wasm core
//   * tessdata.projectnaptha.com — trained language data (GET only)
// 'wasm-unsafe-eval' is required by the wasm engine; it grants no JS eval.

const supabaseOrigins = [
  "https://*.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
]
  .filter((o): o is string => Boolean(o))
  .join(" ");

const OCR_ORIGINS = ["https://cdn.jsdelivr.net", "https://tessdata.projectnaptha.com"];

function buildCsp(): string {
  const isDev = process.env.NODE_ENV === "development";

  const connect = ["'self'", ...OCR_ORIGINS, supabaseOrigins];
  if (isDev) {
    connect.push("ws://localhost:*", "ws://127.0.0.1:*", "http://localhost:*", "http://127.0.0.1:*");
  }

  const img = ["'self'", "data:", "blob:"];

  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img.join(" ")}`,
    "font-src 'self' data:",
    `connect-src ${connect.filter(Boolean).join(" ")}`,
    "worker-src 'self' blob: https://cdn.jsdelivr.net",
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
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
