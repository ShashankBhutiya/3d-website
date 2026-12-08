# Travel together — short design (2026-11-28)

## Intent
Many Yugma builders will travel to Indore from other cities. The organisers will put people
from the same city in touch so they can plan the trip as a group. **That is the whole offer:**
Yugma does not book, pay for or arrange travel, accommodation or pickup.

## Decided with the user
- Only connect people from the same city. Nothing else is offered.
- Sign-ups go through a **separate Tally form** (not the registration form), opened in a popup
  from the new section, so people can join before or after registering.
- A "group bonus" is a maybe. It stays **off the site** until the organisers decide what it is.
  The content has an empty `groupNote` slot that shows one line once it's filled.

## Goals / non-goals / anti-goals
- Goal: someone coming from outside Indore sees the offer and can sign up in under a minute.
- Non-goals: automatic matching, a list of who's coming from where, storing sign-ups on the
  site, booking, and any travel money or perks.
- Anti-goals: making anyone's travel plans public, or wording that suggests Yugma arranges or
  pays for travel.

## Approaches
| | Approach | Trade-off |
|---|---|---|
| **A (picked by the user)** | Separate travel Tally form in a popup | Can join before or after registering. A second form to build, and name/email are typed twice. |
| B | Two questions in the registration form | One form, but anyone already registered can't join later from the site. |
| C | Pre-filled email (like Sponsor) | Works today, but requests arrive as loose emails sorted by hand. |

Dropped: a public on-site board of travellers per city (needs a database and moderation, and
exposes people's travel plans).

## Design
**Where:** a new `#travel` section on `/`, between Schedule and FAQ (when and where, then how to
get there, then questions). The camera gets its own slow keyframe between Schedule and FAQ. No
new top-nav link (it already has 7); the footer and the new FAQ answer link to it.

**Copy (drafted by Claude, approved with this doc):** lives in `travel` in `event.ts`.
- Kicker: *Coming from outside Indore?*
- Title: **Travel together**
- Lead: *Tell us which city you're travelling from and we'll put you in touch with other Yugma
  builders from the same city, so you can plan the trip as a group.*
- Three steps: **01 Tell us your city** (a short form: your city and how to reach you) ·
  **02 Meet your group** (we introduce you to others travelling from the same city) ·
  **03 Plan the trip** (trains, buses or shared rides, whatever suits your group).
- Fine print: *We only make the introductions. Yugma doesn't book or pay for travel, and your
  contact details go only to people from your city who've also signed up.*
- Button: **Find travel buddies** → opens the travel Tally popup.
- While the travel form link is empty: the button reads "Opens shortly" (same as Register),
  with "or email core@yugmahack.xyz with your city" underneath.
- New FAQ: *Can you help with travel to Indore?* → *We'll connect you with other participants
  from your city so you can travel as a group. We don't book or pay for travel.*

**Look:** copy on the left; on the right, thin cyan route lines drawn in from the panel's edges
and meeting at one point labelled `INDORE · 22.72° N · 75.86° E` (the coordinates already in
`event.ts`). No origin cities are named. The lines draw in on scroll, and reduced motion shows them
already drawn. The button uses the cool style, since warm stays reserved for the builder and Register.
At phone width the graphic sits above the copy.

**Popup:** the existing Tally popup (`src/shared/registration/tally.tsx`) learns to open either
form. Registration behaves exactly as today (the city lights up on submit). The travel form shows
Tally's thank-you, then closes without the celebration. Its link goes in `travel.tallyUrl`.

**The Tally form (the organisers build it in Tally):** suggested fields:
1. Full name · 2. Email · 3. WhatsApp / phone number · 4. City you're travelling from ·
5. Roughly when you plan to arrive (optional) · 6. Registered for Yugma yet? (Yes / Not yet) ·
7. Required consent checkbox: *Share my name, city and contact details with other Yugma
participants from my city who've also signed up.*

**Privacy policy:** these lines are added to `/privacy`, and approving this doc approves them, so
`policiesApproved` stays true:
- What we collect: *Travel-together details: your city and contact details, if you use that form.*
- How we use it: *To introduce you to other participants travelling from your city, if you sign up for it.*
- Who we share it with: *Other participants from your city who've also signed up to travel
  together: your name, city and the contact details you gave on that form.*

## Change — its own page at /travel (user, 2026-11-28)
The user asked for a page instead of a section on `/`. They link to it from their registration form,
and people do everything travel-related there. As built:
- `src/travel/TravelPage.tsx` + `travel.css`, built on the guidelines page shell (bar, skyline hero, footer).
- Hero "Same city. / Same journey." with the route map beside it (stacks on phones), then "How it works"
  steps beside the sign-up, then "Good to know" (four facts: introductions only, details stay in your group,
  sign up before or after registering, travel safe), then a Register prompt.
- The travel Tally form is **embedded inline** on a white card (Tally's embed script sizes it). While
  `travel.tallyUrl` is empty, the card says "Opens shortly" and offers a pre-filled email instead.
- Nothing was added to the home page's 3D flight. It gets a link under the FAQ, a new FAQ entry and a footer link.
- SEO: `travel.html` static twin, a canonical, sitemap and llms.txt entries, and a Vercel rewrite.
- The registration popup now ignores Tally messages from any other form, so a travel sign-up never
  counts as a registration.
- Privacy policy lines: approved by the user on 2026-11-29 and added to `/privacy` (Tally is now listed as
  "registration and travel forms"). `policiesApproved` stays true; `policiesUpdated` moved to 29 Nov 2026.

## Left to the builder
Exact line paths and animation timing, camera keyframe values, spacing and type sizes (reusing
the city's existing section, label and button styles).

## Verification
Headless Chrome at desktop and phone width: the section reads over the city, the popup opens and
closes (and shows "Opens shortly" while the link is empty), registration still celebrates, no
console errors, `npm run build` passes.
