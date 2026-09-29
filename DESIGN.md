---
name: thaha
description: Evidence-first student intelligence platform for Nepal — Editorial Wit & Zine
colors:
  paper: "#f1ede3"
  paper-2: "#e9e4d7"
  surface: "#f8f5ee"
  ink: "#1a1510"
  ink-2: "#403a30"
  mut: "#665e50"
  line: "#d8d1c0"
  line-2: "#c9c1ac"
  hair: "#e3ddcc"
  signal: "#b8330e"
  signal-bright: "#e8421a"
  signal-deep: "#8f2408"
  signal-soft: "#f7d9cd"
  good: "#22663e"
  good-bright: "#2e7d4f"
  bad: "#a82d19"
  mixed: "#6f561f"
  night: "#100d09"
  night-2: "#171310"
  cream: "#ece5d8"
  cream-2: "#b9b0a0"
typography:
  display:
    fontFamily: "var(--font-archivo), system-ui, sans-serif"
    fontWeight: 800
    letterSpacing: "-0.015em"
  serif:
    fontFamily: "var(--font-instrument), Georgia, serif"
    fontStyle: "italic"
  mono:
    fontFamily: "var(--font-jetbrains), ui-monospace, monospace"
    letterSpacing: "0.12em"
rounded:
  xs: "3px"
  sm: "6px"
  md: "10px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "10px 24px"
  badge-stamp:
    rounded: "{rounded.xs}"
    padding: "3px 8px"
---

# Design System · thaha

## Overview
*thaha* (नेपाली: "to know") embodies an **Editorial Wit & Zine** visual world — combining independent investigative student journalism with punchy, tactile zine vitality. It deliberately rejects bureaucratic brochure templates, consultancy fluff, and sterile SaaS dashboards. Every view carries authentic student voice, verified proof badges, tactile review cards, and effortless wayfinding.

## Colors
- **Paper & Ink Neutrals (Light)**: Warm editorial base tones (`--color-paper` `#f1ede3`, `--color-surface` `#f8f5ee`, `--color-ink` `#1a1510`).
- **Signature Signal (Vermilion)**: `--color-signal` (`#b8330e`) for callouts, hot-takes, and review actions; `--color-signal-bright` (`#e8421a`) for visual flair.
- **Sentiment Spectrum**: Ground truth is colour-coded: `--color-good` (`#22663e`) for verified truths/strengths, `--color-mixed` (`#6f561f`) for nuanced takes, and `--color-bad` (`#a82d19`) for warnings/flaws.
- **Night Mode**: Deep warm graphite (`#100d09` / `#171310`) with cream type (`#ece5d8`) ensuring strict 4.5:1 contrast compliance.

## Typography
- **Display**: Archivo (Extra bold, uppercase, tight tracking, tight leading). Delivers punchy editorial headlines.
- **Annotation & Voice**: Instrument Serif (Italic). Used for margin notes, witty student asides, and "Wish I knew" quotes.
- **Data & Micro-labels**: JetBrains Mono. Used for dimension tags, timestamps, verification badges, and statistical indices.

## Layout
- **Rhythm & Grid**: 7xl container with responsive horizontal padding (`px-4 sm:px-6`).
- **Zine Split**: Asymmetrical editorial compositions pairing narrative student dispatches with compact ledgers and sidebar proof.
- **Interactive Step Wizard**: Multi-step card wizard with sticky live card preview on desktop and responsive swipe/flow on mobile.

## Elevation & Depth
- **Tactile Zine Elevation**: Physical paper cards with hairlines (`border-line`) and subtle lift (`--shadow-lift`).
- **Tape & Stamp Accents**: Translucent washi-tape corners (`.tape-strip`) and tactile pressed stamps (`.stamp-badge`).
- **Micro-motion**: Smooth deceleration transitions (`--ease-out-expo`), never bouncy elastic easing.

## Shapes
- **Stamps & Badges**: 3px sharp radius (`--radius-xs`) with bold borders and offset drop-shadow.
- **Cards & Inputs**: 6px-10px radius (`--radius-sm`, `--radius-md`).
- **Pills & Chips**: Rounded pill (`--radius-pill`) for filter tags, sentiment buttons, and primary actions.

## Components
- **ContributeStepFlow**: 4-step interactive review wizard featuring college search autocomplete, dimension mood buttons, tea badge chips, and real-time live review card preview.
- **CampusVibeRadar**: Witty student hot-take cards with filter tabs, dimension mini-signals, and instant review invitations.
- **SiteNav & MobileNav**: Floating zine header with live Nepal badge, `⌘K` search, and an elevated "+ Spill Review" button.
- **SearchPalette**: Omnipresent instant search supporting keyboard shortcuts, filtered queries, and quick suggestion pills.

## Do's and Don'ts
- **DO** write in authentic student voice: punchy, honest, humorous, and cited.
- **DO** give instant feedback on review composition with the live review card.
- **DO** maintain strict semantic accessibility, visible focus rings, and reduced-motion fallbacks.
- **DON'T** use corporate consulting language, sales brochure adjectives, or pay-to-win star ratings.
- **DON'T** use side-tab colored borders (`border-l-2`) or bouncy elastic animations.
