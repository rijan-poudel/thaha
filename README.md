# thaha — the wall

**थाहा** (n. Nepali — "to know"): an anonymous wall where **verified** Nepali students say what college is actually doing to them. No accounts, no names, no ads, no database of humans. The brochure lied; this is the other face, at full volume.

```
THE
BROCHURE
LIED.   (so we built a wall)
```

## What it is

- **The wall** — every college has one. Students slam rants onto it (≤400 characters, stamped with a mood: furious / spent / done / numb / fine). Anyone can read; only verified students can post or press **felt.** — the highlighter reaction on the line that hit.
- **Verification that stores nothing** — a photo of your student ID is OCR-read *in your browser*; the image never touches a server (open the network tab — that's the proof). Two numbers cross the network: a match score and a scan duration. You get back a signed token containing the college slug, a random ID, and a 90-day expiry. The image is zeroed from memory. Burned on read.
- **Emotional weather** — each wall shows its mood distribution; the dominant mood gets the highlighter.
- **Moderation without staff** — five reports bury a scrap automatically; rate limits (5 screams/day per proof) cap bad afternoons. The ID check is honestly a *speed bump, not a fortress* — the manifesto says so.

## Run it

```bash
npm install
npm run dev        # → http://localhost:3000
```

With **zero configuration** this runs in **demo mode**: eight fictional colleges, forty fictional rants, posts held in memory (they reset when the server restarts). Everything — verification, posting, felt marks, reports — works end to end.

## Go live

Free-tier stack: **Vercel** (hosting + the verify/post APIs) + **Supabase** (published rants only).

1. **Supabase** — create a project, run [`supabase/migrations/0001_wall.sql`](supabase/migrations/0001_wall.sql) in the SQL editor, then set:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
   The schema has no user tables and no identity columns. Felt-dedup is keyed by the random ID minted at verification time.
2. **Signing secret** — `openssl rand -hex 32`, set as `VERIFY_SECRET`. Production refuses to verify without it.
3. **Deploy** — push to GitHub, import to Vercel, add the env vars, done. (`NEXT_PUBLIC_SITE_URL` once you have the domain.)

See [.env.example](.env.example) for the complete list.

## Make it yours

- **Colleges** live in [`src/lib/data/colleges.ts`](src/lib/data/colleges.ts) — the demo set is fictional by design (a rant site must not seed defamation). Swap in real colleges and start with a blank wall.
- **The voice** lives in the components and the manifesto — keep the receipts specific, the moods honest, and the brochures out.

## Stack

Next.js 16 (App Router) · Tailwind v4 · tesseract.js (in-browser OCR) · Supabase (optional) · zero auth libraries — the proof token is a 40-line HMAC.
