import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/layout/site-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { THEME_KEY, themeScript } from "@/components/layout/theme-script";
import { siteUrl } from "@/lib/site";
import { assertDataIntegrity } from "@/lib/data/integrity";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  // Named --font-mono-family, NOT --font-mono: globals.css needs its own
  // `--font-mono` token to point at this without becoming self-referential.
  variable: "--font-mono-family",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const TITLE = "thaha — know what a college is actually like";
const DESCRIPTION =
  "Real student experiences, program-level data, and evidence-backed summaries for colleges in Nepal. Know before you join.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: TITLE,
    // Sub-pages supply a bare title ("Compare — side by side"). Pages must NOT
    // append "— thaha" themselves or the template produces "— thaha · thaha".
    template: "%s · thaha",
  },
  description: DESCRIPTION,
  applicationName: "thaha",
  authors: [{ name: "thaha" }],
  creator: "thaha",
  category: "education",
  // No root-level `alternates.canonical` and no `openGraph.url`. A hardcoded
  // "/" here is inherited by every child that doesn't override it, so utility
  // pages (/sign-in, /contribute, /search…) were all advertising the homepage as
  // their canonical and their og:url. With only `metadataBase` set, Next
  // derives the correct canonical and og:url per route.
  openGraph: {
    type: "website",
    siteName: "thaha",
    locale: "en_US",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "thaha — evidence-first college discovery for Nepal" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // A user who cannot pinch-zoom is locked out of the site. The theme colour
  // follows the active theme so the mobile browser chrome matches.
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1ede3" },
    { media: "(prefers-color-scheme: dark)", color: "#100d09" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Runs once per process while the tree renders. Because the root layout is a
  // server component, `next build` executes this during prerender — a seed
  // fixture with a dangling college/program/thread reference fails the build
  // instead of quietly rendering a blank label.
  assertDataIntegrity();

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/*
          Applies the stored theme before first paint. Without this the page
          renders light and then flips after hydration — a full-page flash on
          every navigation for every dark-mode user.
        */}
        <script dangerouslySetInnerHTML={{ __html: themeScript(THEME_KEY) }} />
      </head>
      <body className="grain flex min-h-screen flex-col bg-paper text-ink dark:bg-night dark:text-cream">
        {/* 
          DIRECTION CONTRACT
          THESIS: Student-sourced college intelligence free of consultancy fluff, replacing corporate brochures with punchy zine truth and effortless discovery.
          OWN-WORLD: Editorial Wit & Zine palette of tactile paper neutrals, signal vermilion, tape badges, stamp highlights, and comic margin notes.
          STORY: Students discover raw campus realities, compare real fees and vibe checks, and drop reviews effortlessly through a tactile step flow.
          FIRST VIEWPORT: Bold zine headline with animated rotating reality checks, quick campus discovery pills, and an instant search bar.
          FORM: Editorial Wit & Zine with Interactive Step Review Flow (Seed: code-led-thaha-2026).
          FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
        */}
        <a href="#main" className="skip-link rounded-sm bg-ink px-4 py-2 font-mono text-[0.7rem] uppercase tracking-widest text-paper dark:bg-cream dark:text-night">
          Skip to content
        </a>
        <SiteNav />
        <div id="main" className="flex-1">
          {children}
        </div>
        <SiteFooter />
        <MobileNav />
      </body>
    </html>
  );
}
