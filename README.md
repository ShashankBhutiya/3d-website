# Yugma 1.0 — hackathon website

The main site is **Cyberverse: One person, one city**, an immersive 3D
experience at `/`. The previous main site and two earlier design explorations
are kept alongside it for reference.

| Route | What it is |
| --- | --- |
| `/` | **Cyberverse: One person, one city** — main site (current direction) |
| `/join` | Volunteer or join the core team (copy in `src/shared/content/crew.ts`); the home page's Join section is the short version |
| `/meridian` | The Meridian — previous main site (monolith and light seam) |
| `/design-preview` | Comparison page: the main site plus the earlier directions |
| `/cyberverse` | Earlier direction A — neon city flight |
| `/digital-frontier` | Earlier direction B — colonnade and portal |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173/
npm run build      # type-check + production build
npm run preview    # serve the production build (registration API included)
```

## Hosting (Vercel)

Live at **https://yugmahack.vercel.app** (Vercel project `3d-website`).

```bash
npm run build:api               # only after changing server/ or the registration schema
npx vercel deploy --prod        # build on Vercel and publish to the production URL
```

- `vercel.json` builds with `npm run build`, serves `dist/`, rewrites every
  non-API path to `index.html` (so `/meridian` etc. work on refresh) and caches
  hashed assets for a year.
- `POST /api/register` is `api/register.js`, a self-contained bundle of
  `server/vercelFunction.ts` around the same `handleRegistration()` used locally.
- **Registration needs a database before it can open online.** Without one, the
  live function answers "Online registration opens shortly" (HTTP 503) instead of
  accepting sign-ups into `/tmp`, which Vercel wipes. Add Upstash Redis from the
  project's Storage tab (Vercel Marketplace), which sets `KV_REST_API_URL` /
  `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`), then
  redeploy. Entries land under `registration:<email>` keys and the `registrations` list.
  (Alternative: point the Register buttons at a Tally form.)
- **Search engines are told not to index the site** (`X-Robots-Tag: noindex`).
  Remove that header in `vercel.json` when you're ready to be found.

## AI search (AEO) files

Generated at build time from the content files by `server/seoPlugin.ts` (`src/shared/content/seo.ts`):
`llms.txt` (briefing for AI assistants), `llms-full.txt` (every page in one Markdown file),
Markdown twins `index.md`, `join.md`, `travel.md`, `guidelines.md` (linked from each page's
`<head>`), `robots.txt` (allows all crawlers, `Content-Signal` stance), `sitemap.xml`, JSON-LD
(Hackathon, FAQPage, and JobPosting for the core team and volunteer roles on `/join`).
After a deploy that changes pages, run `npm run indexnow` to ask Bing (which feeds ChatGPT
search and Copilot) and other IndexNow engines to recrawl.

## One person, one city — concept

A small builder stands on a rooftop, seen from behind, facing a colossal neon
city with the event name standing in its skyline. The first scroll pulls the
camera back until the builder is a dot (a soft glow keeps them findable), then
follows them by pod through the city: down a billboard avenue (Why), over six
districts (Tracks), up the tallest tower floor by floor (Timeline), onto a
sky-bridge plaza (Rewards), and finally onto the tower's crown (Register).
Registering sends a wave of light out across the whole city.

- **Colour rule:** the city is cool (night indigo, facade blue, cyan, violet,
  magenta). The builder carries the only warm accent (`#ff7a3c`). The Register
  buttons deliberately share that warm, so the call to action reads as the
  builder's.
- **Type:** Dela Gothic One (display, also the in-world lettering), Onest
  (text), JetBrains Mono (labels and data).
- **Camera:** one scroll-driven flight anchored to the sections
  (`src/city/scene/director.ts`). Keyframes are measured from the real layout,
  pins included. Narrow screens have their own framing: the skyline name
  shrinks to stay whole, and the hero pitch adapts to the lens.
- **Interaction:** the builder's head follows the cursor and they glance at a
  wrist device; hovering a district lights its landmark; the Why and Timeline
  sections are pinned and synced with the camera.
- **Content in the world:** facts on the avenue billboards, district labels,
  the prize hologram and partner signs are all generated from the content file
  and mirrored in accessible HTML.

## Where things live

```
src/shared/content/event.ts        ← ALL event content (every site reads this)
src/shared/content/derived.ts      ← facts/milestones derived from it (no new information)
src/shared/registration/           ← schema + validation, API client, form hook (shared)
server/registrationHandler.ts      ← the single registration backend (POST /api/register)
server/registrationPlugin.ts       ← mounts it on `vite` and `vite preview`
src/shared/three/                  ← renderer shell, adaptive quality, WebGL fallback
src/shared/scroll.ts               ← Lenis + ScrollTrigger bridge, measured camera stops
src/city/                          ← One person, one city (main site)
  scene/                           ←   procedural city, landmarks, builder, signs, camera director
  sections/                        ←   home sections, plus the ones /criteria, /sponsor and /join reuse
  motion.ts, city.css              ←   GSAP choreography, the "cy-" design system
src/site/                          ← The Meridian (/meridian)
src/versions/, src/preview/        ← earlier explorations and the comparison page
public/previews/                   ← still frame used by the comparison page
```

The builder and the city are procedural; no model files are needed. If you
add a `.glb` to `public/models/`, wire it in `src/city/scene/Figure.tsx`.

**Event content** lives in `src/shared/content/event.ts`. Confirmed: Yugma 1.0,
on-site in Indore, 12–14 February 2027 (from the evening of the 12th), 36 hours; registration open until
15 January 2027, then Round 1 submissions 16 – 22 January, shortlist announced
24 January and shortlisted teams confirm on 27 January; students and working professionals; teams of 1–5; early bird
₹119 per person; AI credits prize pool worth ₹10–15 lakh (final amount TBA).
Still to come: venue, exact reporting time, contact email (currently a placeholder),
social links and a payment link. Problem statements, judges, partners, the
detailed schedule and the prize split are deliberately **sealed**: every design
shows a "kept secret because it's too exciting to spoil" treatment (copy in
`sealed`). Fill in `tracks`, `judges`, `partners` or `schedule` and each
design switches to the real list automatically. Set `timeAnnounced: true` with
a real `startISO` to bring back the full countdown.

### Registration

All sites use the same `useRegistration()` hook, the same
`validateRegistration()` rules and the same endpoint. The city presents it as a
three-step form (validated per step with the shared rules). The server
re-validates, rejects duplicate emails (409) and stores entries in
`data/registrations.json` (git-ignored).

For production on a static host, wrap `handleRegistration()` in your
platform's serverless function, or point the client elsewhere with
`VITE_REGISTRATION_ENDPOINT=https://…`.

### Cashfree participant payments

Participant registration creates a Cashfree order on `/api/cashfree`, which also
writes the participant to Google Sheets as `NOT PAID YET`, and opens Cashfree Web
Checkout. The row becomes `PAID` when Cashfree reports the payment to
`/api/cashfree?notify=1` or when the person comes back, whichever is first; both
ask Cashfree for the order status before believing it. One row per order, so
someone who tried twice has one unpaid row and one paid row. Keep the Cashfree
secret on the server; never use a `VITE_` prefix for it.

The sheet runs `scripts/google-sheets-apps-script.gs`. After changing that file,
paste it into the sheet's Apps Script editor and publish it with Deploy → Manage
deployments → edit → New version, which keeps the same URL. Tests for the whole
path: `node --test qa/payment.test.ts`.

Set these variables in Vercel Project Settings → Environment Variables:

```text
CASHFREE_CLIENT_ID=your-app-id
CASHFREE_CLIENT_SECRET=your-secret-key
CASHFREE_ENVIRONMENT=production
CASHFREE_RETURN_URL=https://your-domain.example/?cashfree_order_id={order_id}
VITE_GOOGLE_SHEETS_ENDPOINT=https://script.google.com/macros/s/your-deployment/exec
PARTNER_REPORT_PASSWORD=at-least-12-characters
SHARED_REPORT_KEY=same-value-as-REPORT_KEY-in-the-sheet-script
```

This integration is production-only. Use production Cashfree credentials and
whitelist your public Cashfree domain before accepting payments.
`CASHFREE_RETURN_URL` should be the exact public
URL Cashfree is allowed to redirect to; the `{order_id}` placeholder is
required. Redeploy after changing these variables because the server function
reads them at runtime while the frontend build is deployed alongside it.

### The real sky over Indore

The home page shows Indore's own time, sun, moon, stars and weather. `/api/sky`
(weather from MET Norway, space station from CelesTrak, registration count from
the Sheet) and `/api/visitor` are built from `server/` by `npm run build:api`.
MET Norway requires callers to say who they are: `server/sky.ts` sends it the site
address and contact email (`SKY_USER_AGENT` overrides them). The credit in the
footer and sky panel must stay. Any moment can be looked at
with `/?at=2027-01-14T17:20` (Indore time). Details:
`docs/superpowers/specs/2026-12-24-live-indore-sky-design.md`.

### Community partners

Partners who send people to register are listed in `src/shared/content/communityPartners.js`, and
only there: add an entry and deploy. `/pydata-indore` opens
`/?ref=pydata-indore#register`; a slug listed under `formerly` (`/pydata`) does the same. A valid `ref` is
kept in the `yugma_ref` cookie for 30 days (the latest link wins), shown above the form, checked
again by `/api/cashfree`, and saved as `partner_ref` in the sheet and as a tag on the Cashfree order.

`/partner-report` shows, per partner: total registrations, paid, refunded, net paid and the amount
due, with dates and CSV files that hold totals only. Sign in with any name and
`PARTNER_REPORT_PASSWORD`. It reads the order numbers from the sheet and asks Cashfree about each
one, so the sheet alone can't earn a payout. The counting rules are in `server/partnerReport.js`.

Set up once: paste `scripts/google-sheets-apps-script.gs` into the sheet's script and publish a new
version; in the script's Project Settings add the Script property `REPORT_KEY`; set
`SHARED_REPORT_KEY` (the same value) and `PARTNER_REPORT_PASSWORD` in Vercel and redeploy. The `partner_ref` column adds itself. Tests:
`node --test qa/partners.test.ts`.

## Performance notes

- Every route is its own lazy chunk; the 3D runtime (`vendor-3d`) is shared and
  cached once.
- All 3D is procedural: no model or texture downloads beyond one font.
- Towers are instanced and drawn front-to-back from the main vantage points,
  so early depth testing rejects hidden fragments.
- The renderer pauses entirely while the city is curtained behind the
  editorial sections (judges, FAQ).
- Integrated GPUs (Intel, AMD APUs, mobile) start with no MSAA, a lower DPR
  and half-resolution bloom; quality steps down automatically if the frame
  rate drops.
- WebGL failure falls back to a static skyline; `prefers-reduced-motion`
  removes pins, smooth scrolling and scroll animations, and shows every step.
- Dev-only profiling switches:
  `/?off=towers,signage,beacons,landmarks,spire,rooftop,figure,traffic,drones,signs,post,sky,ground,plinth`.
