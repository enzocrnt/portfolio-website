import { seededRandom } from "../random";
import { prerender as prerenderAt, TAU, type Ctx } from "./draw";

/** Wall images repeat after this many pixels. */
export const TILE = 1800;
const ROCK = "#05060a";

/** `density` is how many image pixels to use per screen pixel. */
function prerender(width: number, density: number, paint: (g: Ctx) => void) {
  return prerenderAt(Math.ceil(width * density), TILE * density, (g) => {
    g.scale(density, density);
    paint(g);
  });
}

/** A ledge sticking out of the wall. `x` is where it leaves the rock, and `reach` is negative when it points left. */
export type Ledge = { x: number; y: number; reach: number };

/** Both cave walls with ledges, stalactites and grass, and where the ledges are. */
export function paintWall(width: number, base: number, sway: number, seed: number, size: number, density: number) {
  const ledges: Ledge[] = [];
  const image = prerender(width, density, (g) => {
    const random = seededRandom(seed);
    const phases = Array.from({ length: 14 }, () => random() * TAU);
    const edge = (y: number, side: number) => {
      let v = 0;
      for (let j = 1; j < 7; j++) v += Math.sin((y / TILE) * TAU * j + phases[j + side * 7]) / j;
      return base + sway * v * 0.6 + Math.sin((y / TILE) * TAU * 37 + phases[0]) * 3;
    };

    g.fillStyle = ROCK;
    for (const side of [0, 1]) {
      const x = (v: number) => (side ? width - v : v);
      g.beginPath();
      g.moveTo(x(-5), -10);
      for (let y = -10; y <= TILE + 10; y += 12) g.lineTo(x(edge(y, side)), y);
      g.lineTo(x(-5), TILE + 10);
      g.fill();

      for (let i = 0; i < 6; i++) {
        const y = 140 + (i * (TILE - 240)) / 6 + random() * 110;
        const length = (50 + random() * 150) * size;
        const from = edge(y, side) - 24;
        ledges.push({ x: x(from), y, reach: side ? -length : length });
        g.beginPath();
        g.moveTo(x(from), y - 9);
        g.lineTo(x(from + length), y - 3);
        g.quadraticCurveTo(x(from + length * 0.9), y + 16, x(from + length * 0.62), y + 18);
        g.quadraticCurveTo(x(from + length * 0.2), y + 30, x(from), y + 120 * size);
        g.fill();
        for (let k = 0; k < 5; k++) {
          const tip = from + length * (0.12 + k * 0.17);
          const h = (18 + random() * 70) * size;
          const w = 5 + random() * 8;
          g.beginPath();
          g.moveTo(x(tip - w), y + 6);
          g.lineTo(x(tip), y + 14 + h);
          g.lineTo(x(tip + w), y + 6);
          g.fill();
        }
        for (let k = 0; k < 4; k++) {
          const root = from + length * (0.2 + random() * 0.75);
          const h = 8 + random() * 24;
          g.beginPath();
          g.moveTo(x(root), y);
          g.quadraticCurveTo(x(root + 3), y - h * 0.6, x(root + (random() - 0.5) * 18), y - h);
          g.quadraticCurveTo(x(root + 8), y - h * 0.5, x(root + 5), y);
          g.fill();
        }
      }
    }
  });
  return { image, ledges };
}

/** Broken pillars and arches, far away in the middle. */
export function paintRuins(width: number, scale: number, density: number) {
  return prerender(width, density, (g) => {
    const random = seededRandom(5);
    g.fillStyle = g.strokeStyle = ROCK;
    for (let i = 0; i < 4; i++) {
      const x = width * (0.2 + 0.2 * i) + (random() - 0.5) * 80;
      const w = (26 + random() * 34) * scale;
      const y = i * 430 + 60;
      const h = 360;
      g.fillRect(x - w / 2, y, w, h);
      g.beginPath();
      g.moveTo(x - w * 1.4, y);
      g.lineTo(x + w * 1.4, y);
      g.lineTo(x + w * 0.6, y + 34);
      g.lineTo(x - w * 0.6, y + 34);
      g.fill();
      g.beginPath();
      g.moveTo(x - w / 2, y + h - 1);
      g.lineTo(x - w * 0.2, y + h + 26);
      g.lineTo(x + w * 0.1, y + h + 4);
      g.lineTo(x + w * 0.3, y + h + 38);
      g.lineTo(x + w / 2, y + h - 1);
      g.fill();
      g.lineWidth = 10 * scale;
      g.beginPath();
      g.arc(x + width * 0.1, y + width * 0.1, width * 0.1, Math.PI, TAU);
      g.stroke();
    }
  });
}

export function drawTiled(g: Ctx, image: HTMLCanvasElement, scroll: number, height: number) {
  let y = ((-scroll % TILE) + TILE) % TILE - TILE;
  const density = image.height / TILE;
  const width = image.width / density;
  /* Whole image pixels copy much faster than blended ones. */
  for (; y < height; y += TILE) g.drawImage(image, 0, Math.round(y * density) / density, width, TILE);
}
