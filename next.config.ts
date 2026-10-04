import type { NextConfig } from "next";

// The Content-Security-Policy moved to the middleware (src/middleware.ts +
// src/lib/security/csp.ts): a static header forced `script-src 'unsafe-inline'`,
// which let any injected inline script run. The middleware issues a per-request
// nonce so only the app's own inline scripts execute. These headers stay here
// because they are static and apply to every response, assets included.

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["*.monkeycode-ai.live"],

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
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
