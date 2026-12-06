# ATMOSPHERE — the lighting & depth system

This note documents the reusable atmosphere primitives in
`src/components/atmosphere/` and how the current landing UI actually uses them.
The goal is a single dark, lit environment (not flat stacked rectangles) while
keeping the implementation honest about what is wired today.

The landing page is composed in `src/app/page.tsx`. The app shell
(`src/app/(app)/…`) keeps the same dark token system but stays fast/restrained
(no landing-only parallax or scroll-jacking).

---

## Current usage (landing)

| Surface | Atmosphere in use |
| --- | --- |
| Page shell (`app/page.tsx`) | `Grain` mounted once, above content. |
| Hero (`components/landing/Hero.tsx`) | `Particles` (`count={70}`) behind the hero content/mockup. |
| Command palette (`components/landing/CommandPaletteDemo.tsx`) | `ColorField` (default), `KeyboardGraphic` behind the dock, `BorderBeam` on the palette frame. |
| Citations (`components/landing/CitationsDemo.tsx`) | No atmosphere primitives; uses layout + SVG citation threads. |
| Source types (`components/landing/SourceCarousel.tsx`) | No atmosphere primitives. |
| Agent (`components/landing/ResearchChatMock.tsx`) | No atmosphere primitives. |
| Scroll reveal (`components/landing/ScrollReveal.tsx`) | `ColorField` (`intensity={0.5}`, `still`). |
| Principles (`components/landing/Principles.tsx`) | `ColorField` (`intensity={0.6}`) + `KeyboardGraphic` behind tiles. |
| Run it your way (`components/landing/RunItYourWay.tsx`) | No atmosphere primitives. |
| Closing (`components/landing/FinalCTA.tsx`) | No atmosphere primitives. |
| Footer (`components/landing/SiteFooter.tsx`) | Plain hairline/footer treatment. |

`DeveloperGrid` (`components/landing/DeveloperGrid.tsx`) uses `hairline-grid` /
`dot-grid` and line-art visuals, but it is currently commented out in
`app/page.tsx`.

---

## Primitives

### Color field — `ColorField.tsx`

`ColorField` renders a large, soft, blurred colour field behind section content.

- Composed of **three overlapping radial blobs** (large viewport-sized circles)
  blurred with `blur-[120px]` / `blur-[130px]`.
- Blobs drift slowly via CSS keyframes (`fieldDriftA` / `fieldDriftB`) using
  `transform` only; drift is disabled when `still` is set.
- Edges fade to the base background (`from-background/40 ... to-background/60`)
  so adjacent sections blend without hard seams.
- Props: `intensity` (opacity multiplier, default `1`) and `still` (disable
  drift). There is no per-section `tone` prop in the current implementation; the
  palette is fixed to the shared coral/neutral field values in the component.
- Reduced motion is handled globally by `globals.css` (animations collapse), so
  the field remains as a static gradient.

### Grain — `Grain.tsx`

`Grain` is a fixed, full-page SVG noise overlay (`feTurbulence`) rendered once in
the landing page shell.

- Fixed position, `inset-0`, `z-[60]`, `pointer-events-none`.
- Low-opacity overlay (`opacity-[0.05]`) with `mix-blend-overlay`.
- No local heavier grain overlays are currently mounted in hero/closing.

### Particles — `Particles.tsx`

`Particles` is a sparse canvas starfield for ambient depth.

- Draws small drifting points with a DPR cap of 2.
- Tracks pointer position for subtle depth/parallax (transform-like visual
  offset, no React re-render loop).
- Pauses rendering when off-screen via `IntersectionObserver`.
- Returns `null` under `prefers-reduced-motion`.
- Currently used only in the hero.

### Border beam — `BorderBeam.tsx`

`BorderBeam` is a subtle travelling-light 1px border treatment.

- A conic gradient masked to the border box, animated by `beamSpin` over the
  CSS `--beam-angle` property.
- Configurable `duration`, `color`, and `radius`.
- Currently used on the command palette frame.

### Spotlight — `Spotlight.tsx`

`Spotlight` is a pointer-tracked radial highlight that writes CSS custom
properties (`--sx`, `--sy`, `--so`) on move.

- Pointer-only (`mouse`), no React re-render on movement.
- Available as a primitive, but not currently mounted in the landing UI.

### Keyboard graphic — `KeyboardGraphic.tsx`

`KeyboardGraphic` is an atmospheric keyboard silhouette used behind product
moments.

- Renders rows of dim key caps with optional `litKeys` highlighting.
- Supports overall `opacity` control.
- Currently used in the command palette demo and principles section.

### Section shell — `SectionShell.tsx`

`SectionShell` is the shared section composition wrapper (eyebrow, two-tone
heading, supporting copy, content slot). It is not a lighting effect itself, but
it keeps section spacing/typography consistent so atmosphere layers sit behind a
predictable layout.

---

## Related UI primitives

### Cursor glow card — `components/motion/CursorGlowCard.tsx`

`CursorGlowCard` paints a pointer-following radial glow via CSS variables. It is
used by `components/common/GlowCard.tsx`, which provides the machined-glass card
surface (`glass-top`, hairline border, blur) used in app UI cards (not the
current landing source carousel).

---

## Base atmosphere & utilities (`globals.css`)

- `body` applies a fixed, subtle coral radial background wash over the dark base.
- `.glass-top` adds a 1px top highlight for translucent panels.
- `.hairline-grid` and `.dot-grid` provide structural background patterns; grid
  usage is currently present in `DeveloperGrid`.
- `.edge-gradient` and `.sheen` exist as subtle accent utilities.
- Motion tokens are mirrored in `src/lib/motion.ts` and CSS vars; animations use
  tokenized durations/easings.

---

## Rules of thumb

- **Animate `transform` and `opacity` only** (plus CSS custom-property-driven
  beam angle). Color-field drift and beams follow this rule.
- **One field per section.** Only add `ColorField` where a section needs a
  dedicated wash.
- **Accent discipline.** Coral remains the primary brand/focus accent; keep it
  scarce (primary CTA/focus/brand moments), with neutral structure elsewhere.
- **Contrast.** Body text must stay readable against local backgrounds/overlays.
- **Reduced motion.** Global reduced-motion rules disable non-essential motion;
  `Particles` does not mount when reduced motion is preferred.
- **Layering.** Grain sits above page content; atmosphere layers sit behind
  section content (`-z` / pointer-events-none).
- **No emojis** in atmosphere/UI copy or labels.
- **Keep docs in sync.** When wiring or removing an atmosphere primitive, update
  this file to match the actual landing composition.
