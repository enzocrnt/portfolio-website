export type Ctx = CanvasRenderingContext2D;
export type Rgb = [number, number, number];

export const TAU = Math.PI * 2;

export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

export const hex = (value: string): Rgb => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export const rgba = (c: Rgb, alpha = 1) => `rgba(${c.map(Math.round).join()},${alpha})`;

/** Draws once to a hidden canvas, so every frame only has to copy the result. */
export function prerender(width: number, height: number, paint: (g: Ctx) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const g = canvas.getContext("2d");
  if (g) paint(g);
  return canvas;
}

const glows = new Map<string, HTMLCanvasElement>();

/** Soft light. Each color's gradient is made once and then reused. */
export function glow(g: Ctx, x: number, y: number, radius: number, color: Rgb, alpha = 1) {
  const key = color.map((v) => Math.round(v / 12) * 12).join();
  let sprite = glows.get(key);
  if (!sprite) {
    sprite = prerender(128, 128, (q) => {
      const light = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      light.addColorStop(0, `rgba(${key},1)`);
      light.addColorStop(0.35, `rgba(${key},.42)`);
      light.addColorStop(0.7, `rgba(${key},.1)`);
      light.addColorStop(1, `rgba(${key},0)`);
      q.fillStyle = light;
      q.fillRect(0, 0, 128, 128);
    });
    glows.set(key, sprite);
  }
  g.globalAlpha = alpha;
  g.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  g.globalAlpha = 1;
}
