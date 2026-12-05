/**
 * JS mirror of the design tokens that the WebGL shader and cursor-glow math
 * need. CSS custom properties are not readable inside shader uniforms, so the
 * raw values live here too. Keep in sync with globals.css.
 */

export const palette = {
  background: "#07080A",
  surfaceRaised: "#0D0E11",
  card: "#111216",
  foreground: "#F4F4F5",
  coral: "#FF6363",
  coralDeep: "#FF8080",
  ok: "#59D499",
  info: "#56C2FF",
  warn: "#FFC531",
  illus: "#4D8DFF",
} as const;

/** sRGB hex → normalized [0,1] vec3 for shader uniforms. */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}
