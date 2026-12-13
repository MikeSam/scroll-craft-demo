# BRIEF: Ferrari 2026 (scroll-craft build)

> Status: **Interviewed brief.** The client's answers are below, in their words where they gave them.
> Where this brief is silent, the agent has **explicit creative delegation for the gaps only**
> (mark those decisions "Authored" in BRIEF.md). Do not re-ask what is answered here.
> Build name: `ferrari-2026`

---

## How to run this (for the human)

1. Put the skill in your project (Claude Code: `/plugin marketplace add nateherkai/scroll-craft`, then `/plugin install nateherk-design`).
2. Create `assets/raw/` in the project and drop in the files from the **Assets** table below.
3. Put this file in the project root and send the agent:

```
Use the scroll-craft skill. ferrari-2026-scrollcraft-brief.md is my Step 0 and Step 1
answers: copy it into the build folder as BRIEF.md and follow it. My assets are in
assets/raw/. Use my photos and the .glb only, no kie.ai generation. Ask me only about
things this brief does not answer.
```

---

## Step 0: the eight answers

**1. Vibe (3 to 5 words) + references**
Red heat, dark garage, precision.
References (not websites): a night-time pit garage lit only by the car; an F1 onboard at full throttle; a carbon-fibre weave seen up close; the reveal of a car under a red cover at a launch event.

**2. The scroll journey, in the client's words**
1. User opens the main page: it shows **Ferrari 2026** with some text.
2. Scroll down: Leclerc's car (`car1.png`) appears from the bottom on the left, the driver photo appears on the right. Some details about the driver, in a cool font. His signature (`sign1.svg`) is animated, as if being written.
3. Scroll down: the next driver (Hamilton) appears with the same idea, but driver on the left and car on the right.
4. Scroll down: both cars combine into one car, half #44 and half #16.
5. Scroll down: that car transforms into a 3D car (`.glb` model).

**3. Energy curve**
Calm and dark at the open (a held breath on the grid). Builds through the two drivers. Spikes at the merge. Peaks and stays loud at the 3D car, then settles into a confident, still final frame.

**4. Feeling, stage by stage, and the ONE moment**
See "Feeling curve" and "Peak" below. The moment to remember: **the flat photo of the car turns into a real 3D car you can spin.**

**5. One thing no other site does**
Two drivers' cars are welded together along one red line, and that same line becomes the axis the 3D car turns around.

**6. Distance from premium-minimal**
Close to premium-minimal, with a motorsport edge: big condensed type, race numbers used as graphic shapes, red light on near-black. Not maximalist, not retro.

**7. One unbroken world or distinct scenes?**
**Distinct scenes**, linked by one persistent element (the Seam, see Signature move). No continuous camera flight. No video generation.

**8. Assets the client already has**
Photos of both cars, both drivers, both signatures, and a 3D model of the car in `.glb`. **No generated assets.** All imagery comes from these files, plus stills rendered from the `.glb` where needed.

---

## Step 1: answers

- **What is it, and who is it for?** An unofficial fan site about the Scuderia Ferrari HP team's 2026 season, for F1 fans.
- **What must the visitor believe by the end?** "Two very different drivers, one red car."
- **What does the visitor do next?** One action: **Spin the SF-26** (drag the 3D car at the close). Secondary text link in the footer only: the official team page.
- **Art direction:** photographic world (the client's own photos) plus one real 3D render. No clay, no low-poly, no illustration.

### Journey (beats)

| # | Beat | What changes for the visitor |
|---|---|---|
| 1 | Anticipation | It's 2026, a new car, a new era. Something is hidden in the dark. |
| 2 | The leader | Meet Charles Leclerc, #16, the long-time Ferrari man. |
| 3 | The legend | Meet Lewis Hamilton, #44, the seven-time champion. |
| 4 | Union | The two become one car. |
| 5 | The machine (peak + close) | The car becomes real, in 3D, in your hands. |

---

## Feeling curve (write this before the score; one line per act)

| Act | Feeling | What on screen causes it |
|---|---|---|
| 1 Hero | Anticipation, held breath | Near-black frame, a rim-lit red silhouette of the car behind a huge "2026", barely moving |
| 2 Leclerc | Warmth, admiration | The car rises into the light from below; his name assembles; his signature writes itself in real time under your scroll |
| 3 Hamilton | Respect, gravity | A different entrance: the car arrives sideways, like rolling into the garage; portrait on the left, darker and slower |
| 4 Merge | Surprise, tension released | Two halves slide in from opposite edges and lock together on the red seam with a hard stop |
| 5 3D | Awe, then ownership | The flat photo peels away, the real 3D car is underneath, turns around the seam, and finally lets you spin it |

Adjacent acts must not share a feeling. Act 2 is warm and fast, Act 3 is heavy and slow: keep them different in pacing as well as layout.

**Authored silence:** after the merge locks (end of Act 4) hold the finished composite still for about 40vh of scroll. This is intentional, not dead scroll: it is the quiet before the peak.

## The peak

- **Sentence a visitor would say:** "You scroll and the photo of the car literally turns into a 3D car you can spin around."
- **Lives in:** Act 5. It gets the largest scroll span on the page, by a clear margin, and the 3D model is the main asset budget.

## Tell-someone sentence

"It's the site where Leclerc's and Hamilton's Ferraris get welded into one car that then comes alive in 3D."

---

## Grammar (suggested, agent to confirm)

The registry is empty (first build), so the fingerprint gate passes by default. Still record the row afterwards.

Suggested: a **custom "mirror and weld" grammar**, adapted from Split stage:
- **Structure:** two mirrored scenes (car/driver, then driver/car) that converge, then a resolve where the two sides fuse, then a dimensional reveal.
- **Chrome:** no nav bar. The **Seam** (a thin vertical Rosso line) is the only persistent chrome; small labels "16" and "44" sit either side of it during the driver acts. Small wordmark text top-left, non-sticky.
- **Hero:** layered depth (see Act 1).
- **Close:** the 3D car settles, the Seam disappears into it, and the page holds on the car with one CTA. No fade-out, no footer-as-ending.
- **Bans:** `01 / 05` counters, scroll cues/arrows/mouse icons, centred copy in every act, a continuous camera flight, more than one video `scrub` (there should be none).

If the agent prefers one of the eight standard grammars, explain the choice in the report.

---

## Score (device per act)

| Act | Span (approx.) | Device(s) | Why |
|---|---|---|---|
| 1 Hero | 120vh | `parallax` (layered planes) + `kinetic` | Depth in the first frame; the headline assembles as the silhouette brightens |
| 2 Leclerc | 260vh | `pin` + custom rise + signature draw (stroke on `--sc-p`) | The car rising from below is the client's image; the frame holds while details land |
| 3 Hamilton | 240vh | `pan` (car travels in laterally from the right) + `parallax` portrait | Mirrors Act 2's layout, but a different verb, so the same device does not repeat twice in a row |
| 4 Merge | 200vh (incl. 40vh silence) | `reveal` (clip-path halves on the seam) | A wipe is a change of state; the merge is literally one |
| 5 3D + close | 420vh, the largest | Custom WebGL scrub (three.js, rotation driven by `--sc-p`) + pointer drag at the end | Peak; needs the most room |
| Background | whole page | `drift` | The page ground shifts from near-black to deep red and back as acts change |

Total about 12.4vh over 5 acts. Keep it out of the 13.6 to 13.8vh band.

> **Note to agent:** the client asked for Act 3 to be "the same idea" as Act 2. Keep the mirrored layout, the same type system and the same signature effect, but change the car's entrance (lateral instead of from below) so we keep the "no device twice in a row" rule. If the client asks for an identical rise, follow the client.

---

## Act-by-act choreography

Progress `p` = 0 to 1 within each act (the engine's `--sc-p`).

### Act 1: Hero, "Ferrari 2026"
- **Planes (back to front):** (a) radial gradient, Rosso core fading to near-black edges; (b) giant outlined "2026" in the display font, behind the car; (c) the car silhouette: a still rendered from the `.glb`, head-on, lit only with a red rim light (it teases the finale); (d) foreground grain and a thin heat-haze or light-streak layer at low opacity.
- **Motion:** p 0 to 1: "2026" scales 1.0 to 1.08 and moves up slowly; the silhouette moves up faster and its rim light brightens (opacity 0.35 to 1); foreground moves fastest. Small, restrained differences.
- **Copy (real HTML, left-aligned, lower third):**
  - H1: **Ferrari 2026**
  - Line: SF-26. The first Ferrari built for Formula 1's new rules.
  - Small: The 72nd Formula 1 car from Maranello.
- No scroll cue.

### Act 2: Charles Leclerc (car left, driver right)
- The Seam appears at centre (draws top to bottom, p 0 to 0.1).
- **Car (`car1`, alpha cutout), left column:** rises from below the viewport, p 0.05 to 0.45, easing out, with a slight scale 0.92 to 1. A soft red floor reflection/glow under the tyres keeps it grounded (shared contact line).
- **Driver (`driver1`, alpha cutout), right column:** p 0.15 to 0.5, fades in and moves up 40px. Duotone treatment (near-black shadows, warm highlights) so both driver photos match.
- **Race number "16":** huge, outlined, behind the driver, slight parallax.
- **Name:** "CHARLES / LECLERC" assembles letter by letter (`kinetic`), p 0.3 to 0.6.
- **Details (3 or 4 short lines, see Fact sheet):** stagger in p 0.5 to 0.75.
- **Signature (`sign1`):** writes itself p 0.6 to 0.95 under the details, in warm white ink. Scroll-scrubbed, so scrolling back un-writes it. Technique below.
- Anchor: copy trails right, under the portrait.

### Act 3: Lewis Hamilton (driver left, car right)
- **Car (`car2`, alpha cutout), right column:** travels in from beyond the right edge, p 0.05 to 0.5, decelerating to a stop, with a subtle motion blur on entry that clears as it stops (CSS filter on the cutout, not on text).
- **Driver (`driver2`), left column:** parallax portrait, moving slower than the page; same duotone.
- **Race number "44"** behind the portrait. Name "LEWIS / HAMILTON" assembles. Details stagger. **Signature (`sign2`)** writes itself, same technique as Act 2.
- Slower pacing than Act 2 (longer holds, smaller movements).
- Anchor: copy leads left.

### Act 4: The weld, half #44 + half #16
- Pinned. Both cars are re-shown from the **same camera angle** (see Assets: merge requirement).
- p 0 to 0.55: the #16 car slides in from the left, clipped to the left of the Seam; the #44 car slides in from the right, clipped to the right of the Seam (`clip-path: inset()`, transform only).
- p 0.55: they meet. Hard stop: a 1-frame flash along the Seam line only (no full-screen flash), and a tiny 4px settle.
- Copy appears once locked, short: "16 + 44. One car."
- p 0.75 to 1: **authored silence**, the composite holds still.

### Act 5: The machine (peak) and the close
- **p 0 to 0.15, the handoff:** the 3D model loads already rendered at the exact camera, FOV and framing of the merged photo, positioned under it. The photo halves peel away from the Seam outward (clip-path), revealing the live 3D car underneath. The registration must be close enough that the visitor reads it as the photo becoming 3D, not as a cut.
- **p 0.15 to 0.8:** scroll rotates the model around a vertical axis placed exactly on the Seam (head-on, three-quarter, side profile, rear three-quarter, ending at a hero three-quarter). Camera dolly-in slightly. The Seam line fades out as the car turns: it "becomes" the axis. Real lighting: one warm key, red rim, a soft floor shadow. Short callouts (text, real HTML) can pin to the car at side-profile: e.g. "New-era aero", "Ferrari power unit".
- **p 0.8 to 1, the close:** rotation stops on the hero angle and the page holds. Large type: **Forza Ferrari.** One CTA: **Spin the SF-26** (enables drag-to-rotate with inertia; scroll keeps working). Small footer line below.
- WebGL: pause rendering when offscreen, cap pixel ratio at 2, no permanent `preserveDrawingBuffer`. Poster image fallback if WebGL fails or the model is still loading.

---

## Signature move: "The Seam"

One thin vertical Rosso line, bespoke to this site (page-local JS on `--sc-p`, engine untouched):
1. Acts 2 and 3: it divides car from driver and carries the 16 / 44 labels.
2. Act 4: it is the line the two halves weld along.
3. Act 5: it is the axis the 3D car turns around, and it disappears into the car.

The autograph drawing is a supporting effect, not the signature move.

---

## Design tokens

Ferrari colours: Rosso on near-black, red and dark gradients for **backgrounds only** (no gradient text, no neon glow).

```css
:root {
  --sc-canvas:     #0B0707;  /* near-black, warm, never pure black */
  --sc-surface:    #1A0C0B;  /* garage dark red-black */
  --sc-ink:        #F7EFEA;  /* warm white */
  --sc-ink-soft:   #BFA7A1;  /* tinted secondary text */
  --sc-accent:     #DC0000;  /* Rosso */
  --sc-accent-ink: #FFF7F2;  /* text on red */
  --sc-font-display: "Big Shoulders Display", system-ui, sans-serif;  /* condensed, livery feel, for names & numbers */
  --sc-font-text:    "Geist", system-ui, sans-serif;
}
```

Background gradients (examples): `radial-gradient(120% 80% at 50% 60%, #7A0000 0%, #2A0505 45%, #0B0707 80%)`, and a deeper `#DC0000` core only behind the merge and the 3D car. Contrast must still pass on the composited page (the harness checks it).

---

## Assets (`assets/raw/`)

| File | What | Requirements |
|---|---|---|
| `car1.png` | Leclerc's car (#16) | Highest resolution available. Agent makes a real alpha cutout (check the alpha, no halos). |
| `car2.png` | Hamilton's car (#44) | Same. |
| `driver1.avif` | Leclerc portrait | Upper body, plain-ish background preferred. Alpha cutout + duotone. |
| `driver2.avif` | Hamilton portrait | Same framing as driver1 if possible. |
| `sign1.svg` | Leclerc autograph | Dark ink on light paper, high contrast, scanned flat. |
| `sign2.svg` | Hamilton autograph | Same. (If missing, ask the client; do not invent a signature.) |
| `f1_2026_sf26.glb` | 3D car model | Agent compresses it (gltf-transform, Draco or meshopt; textures to WebP/KTX2), target under about 8 MB. |

**Merge requirement (Act 4):** the two car images must share the same angle and scale, ideally **head-on** so the split runs down the car's centreline. If `car1`/`car2` do not match each other, the agent should either (a) ask the client for a matching pair, or (b) render both halves from the `.glb` at the head-on camera and apply the 16 and 44 markings as decals or SVG overlays. Option (b) also guarantees a perfect handoff to the 3D car in Act 5.

**Signature animation technique:** signature already animated in svg files

---

## Fact sheet (verified; only real numbers on the page)

Use short lines like these. No invented stats, no counters without real figures.

**Charles Leclerc**
- #16. Monégasque, born 16 October 1997, Monte Carlo.
- At Ferrari since 2019. 2026 was his eighth season with the team.
- 2026 highlight: won the British Grand Prix at Silverstone.

**Lewis Hamilton**
- #44. British, born 7 January 1985, Stevenage.
- Seven-time World Champion. Joined Ferrari in 2025.
- 2026 highlights: won the Spanish Grand Prix in Barcelona; took his first pole position for Ferrari; finished 5th in the championship with 283 points.

**SF-26**
- Launched 23 January 2026 at Maranello / Fiorano. Ferrari's 72nd Formula 1 car and the first designed under the 2026 regulations. Glossy red livery.

Agent: check any figure you add against an official source (formula1.com, ferrari.com) before it goes on the page.

---

## Mobile and reduced motion

- **Mobile (390px):** stack instead of split. Car on top, driver below, the Seam becomes a horizontal line between them. Merge in Act 4 still works head-on (left/right halves). In Act 5, shorter span, lower pixel ratio, drag enabled from the start.
- **Reduced motion:** no pinning beyond what content needs; show each act's final composition (car + driver + full signature visible, merged car still image, 3D car shown at the hero angle with drag optional). No essential content hidden.

## Hard constraints (from the client and the skill)

- No em dashes in any visible copy. No scroll cue. No section counters. No gradient text, no neon glow, no full-screen dark overlay for contrast (scrim only behind text).
- All text is real HTML, never baked into images.
- No audio.
- **Fan site:** footer reads "Unofficial fan site. Not affiliated with Scuderia Ferrari HP, Ferrari S.p.A. or Formula 1." Do not use the Prancing Horse shield or the official Ferrari wordmark as a logo unless the client confirms they have the rights. Set "Ferrari" in our own display font.

## Open items for the client (the agent asks only these if still unknown)

1. Do `car1.png` and `car2.png` show the same angle? If not, is merge option (b) (render both halves from the `.glb`) OK?
2. Is there a `sign2.svg` for Hamilton?
3. Does the 3D model carry the 2026 livery, or a generic one? (It changes whether the head-on handoff matches the photos.)

## Report expectations

Follow the skill's Output section: grammar and why, signature move, gate result, journey, feeling curve vs felt curve, score, what was verified (desktop, 390px mobile, reduced motion) and what was not (a real phone). Then append the build's row to `FINGERPRINTS.md`.
