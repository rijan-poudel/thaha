import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif, Syne } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/layout/site-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { THEME_KEY, themeScript } from "@/components/layout/theme-script";
import { siteUrl } from "@/lib/site";
import { assertDataIntegrity } from "@/lib/data/integrity";

const ozik = Syne({
  variable: "--font-ozik",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const aeonik = Geist({
  variable: "--font-aeonik",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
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
    template: "%s · thaha",
  },
  description: DESCRIPTION,
  applicationName: "thaha",
  authors: [{ name: "thaha" }],
  creator: "thaha",
  category: "education",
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
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#122314" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  assertDataIntegrity();

  return (
    <html
      lang="en"
      className={`${ozik.variable} ${aeonik.variable} ${instrument.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript(THEME_KEY) }} />
      </head>
      <body className="grain flex min-h-screen flex-col bg-paper text-ink dark:bg-night dark:text-cream">
        <a href="#main" className="skip-link rounded-[8px] bg-onyx-olive px-4 py-2 text-[0.75rem] font-medium tracking-wide text-pure-white">
          Skip to content
        </a>
        <SiteNav />
        <div id="main" className="flex-1 pt-20">
          {children}
        </div>
        <SiteFooter />
        <MobileNav />
      </body>
    </html>
  );
}
