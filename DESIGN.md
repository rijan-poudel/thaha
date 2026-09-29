---
name: thaha
description: Evidence-first student intelligence platform for Nepal — Tomorro neo-botanical
colors:
  forest-depths: "#122314"
  moss-shadow: "#273f2b"
  lichen-sage: "#7e8371"
  pale-fern: "#b7bda5"
  electric-sprout: "#68ef3f"
  deep-verdant: "#26a200"
  sprout-wash: "#e7f9dd"
  mist-green: "#d9deca"
  onyx-olive: "#30322a"
  pure-white: "#ffffff"
  bone-white: "#f2f5eb"
  carbon: "#222222"
typography:
  display:
    fontFamily: "var(--font-ozik), system-ui, sans-serif"
    fontWeight: 700
    letterSpacing: "-0.014em"
    lineHeight: 0.86
  sans:
    fontFamily: "var(--font-aeonik), system-ui, sans-serif"
    fontWeight: 400
  serif:
    fontFamily: "var(--font-instrument), Georgia, serif"
    fontStyle: "italic"
rounded:
  compact: "8px"
  cards: "24px"
  nav: "28px"
  badges: "40px"
  pill: "28px"
components:
  button-primary:
    backgroundColor: "{colors.electric-sprout}"
    textColor: "{colors.onyx-olive}"
    rounded: "{rounded.pill}"
    padding: "8px 20px"
  nav-pill:
    backgroundColor: "rgba(48,50,42,0.9)"
    rounded: "{rounded.nav}"
---

# Design System · thaha

## Overview
*thaha* (नेपाली: "to know") now renders in the **Tomorro neo-botanical** system — a lush greenhouse at midnight. Deep Forest Depths canvases alternate with Bone White benches, punctuated by a single Electric Sprout green. The visual language is quiet, mature, editorial. Pages read as 70% typography on flat surfaces, 20% product mockups floating at slight angles, 10% abstract green orb atmosphere.

## Colors
- **Forest Depths** `#122314` — dark hero, footer, and dark feature bands.
- **Pure White / Bone White** `#ffffff` / `#f2f5eb` — light content bands and elevated cards.
- **Electric Sprout** `#68ef3f` — the sole filled action color, accent word, and focus ring.
- **Onyx Olive / Moss Shadow** `#30322a` / `#273f2b` — body copy on light, hairline frames on dark.
- **Lichen Sage / Pale Fern** `#7e8371` / `#b7bda5` — muted text and structural separators.
- Sentiment remains semantic (`good` maps to Deep Verdant / Sprout, `bad` stays rust, `mixed` stays ochre) so evidence labels still read.

## Typography
- **Display**: Syne (Ozik substitute) 700 at 56–80px, line-height 0.86–0.90, tracking −0.01em. Two or three words per line. One accent word in Electric Sprout.
- **UI / body**: Geist (Aeonik substitute) 400 body, 500 buttons and tags, 700 section titles up to 40px.
- **Accent**: Instrument Serif 400 italic in badges, pull quotes, and the occasional 16–32px sub-heading.

## Layout
- Centered max-width 1200px container, full-bleed background sections.
- Hero is Forest Depths with floating pill nav (24–32px top breathing room), compressed display headline, dual CTAs, tilted product mockups, and a muted trust strip.
- Content alternates dark / light bands at 80–120px vertical gaps. Dividers are background changes, never extra hues.

## Elevation
- Floating product mockups: `0 24px 60px rgba(0,0,0,0.35)`.
- Pill navigation: `0 8px 32px rgba(0,0,0,0.25)`.
- Flat cards, badges, and buttons get no drop-shadow.

## Shapes
- Nav, primary pills, high-trust CTAs: 28px.
- Cards: 16–24px. Badges: 20–40px. Compact utility buttons: 8px. Inputs: 24px.

## Components
- **SiteNav**: Onyx Olive pressed-seed bar, Electric Sprout Nepal tag, outlined Sign in, Sprout "Spill a review" CTA.
- **Hero**: Event announcement pill, Ozik headline with a 2-character Sprout accent, grainy sprout orb, stacked tilted mock cards.
- **CampusVibeRadar / Pulse / Compare**: Bone White or Forest Depths cards with Sprout Wash status chips — no tape strips, no stamp shadows.

## Do's and Don'ts
- **DO** use Electric Sprout as the only filled action color.
- **DO** set display headlines at line-height 0.86–0.90.
- **DO** alternate Forest Depths and Pure White — never blend them with a gradient.
- **DON'T** introduce a second accent hue. Fall back to outlined Pure White / Onyx Olive.
- **DON'T** use Moss Shadow as a background. Don't drop-shadow flat cards. Don't bold body copy for emphasis — switch one word to Sprout instead.
