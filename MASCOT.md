# One Pixel ("Pip") — Mascot Design & Architecture Spec

## 1. Concept & Name

- **Concept:** **One Pixel** — the portfolio's smallest visual unit, alive. Manav's site is built out of ordered 4×4 Bayer-dithered pixels (the fluid wave in `HeroFluidDither`, the `Logo` mark, `PixelDissolve`, and `FooterEarth`). Rather than importing a generic cartoon character, the mascot is a single chunky pixel from that field that gained awareness, grew a bright pixel face on its own body, and carries one stray spark of the hero wave's orange crest.
- **Short Call Name:** **Pip**
  - *Why "Pip":* A *pip* is literally the smallest visible dot or unit on a display, gauge, or die — short, tactile, and mechanical-meets-digital (fitting a mechanical engineering student building software tools). Unlike "Bit" (already used internally in `components/landing/bit.tsx` for an unused yellow blob), "Pip" avoids symbol collisions and gives the character an immediate, friendly three-letter name that matches a crisp square silhouette.
- **Personality:** Curious, tactile, and quietly helpful. Pip treats the viewport like a drafting table — he greets you once when the wave settles, rides along the section rail like a drafting cursor checking each milestone, pops apart into ordered Bayer pixels when poked, and drifts off to sleep at the edges if the page sits untouched. When you wander onto a missing route (404), he sits flattened on the baseline with his single orange spark dropped beside him.

---

## 2. Character Construction & Visual System

### Pixel Grid & Proportions
- **Logical grid:** `16 × 16` integer coordinates (`viewBox="0 0 16 16"`, rendered with `shapeRendering="crispEdges"`).
  - *Why `16 × 16`:* At the minimum required size of `16px`, one logical unit equals exactly one CSS pixel (`1:1`), eliminating sub-pixel blur. At `300px`, every edge stays razor-sharp vector geometry with zero anti-aliasing muddiness.
- **Core body:** `12 × 12` square occupying `x = 2..13`, `y = 3..14` (perfectly centered horizontally around `x = 7.5`, leaving `2` cols on left/right and `3` rows above + `1` row below for limbs, sparks, Zzzs, and Bayer dissolve scatter).
- **Surface shading (Bayer 4×4):** Computed with the exact `DITHER` matrix from `components/shared/logo.tsx` (`[0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]`):
  - Top-left crown (`y = 3..4`, `x = 2..5`) catches `--footer-earth-light` and `--footer-earth-ocean` highlights via Bayer threshold.
  - Upper/mid body transitions through `--footer-earth-ocean` and `--footer-earth-deep` so the interior face zone has high contrast against the bright face pixels in both light and dark themes.
  - Bottom-right edge (`x = 13`, `y = 14`) anchors the square in `--footer-earth-deep`.
- **Face composition:** Drawn directly in lighter pixels on the dark-blue body — `--footer-earth-cloud` (`246 251 255`) for primary eye/mouth pixels and `--footer-earth-light` (`169 220 249`) for soft lid, cheek, and glint accents.
- **The ONE Accent (Single Orange Pixel):**
  - Token: `rgb(var(--hero-wave-stop-5))` (`#d87652` light / `#eb9468` dark — the exact orange spark stop from `HeroFluidDither`).
  - Placement: Strictly **one `1 × 1` pixel** perched diagonally off his top-right corner at `(14, 2)` like a tiny crest spark.
  - State storytelling: In `surprised`, it hops up one row to `(14, 1)`. In `pointing`, it sits at the tip/above his crest. In `sad` (404), it falls to the ground beside him at `(14, 14)`.

### Strict Palette Lock
Zero new hues. Every rendered pixel uses only existing site CSS variables:
- `--footer-earth-deep` (`19 54 103`) — core shadow, bottom-right anchor, body dither darks
- `--footer-earth-ocean` (`35 112 190`) — body midtone
- `--footer-earth-light` (`169 220 249`) — top-left bevel highlight, eyelids, cheeks, trail fade
- `--footer-earth-cloud` (`246 251 255`) — primary eyes, mouth, die-cut sticker halo
- `--hero-wave-stop-5` (`216 118 82` / `235 148 104`) — the single orange spark pixel
- `--background` / `--foreground` — subtle ground shadow/contrast integration when needed

---

## 3. Expression Set (6 Pixel Faces)

All faces sit symmetrically inside `x = 4..11, y = 6..12` on the `12 × 12` body:

| Expression | Eyes (`cloud` / `light`) | Mouth / Extra | Character Read |
| :--- | :--- | :--- | :--- |
| **`idle`** | `1×2` vertical `cloud` pixels at `(5, 7..8)` and `(10, 7..8)` | Soft pixel smile: `(6,10)`, `(7..8,11)`, `(9,10)` in `cloud` | Friendly, alert, crisp even at 16px |
| **`laughing`** | `^ ^` pixel chevrons at `x=4..6` and `x=9..11` (`y=7..8`) | Open `cloud` grin `(6..9, 10..11)` + `light` cheek pixels at `(4,10)` and `(11,10)` | Joyful reaction on hover / About section |
| **`surprised`** | Wide `2×2` `cloud` eyes at `(4..5, 7..8)` and `(10..11, 7..8)` | `2×2` `cloud` "o" mouth at `(7..8, 10..11)` + orange pixel jumps to `(14, 1)` | Triggered on section boundary pop or wake-up |
| **`sleepy`** | Closed `2×1` `light` lids at `(4..5, 9)` and `(10..11, 9)` | Tiny `2×1` `light` mouth at `(7..8, 12)` + pixel `z` above right corner | Idle sleep state |
| **`focused`** | Narrow `2×1` `cloud` eyes shifted right at `(5..6, 8)` and `(10..11, 8)` | Flat `3×1` `light` mouth at `(7..9, 11)` | Active when reading Projects / Skills / GitHub |
| **`sad`** | Droopy `cloud` eyes `(5, 8..9)` + `(4, 9)` and `(10, 8..9)` + `(11, 9)` | Inverted `∩` frown `(6, 12)`, `(7..8, 11)`, `(9, 12)` + squashed `12×10` body | 404 lost state; orange spark dropped at `(14, 14)` |

---

## 4. Pose & State Set (6 Poses)

| Pose | Geometry & Silhouette |
| :--- | :--- |
| **`standing`** | Full `12×12` Bayer-dithered square (`x=2..13, y=3..14`), subtle 2px stub feet/base at `y=15` (`x=4..5`, `x=10..11` in `deep`), orange spark at `(14, 2)`. |
| **`waving`** | Body shifted slightly left (`x=1..12`), raised 3-pixel wave arm on right (`x=13..15, y=6..9`) that alternates angle during wave animation; orange spark above at `(13, 1)`. |
| **`running`** | Forward-leaning upper rows (`y=3..7` shifted `+1px`), alternating stride feet at `y=15`, and a 4-pixel Bayer-dithered trail shedding behind (`x=0..1`) in `ocean`/`light`. |
| **`mid-dissolve`** | Right/top core partially intact; left and bottom edges scatter outward by `1..2` grid cells ordered by the 4×4 Bayer threshold (`DITHER` index `0..15`), fading out half the cells. |
| **`asleep-dissolving`** | Body settled down `+1px` (`y=4..14`), sleepy face, outer perimeter pixels (`threshold < 0.35`) gently drifting 1px outward and pulsing in opacity as if dissolving back into the background grid. |
| **`pointing`** | Body anchored left (`x=1..12`), arm extended right (`x=13..15, y=9`) pointing cleanly toward the active section mark on the rail, orange spark at `(13, 2)`. |

---

## 5. Architecture Decision: React Component + Deterministic SVG Stickers

**Decision:** Build **both** from a single shared pixel-grid data module (`components/shared/one-pixel-data.ts`):
1. **Live React Component (`components/shared/one-pixel-mascot.tsx`):**
   - Renders crisp inline SVG `<rect>` cells on `viewBox="0 0 16 16"` with `shapeRendering="crispEdges"`.
   - Required because the site's micro-interactions demand per-pixel Bayer dissolve/reassemble staging, live eye blinks, pose/expression state transitions, pointer hover reactions, idle-sleep edge decay, and `motion/react` spring rides along the section rail — none of which an `<img>`-wrapped static SVG can drive per-pixel.
2. **Static Die-Cut SVG Stickers (`public/images/stickers/one-pixel-*.svg`, registered in `components/shared/site-sticker.tsx`):**
   - Four canonical sticker variants (`one-pixel-idle`, `one-pixel-waving`, `one-pixel-coding`, `one-pixel-sad`) generated from the exact same pixel matrix with a stepped `cloud` (`#f6fbff`) die-cut sticker outline and subtle `deep` drop shadow, matching `public/images/stickers/*.svg` conventions so `SiteSticker` can drop Pip anywhere a static sticker is needed.

---

## 6. Animation & Micro-Interaction Plan

All animations use `motion/react` (`LazyMotion` / `m` + `useSpring` + `useReducedMotion`) and respect `@media (prefers-reduced-motion: reduce)` and `lib/motion.ts` conventions.

1. **Idle Blink & Bob:**
   - Every ~4.5–6s (jitter-free timer), eyes momentarily close for `140ms` (skipped under reduced motion).
   - Subtle `1.5px` vertical float (`y` oscillation) while awake in `standing` / `pointing`, paused on hover/reduced motion.
2. **Bayer Dissolve-Out / Reassemble (Click Trick):**
   - Clicking Pip anywhere triggers a deterministic 4×4 Bayer dissolve cycle (`~560ms` total): pixels peel out in order of their Bayer threshold `(0..15)/16`, drifting 1–2 logical units outward before snapping back in reverse Bayer order (`~280ms` out, `~280ms` in).
   - Plays `/profile-pop.mp3` cleanly via a lightweight `playMascotPopSound()` helper (optional audio, non-blocking, identical pattern to `lib/copy-sound.ts`).
   - Under `prefers-reduced-motion: reduce`, click toggles a gentle static opacity pulse + immediate expression swap (`idle` → `laughing` → `idle`) without scatter motion.
3. **Hero Greeting (`components/landing/profile-banner.tsx`):**
   - Pip perches at the bottom-left edge of the wave banner (`left-6`), stepping down into the hero seam just as `HeroFluidDither` finishes its `0.65s` top-down Bayer materialize cascade.
   - He plays a single friendly `waving` greeting (`~1.8s`, waving arm 3 times with `idle`/`laughing` face), then settles into `standing` + `idle`. Hovering makes him `laughing`; clicking runs the Bayer dissolve trick.
   - Works cleanly on both desktop (`109px` zone → `56px` Pip) and mobile (`44px` Pip) without crowding `Hero`'s `text-2xl` H1 or greeting row.
4. **Scroll Companion (`components/landing/home-section-rail.tsx` + `components/section-rail.tsx`):**
   - On `lg+` viewports where the fixed section rail is visible, Pip rides vertically along the right edge of the rail track, spring-interpolated (`stiffness: 260, damping: 28`) to the currently active section dash.
   - When the active section changes, he briefly flashes `running` + `surprised` (`420ms`) as he hops to the new mark, then settles into a section-appropriate mood (`idle` on Top, `focused` on Projects/Skills/GitHub, `pointing` on Experience, `laughing` on About).
5. **404 Sad / Flat Variant (`app/not-found-content.tsx`):**
   - Pip sits above the `404 · Page not found` label in his `sad` expression + flattened `12×10` body with his single orange spark pixel fallen onto the ground beside him.
   - Hovering/focusing the "Back to home" button perks him up (`surprised` / `idle` with the spark lifted back up!); clicking him runs the Bayer dissolve & reassemble trick.
6. **Idle Sleep (Shared Hook `useMascotIdle`):**
   - Tracks page-wide user activity (`pointermove`, `scroll`, `keydown`, `pointerdown`, `focusin`) with passive listeners.
   - After `14s` without interaction, Pip transitions to `sleepy` + `asleep-dissolving` (edges gently pulsing/scattering via Bayer threshold). Any interaction immediately wakes him (`surprised` for `650ms`, then back to his active state). Disabled/static under `prefers-reduced-motion`.
