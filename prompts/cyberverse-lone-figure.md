CREATIVE BRIEF: CYBERVERSE — "ONE PERSON, ONE CITY"

You are an award-winning creative director, 3D experience designer, motion engineer and senior frontend architect. Redesign my hackathon website as an immersive 3D experience built around one emotional idea: a single small person standing before a colossal neon city — and deciding to build.

The reference image I shared (an illustrated neon city with a tiny figure on a rooftop) is mood reference ONLY, for scale contrast, night lighting and colour temperature. Do not copy its branding, layout, wording ("Metaverse for everyone"), character design, props (caution sign, fans) or artwork. Everything must be original.

──────────────────────────────────────────────
1. THE CONCEPT
──────────────────────────────────────────────
- Hero: a tiny lone figure (the builder) stands at the edge of a rooftop in the foreground, seen from behind, looking out at a towering cyberpunk city that fills the sky. The city should feel vast — hundreds of towers receding into haze — and the figure almost insignificant.
- Story: the hackathon is the moment one person faces something huge and makes a mark on it. The journey ends with the figure on top of the tallest tower, and the city lighting up.
- Signature moment: the SCALE REVEAL. The page opens close, over the figure's shoulder; the first scroll pulls the camera back and up until the figure is a dot and the city's true size appears. This must be the most polished moment on the site.
- Colour rule: the city is cool (deep indigo night, teal and cyan facades, magenta signage, violet haze). The figure carries the ONLY warm accent (one saturated warm colour, e.g. a jacket, scarf or light). Your eye should always find the person.

──────────────────────────────────────────────
2. ART DIRECTION
──────────────────────────────────────────────
- Look: stylized, illustrative 3D — not photoreal and not a generic Three.js demo. Think of a painterly animated film: clean silhouettes, gradient-shaded facades, crisp window grids, rim light, atmospheric depth.
- Clear value structure: dark foreground silhouettes (rooftop, railings, vents, antennas), glowing midground (signage, billboards, windows), soft hazy background towers.
- City life: flying vehicles in traffic lanes, drones, blinking aviation lights, cycling holographic billboards, steam from vents, optional light rain with reflections on the rooftop. Motion must be ambient and calm, never noisy.
- The figure: original, stylized, readable at tiny size. Subtle idle animation (breathing, weight shift, scarf or coat in the wind, occasionally glancing at a wrist device). The head turns gently toward the cursor.
- Typography: bold, characterful and integrated into the skyline. The event title sits BEHIND some towers so buildings partially occlude the letters (real depth layering), while staying fully readable and present in accessible HTML.
- Avoid: purple-blue gradient soup, card grids, a centred hero with three buttons, glassmorphism everywhere, random floating spheres, anything that looks templated.

──────────────────────────────────────────────
3. THE JOURNEY (scroll-driven camera)
──────────────────────────────────────────────
One continuous camera flight through the city, keyed to sections:
1. Hero — over-the-shoulder on the rooftop → scale reveal.
2. Introduction — glide over the rooftops; the figure starts moving through the city.
3. Why this hackathon — key facts appear on giant in-world billboards as the camera passes them (content is mirrored in HTML for readability and accessibility).
4. Tracks — each track is a DISTRICT with its own landmark building and accent signage; hovering a track highlights its district in 3D.
5. Timeline — a vertical climb up a tower; milestones light up floor by floor.
6. Rewards — a dramatic reveal at a plaza or sky-bridge.
7. Judges & mentors — calmer editorial pages; the city recedes (blur, dim, or pause rendering).
8. Partners — partner names on billboards and signage across the skyline.
9. Schedule — clear, readable, responsive; the 3D stays in the background.
10. FAQ — refined accordion; minimal scene.
11. Registration — the figure stands on top of the tallest tower. When someone registers successfully, the whole city lights up in a cascade (meaningful, celebratory feedback).
12. Footer — the camera pulls back to the full skyline at dawn or deep night; a distinctive closing frame.

Use GSAP + ScrollTrigger for choreography and Lenis only if it works correctly with ScrollTrigger. Add subtle cursor parallax. Never let motion hurt readability.

──────────────────────────────────────────────
4. NON-NEGOTIABLES
──────────────────────────────────────────────
- Do NOT invent event information. Use only src/shared/content/event.ts (dates, venue, tracks, prizes, judges, partners, FAQ). Copy may be written around those facts, never adding new ones.
- Keep the existing registration flow and backend: the same useRegistration hook, validation schema and POST /api/register. Don't duplicate backend logic.
- Routing: build this as the new main site at "/". Move The Meridian to "/meridian". Keep /cyberverse, /digital-frontier and /design-preview working, and add the new site to the design preview.
- Real 3D geometry in React Three Fiber, Three.js, Drei and React Three Postprocessing. No fake-3D CSS gradients.
- The figure and city are built procedurally (no downloads), unless I place a .glb character in public/models/ — in that case, use it with its animations.

──────────────────────────────────────────────
5. ENGINEERING & PERFORMANCE
──────────────────────────────────────────────
- Instanced city with distance-based detail; GPU-animated traffic and particles; stylized shading via custom shaders; fog with colour gradient; selective bloom.
- Targets: ~60 fps at 1440×900 on an integrated laptop GPU; smooth on mid-range phones. Keep draw calls low. Pause rendering when the scene is hidden or covered.
- Lazy-load the 3D, show a short and meaningful loading state, provide a non-WebGL fallback, respect prefers-reduced-motion, dispose GPU resources, avoid layout shift.
- Mobile is art-directed separately: portrait framing (figure low, towers rising above), lighter city, simpler effects, registration and navigation always reachable.

──────────────────────────────────────────────
6. QUALITY ASSURANCE (mandatory)
──────────────────────────────────────────────
- Run the site and review real screenshots at 1920×1080, 1440×900, 768×1024 and 390×844.
- Critique honestly: Does the scale reveal give a "wow"? Is the figure always findable? Does the city feel vast and alive? Is the type exceptional? Is every section readable? Is mobile genuinely good?
- Iterate until it holds up; keep before/after screenshots of the key fixes.
- Verify registration end to end, navigation, reduced motion, the WebGL fallback and frame rate. Report anything you couldn't verify.

Start by inspecting the project, then present the visual concept (palette, type, figure design, district list, camera path) in a short plan before building.
