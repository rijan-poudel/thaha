# Surface brief — `/` (home) and the site it anchors

Mode: **Persuade** (the wall must earn belief in seconds and convert it into a post). This brief anchors the whole world: every surface (colleges index, college detail, verify, manifesto, privacy) inherits it.

## Audience / job / action / proof / constraints

- **Audience:** Nepali youth — current undergrads suffocating on fee hikes, attendance politics and dead labs; +2 graduates deciding where to spend four years and their parents' savings. Mobile-first, allergic to consultancy ads and brochure polish.
- **Job:** give the frustration a public, permanent, identity-safe place — and make the reader *feel* a campus before enrolling.
- **Action:** read the wall → get verified once (ID checked on-device, burned on read) → post on their college's wall; tap a line to mark it "felt."
- **Proof:** the posts themselves (demo-seeded, fictional colleges), live counts, and a privacy mechanic you can verify in the network tab.
- **Constraints (user-pinned):** playful + minimal, friendly not shouty; youth voice; no accounts, no stored identity data; zero-cost hosting (Vercel free + Supabase free, optional); no AI slop. PRODUCT.md brand commitment: Editorial Wit & Zine **voice** — the wit stays in the words, not in costumes.

## Direction — SOFT LOUD (user-pinned, round 2)

The user rejected the first execution (photocopied protest zine) as AI slop and flagged the palette, the display face, the sticker decoration, the auxiliary fonts, and the UX flows. They pinned this direction from a three-option decision: **warm off-white · charcoal · tangerine · rounded · sentence case**. Anger lives in the copy and the mood data, never in the chrome. User-pinned direction beats any roll.

## Direction contract

**THESIS:** A calm, warm surface carrying loud, specific truth — the friend who tells you the brutal thing gently. It refuses both the category default (SaaS discovery dashboard) and the rejected zine costumes (no tilts, no tape, no stamps, no marker scrawl, no typewriter cosplay).

**OWN-WORLD:** Warm paper `#FAF7F2`, white cards `#FFFFFF`, charcoal ink `#26231F`, soft ink `#6B655C`, one tangerine accent `#E8531A` (deep `#C24209` as small text, wash `rgba(232,83,26,.14)` for felt marks and callouts). Bricolage Grotesque everywhere — 800 sentence-case display, 400–600 UI/body; Noto Sans Devanagari only for the थाहा mark. Radii: 16–20px cards, 999px pills. Depth: soft warm shadows + 1px warm hairlines; **zero** zero-blur offsets, zero gradients, zero rotation. Every pair contrast-measured (ledger in globals.css).

**STORY:** In one viewport: the brochure is a lie; this wall is where verified students say what happens; anonymity is structural; posting is one form and one 40-second on-device check. They read, they wince, they tap "felt." on a line that hits, they post their own.

**FIRST VIEWPORT (home, desktop 1440):** Clean sticky bar (logo chip, sentence-case links, tangerine "Get verified" pill). Hero, two columns, vertically centered: left — Bricolage 800 at clamp 2.4–4.9rem, "The brochure lied." then two tangerine-wash-marked lines "We kept / the receipts."; sub paragraph; primary pill "Scream about yours" + ghost "Read the wall first". Right — one straight demo rant card + one-line demo caption. First viewport closes before the crawl strip.

**FORM:** User-pinned "Soft loud" from the three-option decision round (Swiss rage / Night wall / Soft loud). Signature interactions: the felt tap (wash lands behind the line, text flips to the contrast-safe ink), the soft card-in spring on new posts, the quiet crawl, the ID burn on verify. UX contract: verify is a 3-step stepper in one card with a progress rail, receipts as compact cards below; composer is one card with pill mood chips.

**Unresolved:** none — user pinned direction and pain points (colors, fonts, decoration, UX flows all reworked).

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
