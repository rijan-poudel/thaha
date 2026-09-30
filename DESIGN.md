---
name: thaha
description: The wall where Nepali students tell the truth — "Soft Loud", warm rounded chrome carrying loud, specific student voice.
colors:
  paper: "#FAF7F2"
  card: "#FFFFFF"
  paper-dim: "#F1ECE3"
  ink: "#26231F"
  soft-ink: "#6B655C"
  tangerine: "#E8531A"
  tangerine-hover: "#D2480E"
  tangerine-deep: "#C24209"
  tangerine-wash: "rgba(232, 83, 26, 0.14)"
  danger: "#B3341C"
  midnight: "#1C1916"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 6.2vw, 4.9rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.032em"
  headline:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 4.2vw, 3rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.028em"
  title:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "clamp(1.4rem, 2.6vw, 1.85rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.028em"
  body:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "0.84rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.tangerine}"
    textColor: "{colors.midnight}"
    typography: "700 1rem 'Bricolage Grotesque', system-ui, sans-serif"
    rounded: "{rounded.pill}"
    padding: "0.75rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.tangerine-hover}"
  button-ghost:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "700 1rem 'Bricolage Grotesque', system-ui, sans-serif"
    rounded: "{rounded.pill}"
    padding: "0.75rem 1.5rem"
  chip:
    backgroundColor: "{colors.paper-dim}"
    textColor: "{colors.ink}"
    typography: "600 0.78rem 'Bricolage Grotesque', system-ui, sans-serif"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.75rem"
  chip-accent:
    backgroundColor: "{colors.tangerine}"
    textColor: "{colors.midnight}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "1.5rem"
  textarea:
    backgroundColor: "{colors.paper-dim}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "1rem"
  link-accent:
    textColor: "{colors.tangerine-deep}"
---

# Design System: thaha

## Overview

**Creative North Star: "Soft Loud"** — the friend who tells you the brutal thing, gently.

thaha is an anonymous wall where verified Nepali students say what college actually did to them. The interface is the warm, rounded friend; the posts are the loud, specific truth. Every surface is calm charcoal ink on warm paper with rounded corners and one tangerine accent, so that when a rant says "My father's salary went up by exactly zero," the sentence lands with no typographic noise around it. Anger lives in the words and the mood data — never in the type, the color, or the decoration.

The system refuses both of its neighbors: the category default (a SaaS discovery dashboard with gradient heroes and blue CTAs) and the rejected protest-zine costume (tilted photocopies, tape, stamps, marker scrawl, typewriter faces). There is exactly one display family, one accent, one shadow scale, and one measured contrast ledger. Warmth comes from hue and radius; conviction comes from weight (800) and from what the copy says.

**Key Characteristics:**
- One tangerine accent, spent only on what is alive: primary actions, active moods, felt marks, the dominant weather, fresh confirmations.
- Charcoal ink on warm paper in light; cream on midnight in dark — both themes are the same world, different hour.
- Bricolage Grotesque everywhere, 800 weight for display, always sentence case; the words carry the anger.
- Rounded everything: 20px cards, 999px pills, 16px inner surfaces, 6px felt marks.
- Depth is one soft warm shadow scale plus 1px hairlines — zero tilts, tape, stamps, grain, gradients, or hard offsets.
- Every foreground/background pair ships with a measured WCAG ratio; the ledger is doctrine.
- Motion is quiet and springy: a 44s crawl, a soft card-in, a felt wash that lands behind a line, an ID that burns on read.

## Colors

A warm paper world with a single hot accent: nearly everything is charcoal-on-cream neutrals, and tangerine appears only where the product is alive. Dark mode ("after midnight") swaps the paper for a warm near-black and lifts the tangerine to a lighter ember so contrast holds. Theme is toggled by a `.dark` class on `<html>` (persisted as `thaha-theme` in localStorage).

### Primary
- **Tangerine** (#E8531A): the one accent. Fills for primary buttons, active mood chips and pills, verified dots, the dominant mood in the weather strip, the current step in the stepper, and text selection. Always carries Midnight (#1C1916) labels on top — never white.
- **Burnt Tangerine** (#D2480E): tangerine's hover state. Nothing else uses it.
- **Deep Tangerine** (#C24209): tangerine as small text on paper — accent links, the college link in rant meta, crawl mood faces. It is the only form of the accent allowed below ~14px.
- **Felt Wash** (rgba(232, 83, 26, 0.14)): tangerine diluted to a breath. Sits behind felt-marked lines and fills large calm callouts (the manifesto CTA panel). In dark mode it rises to rgba(255, 122, 61, 0.18).

### Neutral
- **Charcoal Ink** (#26231F): all primary text and icons.
- **Soft Ink** (#6B655C): secondary text — meta lines, captions, placeholders, inactive steps.
- **Warm Paper** (#FAF7F2): the page background.
- **Card White** (#FFFFFF): raised surfaces — cards, ghost buttons, the weather strip track.
- **Oat Dim** (#F1ECE3): the receded surface — full-bleed bands, textareas, search fields, unselected chip fill, disabled buttons.
- **Midnight** (#1C1916): dark-mode page background and, in light mode, the label ink on every tangerine fill. One value, two jobs, both measured.

### Danger
- **Burnt Brick** (#B3341C): errors, over-limit counters, and the report affordance's hover. Never decorative.

Dark-mode swaps (same slugs): paper → Midnight #1C1916, card → #26221D, dim → #161310, ink → Cream #F2EDE6, soft-ink → #B3ACA1, tangerine → #FF7A3D, hover → #FF8F5C, deep → #FF9C6B, wash → rgba(255, 122, 61, 0.18), hl-ink → #F2EDE6, hairline → rgba(242, 237, 230, 0.12), danger → #FF8A70. The footer sits on its own charcoal, #211E1A, using the dark accent set.

### Named Rules
**The One Accent Rule.** Tangerine touches only what is alive: primary actions, active moods, felt marks, the dominant weather, fresh confirmations. Never decoration — not on borders, dividers, or chrome that isn't interactive.

**The Measured Ledger Rule.** Every foreground/background pair in this system ships with a measured WCAG ratio in globals.css; no pair ships unmeasured. The ledger (measured — ship pairs only):

| Pair | Ratio |
| --- | --- |
| Charcoal #26231F on Paper #FAF7F2 | 14.6:1 |
| Soft ink #6B655C on Paper #FAF7F2 | 5.4:1 (small text ok) |
| Button ink #1C1916 on Tangerine #E8531A | 4.74:1 (labels ≥4.5 ✓) |
| Deep Tangerine #C24209 on Paper | 4.8:1 (small accent text ok) |
| Charcoal on solid felt wash #F8E0D4 | 12.4:1 |
| Cream #F2EDE6 on Midnight #1C1916 (dark) | 15.0:1 |
| Soft #B3ACA1 on Midnight #1C1916 (dark) | 7.8:1 |
| Tangerine #FF7A3D on Midnight #1C1916 (dark) | 6.8:1 |
| Cream on dark felt wash #452A1D (dark) | 11.3:1 |

## Typography

**Display Font:** Bricolage Grotesque (variable, with system-ui fallback)
**Body Font:** Bricolage Grotesque — one family for everything; warmth comes from weight, not from a second face
**Mark Font:** Noto Sans Devanagari 700 — the थ in the logo tile only, never for Latin text

**Character:** A friendly grotesque with just enough quirk to feel human. Display goes loud by being heavy and tight, not by being angry; the reader's eye relaxes while the sentences bite.

### Hierarchy
- **Display** (800, clamp(2.4rem, 6.2vw, 4.9rem), line-height 1.02, tracking −0.032em): the hero statement, one or two sentences, sentence case. "The brochure lied." — then the wash-marked reply.
- **Headline** (800, clamp(1.9rem, 4.2vw, 3rem), line-height 1.04, tracking −0.028em): section openers — "Fresh off the wall", "Pick your poison".
- **Title** (800, clamp(1.4rem, 2.6vw, 1.85rem), line-height 1.04, tracking −0.028em): card-level headings and form questions — "Which college do you survive?"
- **Body** (400, 1rem, line-height 1.6): paragraphs and rant lines (rant lines sit at 1.02rem inside cards). Keep prose measures near 32–36rem.
- **Label** (500, 0.84rem, line-height 1.5, Soft Ink): meta rows, timestamps, captions, helper text. Chips run 600 at 0.78rem.

### Named Rules
**The Sentence-Case Rule.** Bricolage 800 carries display in sentence case; anger comes from the words. No all-caps shouting, no typewriter, no handwriting faces.

## Layout

Mobile-first, one 1140px container (px 16, sm 24) on a warm paper canvas. The sticky masthead is 64px tall with a hairline bottom border and an 85%-opacity blurred paper backdrop; global `scroll-padding-top: 5.5rem` keeps anchors clear of it. The home hero is a two-column grid, vertically centered — display + actions left, one straight demo rant card right — collapsing to a single column under 640px. Sections breathe at ~64px vertical padding; full-bleed Oat Dim bands with hairline top and bottom borders break the page rhythm (the verification gate), and large Felt Wash callouts (20px radius, generous padding) hold manifesto moments. Lists are single-column rounded rows; card walls go three-across at desktop. Breakpoints: sm 640px, md 768px (Tailwind defaults).

## Elevation & Depth

Hybrid, and warm about it. Hairlines (1px, rgba(38,35,31,0.1) light / rgba(242,237,230,0.12) dark) do the structural work — card borders, band edges, footers, dividers — while a single soft shadow scale gives cards and floating chrome a gentle lift. Shadows are ambient, never structural, never hard-offset: blur is always ≥16px on the large layer. On hover, shadows deepen slightly and the surface translates 1px up; on press it returns down. That is the entire depth vocabulary.

### Shadow Vocabulary
- **Card** (`0 1px 2px rgba(38,35,31,0.05), 0 8px 24px rgba(38,35,31,0.07)`): every resting card and ghost button. Dark mode: `0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.25)`.
- **Card hover** (`0 2px 4px rgba(38,35,31,0.06), 0 12px 32px rgba(38,35,31,0.1)`): resting cards on hover, ghost buttons on hover. Dark mode: `0 2px 4px rgba(0,0,0,0.35), 0 12px 32px rgba(0,0,0,0.35)`.
- **Primary glow** (`0 1px 2px rgba(38,35,31,0.12), 0 6px 16px rgba(232,83,26,0.22)`): the tangerine button's warmth; hover raises it to `0 2px 4px rgba(38,35,31,0.12), 0 10px 24px rgba(232,83,26,0.28)`, active drops to the 1px layer.

### Named Rules
**The Flat-Costume Refusal.** No tilts, tape, stamps, grain, gradients, or zero-blur offsets; depth is one soft warm shadow scale plus hairlines.

## Shapes

Everything friendly is rounded, and each radius has a job: 20px (xl) for cards and wash callouts, 16px (lg) for inner surfaces — textareas, receipts, dropzones, the weather strip's container, list rows — 12px (md) for small square chrome like the logo tile and menu button, 6px (sm) for felt marks and the focus outline's rounding, and 999px (pill) for every button, chip, and the weather strip itself. Borders are 1px warm hairlines; the one exception is the ID dropzone, which uses a 1px dashed border at 30% ink to say "temporary, about to burn." Icons share one grammar: 24px viewBox, 1.8px round-cap strokes, no fills — the mood faces (furious, spent, done, numb, fine) are hand-drawn line faces in exactly that grammar, and counts always render tabular-nums so felt tallies don't jitter.

## Components

### Buttons
- **Shape:** full pill (999px), 700 weight, 1rem, padding 0.75rem × 1.5rem, 140ms settle transitions.
- **Primary:** Tangerine fill with Midnight label and the primary glow. Hover: Burnt Tangerine, 1px up, deeper glow. Active: 1px down, flat glow. Disabled: Oat Dim fill, Soft Ink label, no shadow.
- **Ghost:** Card White fill, hairline border, card shadow. Hover: border darkens to 30% ink, 1px up, hover shadow.
- **Focus:** global `:focus-visible` — 2.5px Tangerine outline, 2px offset, 6px radius. Never removed.
- **Text buttons** (report, "wrong college? go back"): meta-sized, underline-free, hover to ink — or Burnt Brick for report.

### Chips
- **Style:** pill, 0.78rem/600, padding 0.3rem × 0.75rem. Default: Oat Dim fill, ink text — mood labels, counts, quiet tags. Outline variant: transparent with hairline border — the verified badge in the nav. Accent variant: Tangerine fill, Midnight text — the posted confirmation and the "Burning…" status only.
- **State:** mood chips in the composer are unselected (hairline outline, hover to Oat Dim) vs selected (Tangerine fill, Midnight text); selection is one-at-a-time, `aria-pressed` carries it.

### Cards / Containers
- **Corner Style:** 20px radius (receipts and inner tiles 16px).
- **Background:** Card White on Warm Paper; hairline border; card shadow at rest.
- **Shadow Strategy:** card at rest, card-hover on hover — see Elevation & Depth.
- **Internal Padding:** 24px (1.5rem); denser rows (college list, receipts) use 16px.
- **The rant card (signature):** mood chip top-left; body split into per-sentence buttons so any line can be felt-marked; hairline-topped footer with meta (college link in Deep Tangerine · relative time) on the left and the "felt. × n" pill plus "report" on the right. New posts enter with the card-in spring.

### Inputs / Fields
- **Style:** Oat Dim fill, 1px hairline border, 16px radius (the search field is a full pill), 16px padding, Soft Ink placeholder at full opacity.
- **Focus:** border flips to Tangerine and the fill lifts to Card White; the global focus-visible outline sits on top for keyboard users.
- **Error:** messages and over-limit counters run meta size in Burnt Brick; inputs themselves don't turn red.

### Navigation
Sticky 64px masthead on blurred Warm Paper. Left: the 36px Tangerine logo tile (Devanagari थ in Midnight) plus "thaha" in 800 at 1.3rem. Center: sentence-case links at 80% ink, hovering to an Oat Dim fill and full ink. Right: the tangerine "Get verified" pill, or — when verified — an outline chip with a tangerine dot ("verified · College"), the theme toggle, and a 12px-radius menu button on mobile that opens a hairline-separated sheet of the same links.

### Signature systems
- **The felt mark (`.hl`):** a sentence is a button; when felt, a tangerine wash scales in behind it (origin left, 0.4s settle) and the text flips to `--hl-ink` so contrast holds in both themes. Lines that ≥2 students felt arrive pre-lit. One felt per student per rant.
- **Emotional weather:** the wall's mood distribution as one 40px-tall pill strip; every mood is a proportional segment with its line face, and only the dominant mood gets the Tangerine fill. Caption below: "Emotional weather: mostly furious — bring receipts."
- **The crawl:** a quiet ticker of rant fragments in an Oat Dim, hairline-bordered strip — quote in ink, attribution in Soft Ink, Deep Tangerine mood face between items. 44s linear loop, duplicated track, pauses on hover, stills under reduced motion.
- **The ID burn:** verify is a 3-step stepper in one card (28px circles: Tangerine for current, Felt Wash with Deep Tangerine for done, Oat Dim with Soft Ink for todo, hairline connectors); when the on-device scan finishes, the ID photo brightens, then blurs, darkens and sinks away over 1.15s — the privacy promise, animated.
- **Motion tokens:** settle `cubic-bezier(0.2, 0.9, 0.3, 1)` for color and translate; spring `cubic-bezier(0.34, 1.56, 0.64, 1)` for entrances — card-in 0.45s (14px rise + 0.98 scale), pop-in 0.35s (0.8 scale). `prefers-reduced-motion` kills the crawl, both springs, and the wash transition, and freezes the burn at opacity 0.1.

## Do's and Don'ts

### Do:
- **Do** keep tangerine on what is alive — primary actions, active moods, felt marks, the dominant weather, fresh confirmations — and let it stay rare; its scarcity is the point (The One Accent Rule).
- **Do** ship every foreground/background pair with its measured WCAG ratio; copy pairs from the ledger in globals.css, never eyeball (The Measured Ledger Rule).
- **Do** set display in Bricolage 800, sentence case, tracking −0.028 to −0.032em — and let the copy carry the anger ("The brochure lied." needs no stamp).
- **Do** flip felt-marked text to `--hl-ink` and land the wash behind it with the left-origin scaleX, so the highlight reads as drawn on, in both themes.
- **Do** respect `prefers-reduced-motion`: still the crawl, drop the springs, freeze the burn.

### Don't:
- **Don't** tilt, tape, stamp, grain, gradient, or hard-offset — no rotated cards, no photocopier texture, no zero-blur drop shadows (The Flat-Costume Refusal).
- **Don't** shout in type: no all-caps display, no typewriter or handwriting faces, no marker scrawl (The Sentence-Case Rule).
- **Don't** spend tangerine on decoration — borders, dividers, headings, or flat washes with nothing alive in them.
- **Don't** ship an unmeasured color pair, above all in dark mode; a prior build broke exactly there.
- **Don't** add a second accent or a second display face; one tangerine, one Bricolage, Noto Sans Devanagari only for the थ mark.
