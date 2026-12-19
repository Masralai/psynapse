"use client";

import { useSmoothScroll } from "@/lib/smooth-scroll";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

export function SiteMotion() {
  const reduced = usePrefersReducedMotion();
  useSmoothScroll(!reduced);
  return null;
}
