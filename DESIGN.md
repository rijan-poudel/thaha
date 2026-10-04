# Threads — Style Reference
> Quiet monochrome paper feed — canonical design spec for Campus Nepal
> (detailed extraction supplied by the user 2026-10-03; setup accordingly)

**Theme:** light

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

**Adoption notes (read first).** This document is the canonical design spec
for the frontend. The user supplied this detailed extraction on 2026-10-03
and asked for the app to be set up accordingly. The implementation now
conforms:

- **Theme** — light, exactly as specified: paper `#fafafa` canvas, white
  `#ffffff` cards, `#d5d5d5` hairlines, ink text, graphite helper text,
  charcoal secondary text, Verified Indigo `#385898` as the only chromatic
  signature (badges, links, hover tints, focus rings), Signal Blue
  `#0095f6` reserved for primary outlined actions (Follow / Join / Going /
  Post / View). The black Log in pill is the only filled button.
- **Type scale** — system-ui everywhere; post bodies 15px/400 (1.4);
  usernames 13px/600; timestamps/handles 13px/400 graphite; counts 13px/400
  charcoal; caption metadata 12px/700 for uppercase section labels.
- **Geometry** — 18px cards, 8px media/inputs, 1000px pills; 600px panel
  max-width; 16px card padding (12px vertical on posts); no elevation on
  cards, top bar, or sidebar — separation is 1px `#d5d5d5` borders only.
  Overlay surfaces (modals, menus) may carry the soft shadow.
- **Shell** — the multi-panel desktop shell from the same day's earlier
  pivot is kept: sidebar (labels at rest, icon rail when panels need the
  room), horizontally scrolling 600px white panels, per-panel 56px top bar
  (centered 15px/600 title over a 1px `#d5d5d5` bottom border), the edge
  "add a panel" button + menu, the compose FAB, and `/` opening the search
  panel. The rail's active item uses the guide's 4px ink left-bar marker.
- **Action bar** — 24px outlined icons in ink; hover shifts to indigo;
  counts in 13px/400 charcoal; icons aligned left with the share icon
  anchored right, per the guide. Liked hearts use red `#ff3040` (an active
  state color the guide doesn't define; Threads' own behavior).
- **Avatars** — 32px in feed posts (guide), 40px composer/sidebar,
  64px profile heads; circular, `#efefef` fallback fill, 1px border only
  where they sit on the canvas.
- Documented deviations from the literal guide text: the avatar→text gap
  in posts uses the 12px element gap (the guide's 4px figure conflicts
  with its own Layout section and with the reference screenshots), the
  expanded sidebar label mode is kept from the user's own Threads
  screenshots (the guide only describes the 80px rail), and the sidebar
  hover/active wash uses Hover Mist as the guide's hover surface defines.

---

## Motion layer (added 2026-10-04)

The monochrome paper system gains a physical motion layer — movement is
"ink on paper": things press, pop, and settle. Tokens live beside the
color tokens; JS-driven motion uses framer-motion (already a dependency)
through shared primitives in `src/components/social/motion.tsx`.

**CSS tokens:** `--ease-out` (cubic-bezier(0.22, 1, 0.36, 1)) for slides,
`--ease-spring` (cubic-bezier(0.34, 1.56, 0.64, 1)) for pops. framer's
`SPRING` preset in motion.tsx matches the feel (stiffness 420, damping 32).

**Primitives (motion.tsx):**
- `CountUp` — numbers roll to their next value (like/repost counts, search
  tallies, college hero facts). Formats through `formatCount` so 1.2K rolls.
- `LikeWrap` — the heart pops (scale + tilt keyframes), an ink ring expands,
  six ink sparks burst outward, all in currentColor.
- `useMagnetic` — the FAB leans up to 4px toward a fine pointer, springs
  home on leave; coarse pointers and reduced motion opt out.
- `ToastStack` — ink pill toasts spring up from the bottom edge (store:
  `pushToast`), the stack is the aria-live region. Replaces per-post
  srOnly flash for copy/save/report feedback.
- `SPRING` / `RISE` — shared transition presets.

**Choreography:**
- Feed tabs: the 56px ink underline is a `layoutId` spring that slides
  between tabs (`.tabUnderline`; the old ::after is gone).
- Posts: staggered rise-in on mount (delay = index × 35ms, capped 280ms).
- Menus (post ⋯, panel ⋯, add-panel): scale/fade out of their corner with
  AnimatePresence; exits are quick 100–130ms ease-in.
- Signal pills (Join/Going/Post/View/pill/ghost): ink sheet sweeps up from
  the bottom edge on hover/focus (`::before` scaleY), label flips to paper,
  press squeezes to 0.95. Joined/on rest states keep the quiet wash.
- JoinToggle/Going: label cascades vertically, check springs in with
  "Joined"/"Going".
- Panels: enter sliding from the right on a spring, `popLayout` exit
  slides the row closed; anchor route content crossfades per pathname.
- Modals (compose/thread): spring up (y 24→0, scale 0.96→1), quick
  ease-in exit; replies stagger in; the FAB pops away while the composer
  owns the screen and pops back after.
- Tooltips: icon-only controls (rail sidebar, FAB, add-panel) carry
  `data-tip` ink tooltips that scale out of the glyph on a spring;
  `tipLeft` opens leftward at the screen's right edge.
- Growing-underline links: post text, briefing threads, text links, event
  links draw a 1px ink rule left-to-right on hover (replaces instant
  underline).
- Small physics: sidebar glyphs lean 1.5px forward on hover, the brand
  glyph rotates on hover, trend rows nudge right, college logos
  scale/rotate, event rows wash + date scales, search pill gains a ring on
  focus-within, composer textarea draws an ink underline on focus, the
  Post button pops when a draft becomes postable, the char counter nudges
  at the limit, mobile dock shows a 4px ink dot on the active tab, empty
  state icons float.
- Welcome strip: collapses height + margins on dismiss.

**Accessibility:** `MotionConfig reducedMotion="user"` (store.tsx) flattens
all framer transforms; the global `prefers-reduced-motion` block kills CSS
animation/transition durations; tooltips never rely on `title`; counts keep
`aria-pressed`/labels on their buttons. `CountUp` jumps (no spring) under
reduced motion.

**Auth surfaces (added 2026-10-04, same pass):** the brand row and card
settle in once per visit (CSS `settleIn` keyframe, brand first, card 80ms
later — pure CSS, no client JS); `.inputField:focus` blooms a soft 3px ink
ring (`rgba(0,0,0,0.06)`) alongside the border darken; the black
`.primaryButton` press-squeezes to 0.98 and `.loginButton` to 0.96; while a
form action is pending the submit button shows the system's only spinner
(`.buttonSpinner`, 14px ink ring) — also used on the auth-callback
"Completing link…" line.

---

## Generated avatars — "blooms" (added 2026-10-04)

Every person gets a unique identity mark even without a photo. The
generator lives in `src/lib/avatar.ts` (pure data) + the `Bloom` /
`PersonAvatar` components in `src/components/social/avatar.tsx`.

- **Deterministic:** the seed (username / handle) hashes through FNV-1a
  into a mulberry32 PRNG; the same person renders the same bloom on
  server and client, forever, with no storage and no network.
- **Style:** an 8-palette pastel set (peach, rose, mint, sky, lilac,
  butter, aqua, clay) — one light disc, a dominant mid-tone blob, a
  deeper companion blob, and a ring + dot accent. Every shape is a
  circle or a smoothed bezier blob: curvy and friendly, never angular.
- **Semantics:** anonymity stays the ghost (it means something). Blobs
  are content identity, like college monograms — the one chromatic
  exception the monochrome shell allows.
- **`BLOOM_FOR_EVERYONE`** (avatar.tsx, currently `true`): when on, the
  generator dresses the whole campus and photos are unused; flip to
  `false` and photos win wherever a file exists. All surfaces render
  through `PersonAvatar` (feed posts, thread author + replies, people
  rows, both profile screens, composer strip, compose modal, rail
  avatar, /u/[username]).

---

## Dark theme (added 2026-10-04)

The same monochrome system printed on black paper. Because every style
runs on semantic tokens, the theme is one `[data-theme="dark"]` block in
globals.css: the guide's raw tokens invert (`--color-ink` ↔ near-white,
`--color-paper` ↔ #0d0d0d) and everything downstream — canvas, cards,
hairlines, text tiers, the --blue/--signal/--like aliases, toasts,
tooltips, the filled buttons — re-derives automatically. Shadows deepen
(dark needs more weight to read), the modal scrim drops to rgba(0,0,0,.55)
and ::selection flips. College logo accents and pastel blooms are content
identity and stay chromatic.

- **Choice model:** `thaha:theme` in localStorage ("light"/"dark") through
  useThemeMode; `null` (default) follows `prefers-color-scheme`. Applied
  to `<html data-theme>`.
- **No flash:** a nonce'd inline bootstrap script in the root layout
  (CSP allows it — the proxy stamps `x-nonce`) sets `data-theme` before
  first paint; `ThemeSync` keeps it honest after mount, and the
  theme-color meta carries both schemes.
- **Toggle:** `ThemeToggle` (Sun/Moon, icon rotates through the swap) in
  the sidebar — sideTop when expanded, sideBottom in rail mode — and in
  the mobile header. Body and panel backgrounds settle over 250ms on
  switch (killed under reduced motion).
- `suppressHydrationWarning` on `<html>` is required: the bootstrap sets
  the attribute pre-hydration.

---

## The guide

Threads reads as a monochrome whisper — a near-white canvas (#fafafa) holding a single narrow feed column framed by a sparse icon-only sidebar. Almost every surface, border, and icon is rendered in black-to-gray neutrals, with color appearing only as functional punctuation: the indigo-blue (#385898) for verified badges, links, and hover states, and a brighter blue (#0095f6) for the primary follow action. Components are flat, hairline-bordered, and generously rounded — 18px on post cards, fully pill-shaped (1000px) on buttons and tags, 8px on media thumbnails. The system avoids elevation entirely; cards sit on the canvas with 1px borders rather than shadows, giving the interface a printed-on-paper feel rather than a stacked-product feel. Typography is system-ui at small compact sizes (12–15px), with bold 600 used for usernames and post bodies remain at 400, creating a text-first social reader where avatars and short replies are the visual content.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Ink | `#000000` | `--color-ink` | Primary text, icon strokes, hairline borders, Log in button — the structural black that carries almost all interface weight |
| Paper | `#fafafa` | `--color-paper` | Page canvas, card surface background — the off-white that makes the whole feed feel like printed paper |
| Concrete | `#d5d5d5` | `--color-concrete` | Dividers and separator borders between feed sections |
| Graphite | `#969696` | `--color-graphite` | Muted helper text, inactive icons, disabled state borders, timestamp labels |
| Charcoal | `#424242` | `--color-charcoal` | Secondary body text, icon detail strokes, post metadata |
| Hover Mist | `#efefef` | `--color-hover-mist` | Soft section background, alternate surface, and quiet card fill. Do not promote it to the primary CTA color |
| Verified Indigo | `#385898` | `--color-verified-indigo` | Verified badges, inline links, outlined hover state on action buttons — the only chromatic brand color, used as a quiet signature rather than a loud accent |
| Signal Blue | `#0095f6` | `--color-signal-blue` | Follow button, primary outlined action color, clickable link emphasis — vivid blue reserved for moments that must demand a tap |

## Tokens — Typography

### system-ui — All text rendering — post bodies at 15px/400, usernames and timestamps at 13px/600, caption-sized metadata at 12px/700. System font stack keeps the feed platform-native and weight-driven hierarchy rather than size-driven hierarchy. · `--font-system-ui`
- **Substitute:** -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif
- **Weights:** 400, 600, 700
- **Sizes:** 12px, 13px, 15px
- **Line height:** 1.33–1.40
- **Letter spacing:** normal

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| caption | — | — | 12px | 1.4 | — | `--text-caption` |
| body-sm | — | — | 13px | 1.4 | — | `--text-body-sm` |
| body | — | — | 15px | 1.4 | — | `--text-body` |

## Tokens — Spacing & Shapes

**Base unit:** 4px · **Density:** compact

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 8 | 8px | `--spacing-8` |
| 12 | 12px | `--spacing-12` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |

### Border Radius

| Element | Value |
|---------|-------|
| tags | 1000px |
| cards | 18px |
| media | 8px |
| inputs | 8px |
| avatars | 1000px |
| buttons | 1000px |

### Shadows

| Name | Value | Token |
|------|-------|-------|
| md | `rgba(0, 0, 0, 0.04) 0px 0px 12px 0px, rgb(250, 250, 250) ...` | `--shadow-md` |
| md-2 | `rgba(0, 0, 0, 0.04) 0px 0px 12px 0px` | `--shadow-md-2` |

### Layout

- **Page max-width:** 600px
- **Card padding:** 16px
- **Element gap:** 12px

## Components

### Post Card
White surface (#ffffff) on canvas (#fafafa), 18px border-radius, 1px solid #d5d5d5 bottom border between stacked posts, 16px horizontal padding, 12px vertical padding. Contains avatar (32px, 1000px radius), username row, post body, optional media (8px radius), and action bar. No shadow — separation is purely through hairline dividers and whitespace.

### Sidebar Nav Icon Button
24px outlined icon in #000000, no background, no border. Hover state shifts to #efefef wash. 9999px radius hit target with generous padding. Compose/create button is a slightly larger outlined square with a + glyph.

### Post Action Button
24px outlined icon (heart, bubble, repeat, paper-plane) in #000000 stroke, no fill, no background. Counts sit to the right in 13px/400 #424242. Hover state: icon shifts to #385898 indigo. 8px gap between icon and count. Icons aligned left, share icon aligned right. 8px vertical padding above and below.

### Verified Badge
Small filled indigo check (#385898) icon, ~14px, sits inline after display name. One of the only saturated color uses in the entire interface.

### Log In Button (Top Right)
Black (#000000) filled pill, 1000px radius, 12px 16px padding, white text at 13px/600. The only filled button in the system — inverted from everything else around it.

### Media Thumbnail
8px border-radius, 1px solid #d5d5d5 border, full-width of post card minus padding.

### Avatar
Circular (1000px radius), 32px–40px depending on context, 1px solid #d5d5d5 border. Never receives shadow or elevation. Verified accounts get the indigo check adjacent.

### Follow Button
Outlined pill, 1000px radius, 1px solid #0095f6 border, #0095f6 text at 13px/600, transparent background. On press fills to #0095f6 with white text. No shadow.

### Username Row
13px/600 username in #000000, dot separator, 13px/400 timestamp in #969696, verified badge inline if applicable. 4px gap between avatar and text block.

### Top Bar
White (#ffffff) background, 1px bottom border #d5d5d5, 56px height, centered page title ('Home') at 15px/600, Log in button anchored right. No logo — the Threads glyph lives in the sidebar.

### Sidebar
~80px wide, white background, icons stacked vertically with 24px gaps. Threads logo at top, then Home, Search, Compose (+), Activity (heart), Profile. Active item gets a 4px left border in #000000.

### Empty State / Divider
1px solid #d5d5d5 horizontal line, no label, no icon. The system relies on whitespace and hairlines rather than cards-with-shadows to create rhythm.

## Do's and Don'ts

### Do
- Use #fafafa as the page canvas and #ffffff for card surfaces — never invert this relationship
- Use 1px solid #d5d5d5 borders for all separation; never use shadows on cards or navigation
- Use 1000px border-radius for all buttons, avatars, and tags — pills are the default, not the exception
- Use system-ui at 15px/400 for all post bodies, 13px/600 for usernames, 12px/700 for metadata — weight drives hierarchy, not size
- Use #385898 only for verified badges, inline links, and hover-state icon tints — this indigo is the interface's only chromatic signature
- Use #0095f6 outlined buttons (not filled) for follow and other primary actions — filled actions should be the black Log in button only
- Use 18px radius for post cards and 8px radius for media thumbnails — two radius values carry the entire visual language

### Don't
- Don't add shadows to post cards, the top bar, or the sidebar — the system is intentionally flat
- Don't use color on resting-state action icons — black outlined icons only; color is a hover signal
- Don't use multiple font families or sizes below 12px — the system is typographically monotone
- Don't fill buttons with brand color — the follow button is outlined, only Log in is filled (and it fills with black, not blue)
- Don't add gradients, illustrations, or decorative imagery — Threads shows no brand art anywhere
- Don't use more than two border-radius values in a single view — 18px for cards, 8px for media, 1000px for everything round
- Don't add card padding beyond 16px horizontal / 12px vertical — the system is compact and information-dense

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Canvas | `#fafafa` | Page background, feed container |
| 1 | Card | `#ffffff` | Post card surface, sidebar background |
| 2 | Hover Wash | `#efefef` | Subtle hover and pressed state on interactive rows |
| 3 | Inverse | `#000000` | Log in button, dark icons, text on light |

## Elevation

- **Post Card:** none — 1px solid #d5d5d5 bottom border instead of shadow
- **Top Bar:** none — 1px solid #d5d5d5 bottom border
- **Sidebar:** none — right border 1px solid #d5d5d5
- **Log In Button:** none — filled black on white without elevation

## Imagery

User-generated content dominates — selfies, screenshots, short vertical video, food photos. No brand illustration, no stock photography, no decorative graphics. Avatars are real user photos at 32–40px. Post media is full-width-of-card, 8px radius, uncropped portrait or landscape. The interface itself is icon-only: outlined 24px glyphs (heart, bubble, repeat, paper-plane, search, plus, home) in monochrome black, no filled variants in resting state. No icons are colored — even the verified badge is a tiny inline element rather than a visual feature.

## Layout

Fixed three-column desktop layout: ~80px left sidebar (icon-only nav, Threads logo at top), centered feed column max-width ~600px, large empty right margin. The feed is the page — no hero, no marketing content, no navigation beyond the sidebar. Vertical scroll is a single column of post cards separated by hairline dividers. The top bar (56px) spans full width with centered 'Home' title and a right-aligned Log in button. Mobile collapses to a single full-width feed with a bottom tab bar. Density is compact: 12px gaps between post elements, 16px card padding, posts are tight rectangles — the system optimizes for scroll length and information density over breathing room.

## Agent Prompt Guide

**Quick Color Reference**
- background: #fafafa
- card: #ffffff
- border: #d5d5d5
- text: #000000
- muted text: #969696
- accent (verified, links, hover): #385898
- primary action: #0095f6 (outlined action border)

**Example Component Prompts**

1. Create a post card: white #ffffff surface, 18px radius, 1px solid #d5d5d5 bottom border, 16px horizontal padding, 12px vertical padding. Top row: 32px circular avatar (1000px radius) with 4px gap to a 13px/600 username in #000000, a dot separator, and 13px/400 timestamp in #969696. Optional verified badge (#385898) inline after username. Body text: 15px/400 #000000, line-height 21px. No shadow.

2. Create a post action bar: 24px outlined icons (heart, bubble, repeat, paper-plane) in #000000 stroke, no fill, 8px gap between icon and count. Counts in 13px/400 #424242. Hover state: icon color shifts to #385898. Icons aligned left, share icon aligned right. 8px vertical padding above and below.

3. Create a Log in button: filled #000000 pill, 1000px border-radius, 12px vertical and 16px horizontal padding, white text at 13px/600 system-ui. No border, no shadow.

4. Create a follow button (outlined action): transparent background, 1px solid #0095f6 border, 1000px border-radius, 8px vertical and 16px horizontal padding, text in #0095f6 at 13px/600. On press: background fills to #0095f6, text to #ffffff.

5. Create a top bar: white #ffffff background, 1px solid #d5d5d5 bottom border, 56px height, centered 'Home' title at 15px/600 #000000, Log in button anchored 16px from right edge. Full viewport width.

## Similar Brands

- **Twitter/X (post-rebrand)** — Same monochrome feed-first aesthetic, outlined action icons, hairline borders, system font, minimal elevation
- **Mastodon web client** — Same near-white canvas, centered single-column feed, pill buttons, monochrome icons, verified-badge-as-only-accent approach
- **Bluesky** — Same paper-white background, black-on-white text, outlined icon action bar, compact post card rhythm with hairline dividers
- **LinkedIn feed** — Same 18px-radius post cards, 1px gray dividers between posts, avatar-plus-username-plus-timestamp header pattern

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-ink: #000000;
  --color-paper: #fafafa;
  --color-concrete: #d5d5d5;
  --color-graphite: #969696;
  --color-charcoal: #424242;
  --color-hover-mist: #efefef;
  --color-verified-indigo: #385898;
  --color-signal-blue: #0095f6;

  /* Typography — Font Families */
  --font-system-ui: 'system-ui', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.4;
  --text-body-sm: 13px;
  --leading-body-sm: 1.4;
  --text-body: 15px;
  --leading-body: 1.4;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;

  /* Layout */
  --page-max-width: 600px;
  --card-padding: 16px;
  --element-gap: 12px;

  /* Border Radius */
  --radius-sm: 1px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-2xl: 18px;
  --radius-3xl: 24px;
  --radius-full: 1000px;

  /* Named Radii */
  --radius-tags: 1000px;
  --radius-cards: 18px;
  --radius-media: 8px;
  --radius-inputs: 8px;
  --radius-avatars: 1000px;
  --radius-buttons: 1000px;

  /* Shadows */
  --shadow-md: rgba(0, 0, 0, 0.04) 0px 0px 12px 0px, rgb(250, 250, 250) 0px 0px 0px 48px;
  --shadow-md-2: rgba(0, 0, 0, 0.04) 0px 0px 12px 0px;

  /* Surfaces */
  --surface-canvas: #fafafa;
  --surface-card: #ffffff;
  --surface-hover-wash: #efefef;
  --surface-inverse: #000000;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-ink: #000000;
  --color-paper: #fafafa;
  --color-concrete: #d5d5d5;
  --color-graphite: #969696;
  --color-charcoal: #424242;
  --color-hover-mist: #efefef;
  --color-verified-indigo: #385898;
  --color-signal-blue: #0095f6;

  /* Typography */
  --font-system-ui: 'system-ui', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-caption: 12px;
  --leading-caption: 1.4;
  --text-body-sm: 13px;
  --leading-body-sm: 1.4;
  --text-body: 15px;
  --leading-body: 1.4;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;

  /* Border Radius */
  --radius-sm: 1px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-2xl: 18px;
  --radius-3xl: 24px;
  --radius-full: 1000px;

  /* Shadows */
  --shadow-md: rgba(0, 0, 0, 0.04) 0px 0px 12px 0px, rgb(250, 250, 250) 0px 0px 0px 48px;
  --shadow-md-2: rgba(0, 0, 0, 0.04) 0px 0px 12px 0px;
}
```

### Design tokens (JSON, Refero extraction)

```json
{
  "color": {
    "ink": { "$value": "#000000", "$type": "color", "$description": "Ink — Primary text, icon strokes, hairline borders, Log in button" },
    "paper": { "$value": "#fafafa", "$type": "color", "$description": "Paper — Page canvas, card surface background" },
    "concrete": { "$value": "#d5d5d5", "$type": "color", "$description": "Concrete — Dividers and separator borders between feed sections" },
    "graphite": { "$value": "#969696", "$type": "color", "$description": "Graphite — Muted helper text, inactive icons, disabled state borders, timestamp labels" },
    "charcoal": { "$value": "#424242", "$type": "color", "$description": "Charcoal — Secondary body text, icon detail strokes, post metadata" },
    "hover-mist": { "$value": "#efefef", "$type": "color", "$description": "Hover Mist — Soft section background, alternate surface, quiet card fill" },
    "verified-indigo": { "$value": "#385898", "$type": "color", "$description": "Verified Indigo — Verified badges, inline links, outlined hover state — the only chromatic brand color" },
    "signal-blue": { "$value": "#0095f6", "$type": "color", "$description": "Signal Blue — Follow button, primary outlined action color" }
  },
  "surface": {
    "canvas": { "$value": "#fafafa" },
    "card": { "$value": "#ffffff" },
    "hover-wash": { "$value": "#efefef" },
    "inverse": { "$value": "#000000" }
  },
  "$extensions": {
    "com.refero.extraction": { "url": "https://threads.net", "siteName": "Threads", "extractedAt": "2026-06-03T18:55:01.524Z", "variant": "extended" }
  }
}
```
