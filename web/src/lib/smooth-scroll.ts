"use client";

import { useEffect } from "react";

/**
 * Smooth scroll (Lenis) synced with GSAP ScrollTrigger on a single RAF loop.
 * Marketing pages only — never mount inside the app shell.
 * Respects prefers-reduced-motion (no smooth scroll).
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let cleanup = () => {};

    // Dynamic imports keep GSAP/Lenis out of the app bundle and out of SSR.
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });

      lenis.on("scroll", ScrollTrigger.update);

      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    })();

    return () => cleanup();
  }, [enabled]);
}
