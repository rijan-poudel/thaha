import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { siteUrl } from "@/lib/site";

const TITLE = "Campus Nepal — the campus is online.";
const DESCRIPTION =
  "Reviews and advice from Nepali college students — what to do, what to avoid, and why. The campus is online.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: TITLE,
    template: "%s · Campus Nepal",
  },
  description: DESCRIPTION,
  applicationName: "Campus Nepal",
  authors: [{ name: "Campus Nepal" }],
  creator: "Campus Nepal",
  category: "social",
  openGraph: {
    type: "website",
    siteName: "Campus Nepal",
    locale: "en_US",
    title: TITLE,
    description: DESCRIPTION,
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0d" },
  ],
};

/**
 * The root layout owns only what is truly global: the paper canvas, the
 * system type stack and metadata. Route groups own their shells.
 *
 * Dynamic rendering is required, not optional: the CSP in src/proxy.ts issues
 * a per-request nonce that Next stamps onto its own script tags during SSR —
 * statically prerendered HTML can't carry a fresh nonce, hydration dies and
 * the framer-motion feeds stay invisible at opacity 0.
 */
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The nonce the proxy stamps on request headers — inline scripts need it
  // explicitly under the CSP.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // Pre-paint theme bootstrap: stored choice, else the system preference.
  // Runs before first paint so dark users never see a light flash.
  const themeBootstrap = `(function(){try{var raw=localStorage.getItem("thaha:theme");var m=raw?JSON.parse(raw):null;if(m!=="dark"&&m!=="light"){m=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=m;}catch(e){}})();`;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body>
        <a href="#main" className="skipLink">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
