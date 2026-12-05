"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { palette, hexToRgb } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

/**
 * Volumetric hero: 4-6 large diagonal coral ribbons with soft, noisy, glowing
 * edges; bright core / darker rim shading; chromatic edge tint (blue + magenta
 * on the shadow side); animated grain; slow drift and eased pointer parallax.
 *
 * - LCP-safe: the headline renders in the DOM; this mounts after.
 * - Pauses the render loop when off-screen; DPR capped at 2.
 * - Falls back to a static CSS ribbon gradient with no WebGL / reduced motion.
 */
export function HeroShader({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const { Renderer, Program, Mesh, Triangle } = await import("ogl");
      if (cancelled) return;

      let renderer: InstanceType<typeof Renderer>;
      try {
        renderer = new Renderer({
          canvas,
          alpha: false,
          antialias: false,
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        });
      } catch {
        return; // no WebGL — CSS fallback stays visible
      }

      const gl = renderer.gl;
      const coral = hexToRgb(palette.coral);
      const magenta = hexToRgb("#B0268C");
      const blue = hexToRgb("#4D8DFF");
      const bg = hexToRgb(palette.background);

      const vertex = /* glsl */ `
        attribute vec2 position;
        void main() { gl_Position = vec4(position, 0.0, 1.0); }
      `;

      const fragment = /* glsl */ `
        precision highp float;
        uniform vec2 uRes;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform vec3 uCoral;
        uniform vec3 uMagenta;
        uniform vec3 uBlue;
        uniform vec3 uBg;

        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p), f = fract(p);
          vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
                     mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
        }
        float fbm(vec2 p){
          float v = 0.0, a = 0.5;
          for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.03; a *= 0.5; }
          return v;
        }

        void main() {
          vec2 uv = gl_FragCoord.xy / uRes.xy;
          vec2 asp = vec2(uRes.x/uRes.y, 1.0);
          vec2 p = (uv - 0.5) * asp;

          float t = uTime * 0.05;

          // ease pointer parallax (bounded)
          vec2 par = (uMouse - 0.5) * 0.10;

          // rotate to the diagonal
          float ang = -0.62;
          mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
          vec2 rp = R * p;

          // organic noisy edges
          float n  = fbm(vec2(rp.x*1.2 + t,       rp.y*2.2 - t*0.6));
          float n2 = fbm(vec2(rp.x*2.4 - t*0.8,   rp.y*4.0 + t));
          float n3 = fbm(vec2(rp.x*0.7 + t*0.4,   rp.y*1.3 + t*0.5));

          float coord = rp.x + n*0.20 + par.x + rp.y*0.15 + par.y*0.3;

          float freq = 2.35;
          float band = coord * freq;
          float idx  = floor(band);
          float f    = fract(band) - 0.5;

          // per-ribbon width via hash -> variety
          float rnd   = hash(vec2(idx, 3.0));
          float halfW = 0.16 + rnd*0.24;
          float d     = abs(f);

          float core = smoothstep(halfW, 0.0, d);
          float glow = exp(-d*d*9.0);
          float rim  = smoothstep(halfW*1.2, halfW, d);

          // vertical falloff so ribbons bloom from the lower field and fade
          float falloff = smoothstep(1.25, -0.15, abs(rp.y + 0.05))
                        * smoothstep(-1.0, 0.5, rp.y);

          float mask = (core*0.85 + glow*0.55) * falloff;

          // volumetric shading: brighter toward the top-left light
          float light = 0.45 + 0.55 * uv.y;
          float shadowSide = smoothstep(0.55, 0.05, uv.y) * smoothstep(0.35, 0.9, uv.x);

          vec3 rc = uCoral * (0.45 + light*0.85);
          rc = mix(rc, uMagenta, clamp(shadowSide*0.4 + n3*0.18, 0.0, 0.6));
          rc += uBlue * pow(clamp(d / max(halfW, 0.001), 0.0, 1.0), 3.0) * 0.30;
          // rim darkening -> depth
          rc *= mix(1.0, 0.55, rim * 0.8);

          float grain = (hash(uv*uRes + uTime) - 0.5) * 0.07;

          vec3 col = uBg;
          col = mix(col, rc, clamp(mask, 0.0, 1.0));
          col += uCoral * core*core*falloff*0.35; // hot core bloom
          col += grain;

          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const program = new Program(gl, {
        vertex,
        fragment,
        uniforms: {
          uRes: { value: [1, 1] },
          uTime: { value: 0 },
          uMouse: { value: [0.5, 0.5] },
          uCoral: { value: coral },
          uMagenta: { value: magenta },
          uBlue: { value: blue },
          uBg: { value: bg },
        },
      });

      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      const resize = () => {
        const { clientWidth, clientHeight } = canvas;
        renderer.setSize(clientWidth, clientHeight);
        program.uniforms.uRes.value = [clientWidth, clientHeight];
      };
      resize();
      window.addEventListener("resize", resize);

      const target = { x: 0.5, y: 0.5 };
      const cur = { x: 0.5, y: 0.5 };
      const onMove = (e: PointerEvent) => {
        target.x = e.clientX / window.innerWidth;
        target.y = 1 - e.clientY / window.innerHeight;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0 }
      );
      io.observe(canvas);

      let raf = 0;
      const start = performance.now();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        cur.x += (target.x - cur.x) * 0.035;
        cur.y += (target.y - cur.y) * 0.035;
        program.uniforms.uTime.value = (performance.now() - start) / 1000;
        program.uniforms.uMouse.value = [cur.x, cur.y];
        renderer.render({ scene: mesh });
      };
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        try {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
          /* ignore */
        }
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [reduced]);

  return (
    <div className={cn("absolute inset-0 -z-10 overflow-hidden", className)}>
      {/* static CSS fallback — before WebGL mounts and when disabled */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 118%, rgba(255,99,99,0.42), transparent 58%), radial-gradient(80% 60% at 20% 30%, rgba(176,38,140,0.22), transparent 60%), repeating-linear-gradient(58deg, rgba(255,99,99,0.10) 0px, rgba(255,99,99,0.10) 60px, transparent 60px, transparent 150px), #07080A",
        }}
      />
      {!reduced && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          aria-hidden
        />
      )}
      {/* heavier local grain over the ribbons */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.18] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      {/* vignette + fade to page at the bottom edge */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 120% at 50% 40%, transparent 55%, rgba(7,8,10,0.7) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-background"
      />
    </div>
  );
}
