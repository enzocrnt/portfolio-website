import { seededRandom } from "./random";

/** SVG path for four wobbly sides and a small curl in every corner. */
export function drawnFramePath(width: number, height: number, inset: number, seed: number) {
  const random = seededRandom(seed);
  const wobble = () => (random() - 0.5) * 5;
  let d = "";

  const side = (x1: number, y1: number, x2: number, y2: number) => {
    const steps = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 70));
    const dx = (x2 - x1) / steps;
    const dy = (y2 - y1) / steps;
    d += `M${x1} ${y1}`;
    for (let i = 1; i <= steps; i++) {
      const x = x1 + dx * i;
      const y = y1 + dy * i;
      d += `Q${x - dx / 2 + wobble()} ${y - dy / 2 + wobble()} ${x} ${y}`;
    }
  };

  side(inset, 4, width - inset, 4);
  side(inset, height - 4, width - inset, height - 4);
  side(4, inset, 4, height - inset);
  side(width - 4, inset, width - 4, height - inset);

  for (const [right, bottom] of [[false, false], [true, false], [false, true], [true, true]]) {
    const x = (v: number) => (right ? width - v : v);
    const y = (v: number) => (bottom ? height - v : v);
    d += `M${x(inset)} ${y(4)}C${x(4)} ${y(4)} ${x(-10)} ${y(-8)} ${x(-3)} ${y(-14)}`;
    d += `C${x(6)} ${y(-20)} ${x(14)} ${y(-8)} ${x(6)} ${y(-3)}`;
    d += `M${x(4)} ${y(inset)}C${x(4)} ${y(12)} ${x(-10)} ${y(8)} ${x(-15)} ${y(1)}`;
  }
  return d;
}
