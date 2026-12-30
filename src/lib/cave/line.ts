import { clamp } from "./draw";

export type Stop = { x: number; y: number; end: number; section: HTMLElement };
export type LinePoint = { x: number; y: number; length: number; dx: number; dy: number };

const SAMPLES = 1000;
/** How tall Bracken stands, in his own units. */
export const STANDING_HEIGHT = 94;
export const brackenScale = (screen: number) => (screen <= 820 ? 0.68 : 1);

/**
 * The zipline: down one side of a section, then across to the other side of the next.
 * All positions are measured from the top left of `main`.
 */
export function measureLine(main: HTMLElement, sections: HTMLElement[], photo: HTMLElement) {
  const origin = main.getBoundingClientRect();
  const phone = innerWidth <= 820;
  const feet = STANDING_HEIGHT * brackenScale(innerWidth);
  const frame = photo.getBoundingClientRect();
  const left = phone
    ? innerWidth - 43 - origin.left
    : Math.max(-Math.min(110, origin.left - 70), 70 - origin.left);
  const right = phone ? left : origin.width - left;

  const startX = (phone ? frame.right + 2 : frame.left - 6) - origin.left;
  const startY = frame.bottom - origin.top + 8 - feet;
  const stops: Stop[] = [{ x: startX, y: startY, end: startY + 4, section: sections[0] }];
  let d = `M${startX} ${startY}V${startY + 4}`;

  sections.slice(1).forEach((section, i) => {
    const box = section.getBoundingClientRect();
    const top = box.top - origin.top;
    const last = i === sections.length - 2;
    const x = (i % 2 ? left : right) + (phone ? (i % 2 ? 3 : -3) : 0);
    const from = stops[stops.length - 1];
    const y = top + (phone ? 60 : 140);
    const end = last ? main.offsetHeight - 150 - feet : top + box.height - (phone ? 70 : 170);
    /* A tight line with a softened bend at both ends. */
    const drop = y - from.end;
    d += `C${from.x} ${from.end + drop * 0.24} ${from.x + (x - from.x) * 0.03} ${from.end + drop * 0.26} ${from.x + (x - from.x) * 0.1} ${from.end + drop * 0.32}`;
    d += `L${from.x + (x - from.x) * 0.9} ${from.end + drop * 0.8}`;
    d += `C${from.x + (x - from.x) * 0.97} ${from.end + drop * 0.84} ${x} ${from.end + drop * 0.88} ${x} ${y}V${end}`;
    stops.push({ x, y: top + (phone ? 74 : 170), end, section });
  });

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const at = (length * i) / SAMPLES;
    const { x, y } = path.getPointAtLength(at);
    return [x, y, at] as const;
  });

  /** Where the line is at a height. It only ever goes down, so a search is enough. */
  const pointAt = (y: number): LinePoint => {
    let a = 0;
    let b = points.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (points[m][1] <= y) a = m;
      else b = m;
    }
    const p = points[a];
    const q = points[b];
    const k = clamp((y - p[1]) / (q[1] - p[1] || 1));
    return {
      x: p[0] + (q[0] - p[0]) * k,
      y: p[1] + (q[1] - p[1]) * k,
      length: p[2] + (q[2] - p[2]) * k,
      dx: q[0] - p[0],
      dy: q[1] - p[1],
    };
  };

  return {
    stops,
    points,
    length,
    pointAt,
    top: points[0][1],
    bottom: points[SAMPLES][1],
    offset: { left: origin.left, top: origin.top + scrollY },
  };
}

export type Line = ReturnType<typeof measureLine>;
