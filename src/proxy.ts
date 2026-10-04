import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { buildCsp, generateNonce } from "@/lib/security/csp";

export async function proxy(request: NextRequest) {
  // Fresh nonce per request; the CSP goes on the REQUEST headers so Next.js
  // stamps its own scripts during SSR, and on the RESPONSE so the browser
  // enforces it. Inline scripts need the nonce explicitly (see layout.tsx).
  const nonce = generateNonce();
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = await updateSession(request, requestHeaders);
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

// Session refresh only — never authorization. Static assets are skipped so we
// don't rewrite cookies for them. (Proxy always runs on the Node.js runtime.)
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
