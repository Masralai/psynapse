# ATMOSPHERE — the lighting & depth system

This note documents the reusable atmosphere primitives so every section uses
the same colour-field, grain, spotlight and beam language. They live in
`src/components/atmosphere/`.

The goal: no section is a flat rectangle on black. Each section owns a soft
colour field, and the whole page shares one grain, one spotlight behaviour and
one set of border beams — so the site reads as a single lit environment rather
than a stack of cards.

---

## Colour fields — `ColorField.tsx`

Each section gets one large, soft, blurred gradient field behind its content.

- Composed of **three overlapping radial blobs** (600–1200px) blurred
  `blur-[120px]`, drifting slowly on `fieldDriftA` / `fieldDriftB` (32–40s
  loops, `transform` only).
- Fades to the base background at top and bottom so adjacent sections blend with
  **no hard seams**.
- `tone` picks the palette. Section → tone mapping (from the brief):

  | Section            | Field tone        |
  | ------------------ | ----------------- |
  | Hero               | coral + magenta   |
  | Command palette    | neutral / coral   |
  | Citations          | blue              |
  | Source types       | per-card tints    |
  | Agent              | green + teal      |
  | Run it your way    | electric blue     |
  | Principles         | neutral           |
  | Closing            | coral             |

- Respects reduced motion: the global rule freezes the drift; the field still
  renders as a static gradient (sections never go blank).

## Grain — `Grain.tsx`

One fixed full-page noise overlay (SVG `feTurbulence`), **4–7% opacity**,
`mix-blend-mode: overlay`, above the content (`z-60`). Rendered once in the
landing page shell. Heavier grain is added locally on the hero and closing
ribbons via a second, denser overlay inside those components.

## Spotlights — `Spotlight.tsx` and `CursorGlowCard.tsx`

- `Spotlight` — a large faint radial highlight that follows the pointer within a
  section (hero, big panels). Pointer-only; no effect on touch.
- `CursorGlowCard` (in `components/motion/`) — per-card pointer spotlight used by
  the source cards and output tiles.

Both write CSS custom properties on move and never trigger React re-renders.

## Border beams — `BorderBeam.tsx`

A travelling-light 1px ring: a conic gradient masked to the border box, rotating
on `beamSpin` (4–6s). Used on the command palette frame, the active source card
and the primary CTA. Subtle by contract — never a hard neon outline.

## Particles — `Particles.tsx`

A sparse canvas starfield (60–120 points) with very slow upward drift and
depth-based pointer parallax. Used in the hero, the product reveal and the
closing section. DPR capped at 2, render loop pauses off-screen, and it does not
mount at all under reduced motion.

## Glass layering

Panels are translucent fills with backdrop blur, a 1px top highlight
(`glass-top`, `inset 0 1px 0 rgba(255,255,255,0.06)`), a 1px inner stroke and a
faint top-left reflection. Where it helps, two or three panels are stacked with
a small depth offset (a dock under the palette, a chip above a card).

## Vignette & falloff

Every section darkens toward its edges and lets the field fade to
`--background`, so the page flows. The hero and closing add a stronger vignette
plus a floor glow beneath the product mockup / ribbon.

## Hairline grids

`hairline-grid` and `dot-grid` utilities (in `globals.css`) back the FIG panels
and principles tiles. Grid lines fade at the edges via a mask and draw in on
section entry.

---

## Rules of thumb

- **Animate `transform` and `opacity` only** (plus shader uniforms). Fields
  drift with `transform`; beams rotate a CSS `@property` angle.
- **One field per section.** Do not stack two competing atmospheres.
- **Accent discipline:** coral is the hero/brand colour and appears at most once
  or twice per viewport. Other sections lean on their own field tone as the
  secondary accent.
- **Contrast:** body text stays ≥ 4.5:1 against its local background, including
  over fields and grain.
- **Reduced motion:** every primitive degrades to a static, still-composed state.
- **Print / no-JS:** fields are CSS and render; JS-only layers (particles,
  shader) hide but never leave an empty block.
- **No emojis** in any atmosphere copy, label or alt text.
