/**
 * Motion tokens — the single source of truth for durations and easings.
 * Every animation in the app imports from here. No ad-hoc values.
 *
 * Mirrors the CSS vars in globals.css (--motion-*, --ease-*). Keep in sync.
 */

export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.7,
  cinematic: 1.2,
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
} as const;

export const stagger = {
  tight: 0.02,
  base: 0.05,
  loose: 0.08,
} as const;

/** Framer Motion transition presets. No springs — weighted and smooth. */
export const transitions = {
  fast: { duration: duration.fast, ease: ease.out },
  base: { duration: duration.base, ease: ease.out },
  slow: { duration: duration.slow, ease: ease.out },
  cinematic: { duration: duration.cinematic, ease: ease.inOut },
} as const;

/** App-UI timings are tighter than the marketing site. */
export const appMotion = {
  ui: { duration: 0.16, ease: ease.out },
  panel: { duration: 0.5, ease: ease.out },
  listStagger: 0.02,
} as const;
