"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type Node = { a: number; r: number; s: number };

export function HeroGraphCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let t = 0;

    const size = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = Array.from({ length: 26 }, (_, i) => ({
        a: (i / 26) * Math.PI * 2,
        r: Math.min(width, height) * (0.32 + (0.12 * ((i * 7) % 5)) / 4),
        s: 0.1 + ((i * 13) % 7) / 60,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      nodes.forEach((n, i) => {
        const angle = n.a + t * n.s * 0.1;
        const px = cx + Math.cos(angle) * n.r * 1.5;
        const py = cy + Math.sin(angle) * n.r * 0.9;
        const f = (Math.sin(t * 0.8 + i * 1.7) + 1) / 2;

        ctx.strokeStyle = `rgba(232,180,111,${0.04 + f * 0.2})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        const k = (t * 0.5 + i * 0.13) % 1;
        ctx.fillStyle = "rgba(232,180,111,0.75)";
        ctx.beginPath();
        ctx.arc(px + (cx - px) * k, py + (cy - py) * k, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(205,211,230,${0.2 + f * 0.4})`;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const tick = () => {
      draw();
      if (!reduced) {
        t += 0.016;
        raf = requestAnimationFrame(tick);
      }
    };

    size();
    draw();
    if (!reduced) raf = requestAnimationFrame(tick);

    const onResize = () => {
      size();
      if (reduced) draw();
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced]);

  return (
    <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
  );
}
