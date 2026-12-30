import { clamp } from "./draw";

const PARTS = [
  "all", "ring", "pin", "cloak", "creases", "folds", "flap", "feet",
  "hem", "lining", "legs", "head", "collar", "mask", "eyes", "grip",
] as const;
type Part = (typeof PARTS)[number];

/** Each shape standing, riding, then gliding. All three need the same commands in the same order so one can turn into another. */
const SHAPES = {
  mask: [
    "M-60.5 13.5 C-67.2 6.8 -66.1 -4.4 -62.7 -14.5 C-57.1 -30.2 -38.1 -43.6 -16.8 -46.4 C-12.3 -47 -11.2 -43.6 -14.6 -41.4 C-24.6 -35.8 -33.6 -25.7 -38.1 -15.6 C-39.2 -10 -33.6 -8.9 -28 -12.3 C-19 -19 -12.3 -28 -5.6 -39.2 C-3.4 -42.5 0 -41.4 -0.6 -36.9 C-3.4 -21.2 -11.2 -7.8 -21.3 1.2 C-26.9 6.8 -33.6 10.1 -38.1 13.5 C-45.9 11.2 -53.8 11.2 -60.5 13.5z",
    "M-19.4 59.5 C-23.5 51.1 -26.6 37.9 -25.9 25.9 C-25.4 15.1 -24 5.5 -22.6 1 C-22.1 -0.2 -21.4 -0.2 -20.9 1 C-17 12.7 -13.9 25.9 -9.8 37.9 C-7.9 42.2 -5 41.8 -4.8 37.9 C-4.1 28.3 -6.7 16.3 -11 5.8 C-11.5 4.1 -10.3 3.6 -9.1 4.8 C0.5 15.1 5.5 30.7 4.8 45.1 C4.3 54.7 1.7 61.4 -1.9 64.8 C-7.4 68.6 -13.9 66.7 -19.4 59.5z",
    "M-15 39 C-27 33 -36 22 -40 7 C-43 -3 -44 -12 -43 -17 C-42 -19 -40 -18 -39 -16 C-33 -5 -27 6 -20 12 C-16 16 -13 14 -15 8 C-17 0 -25 -9 -33 -15 C-34 -18 -31 -19 -28 -17 C-12 -10 2 6 7 22 C9 29 9 35 7 39 C-1 36 -8 37 -15 39z",
  ],
  cloak: [
    "M-59.4 13.5 C-57.1 21.3 -56 29.2 -57.1 33.6 C-59.4 41.5 -72.8 46 -73.9 51.6 C-72.8 58.3 -66.1 60.5 -60.5 59.4 C-54.9 61.6 -43.7 60.5 -37 56 C-30.2 54.9 -23.5 53.8 -17.9 50.4 C-13.4 42.6 -11.2 41.5 -7.8 40.4 C0 35.9 -3.4 29.2 -10.1 26.9 C-23.5 25.8 -50.4 29.2 -38.1 14.6z",
    "M-19.4 55.9 C-26.2 51.1 -28.8 52.6 -30.8 56.1 C-32.9 59.7 -34.5 65.2 -39.6 68.6 C-42.7 73.9 -37.9 77.5 -39.6 82.3 C-35.5 91.9 -24.7 97.9 -16.3 97.9 C-13.9 97.9 -13.9 93.1 -9.1 93.1 C0.5 97.9 4.6 91.9 2.9 85.9 C4.1 82.3 2.3 80.2 -0.4 77.9 C-3.1 75.7 -6.7 73.3 -9.1 69.1z",
    "M-3 46 C-12.5 46 -22 50 -29.1 57.4 C-36.2 64.8 -41 75.5 -41 89 C-41 93.5 -35.8 97 -28 99.4 C-20.2 101.8 -10 103 0 103 C11 103 21.5 102 29.2 99.8 C37 97.5 42 94 42 89 C42.5 76.5 38.8 65.8 31.9 58.1 C25 50.5 15 46 3 46z",
  ],
  feet: [
    "M-58.2 58.3 L-52.6 58.3 L-56 74 L-62.2 93 L-60.5 76.2z M-33.6 54.9 L-25.8 54.9 L-19 74 L-14.6 93 L-22.4 75.1z",
    "M-27.6 96 L-24 96.5 L-27.1 105.1 L-31.4 116.6 L-29.5 105.6z M-10.3 94.1 L-6 94.6 L-9.1 99.1 L-12.5 106.6 L-12.2 101z",
    "M-9 82 L-4 82 L-5 108 L-7 122 L-9 108z M1 82 L6 82 L4 108 L-2 122 L-1 108z",
  ],
};
/** Cloth seen only while standing: the fold lines, and the parts blown out behind the cloak. */
const FOLDS = "M-50.4 23.6 Q-43.7 35.9 -31.4 43.7 M-54.9 41.5 L-62.7 57.2";
const FLAP = "M-33.6 26.9 C-26.9 18 -9 16.8 -7.8 30.3z M-52.6 58.3 Q-34.7 65 -19 50.4z";
/** Cloth seen only while gliding: the inside of the cloak and its ragged lining. */
const HEM = "M-41 89 C-41 98 -20 103 0 103 C22 103 42 99 42 89 Q0 74 -41 89z";
const LINING = "M-15 83 L-10 83 L-14 94z M9 83 L14 83 L13 95z";
const CREASES = "M-20.4 66.2 L-37.9 73.2 M-18.5 68.6 Q-22.3 77.5 -31.4 83.5 M-15.1 69.6 Q-17 81.1 -15.4 93.6 M-10.8 70.1 Q-6.7 79.9 1.7 84.7";

/** The two eyes, standing, riding, then gliding: x, y, width, height and tilt. */
const EYES = [
  [[-57, 0, 3.4, 5.2, -14], [-14, 57.5, 3.4, 5.2, -14], [-9.5, 33.5, 4.6, 5.6, -28]],
  [[-49, 4, 1.9, 3.8, 48], [-4.4, 61.6, 1.9, 3.8, 48], [3.8, 32.8, 3, 5.6, 16]],
];
/** The needle: x, y, tilt and length. */
const PIN = [[-58.2, 35.9, -66.3, 0.96], [-42, 32, -95.7, 0.76], [-50, 65, -66, 1]];
/** The area that can be clicked: x, y, width and height. */
const GRIP = [[-78, -50, 84, 144], [-46, -8, 80, 128], [-48, -20, 98, 145]];

const between = (a: number, b: number, t: number) => a + (b - a) * t;

/** Splits a path into its numbers and the text around them, so it can be rebuilt every frame. */
function parse(path: string) {
  return { text: path.split(/-?[\d.]+/), numbers: (path.match(/-?[\d.]+/g) ?? []).map(Number) };
}

function build(text: string[], numbers: number[]) {
  return text.reduce((path, piece, i) => path + numbers[i - 1].toFixed(1) + piece);
}

/** Mixes the standing, riding and gliding versions of a list of numbers. */
function blend([standing, riding, gliding]: number[][], hang: number, glide: number) {
  return standing.map((n, i) => between(between(n, riding[i], hang), gliding[i], glide));
}

function morph(shapes: string[]) {
  const parsed = shapes.map(parse);
  const numbers = parsed.map((shape) => shape.numbers);
  return { text: parsed[0].text, at: (hang: number, glide: number) => blend(numbers, hang, glide) };
}

export type Pose = {
  x: number;
  y: number;
  scale: number;
  /** 0 is standing on the ground, 1 is hanging from the line. */
  hang: number;
  /** 1 is floating free with the cloak open, whatever `hang` is. */
  glide: number;
  /** Sideways and downward speed in pixels per second. */
  speedX: number;
  speedY: number;
  time: number;
  /** How far the ground is below his feet when he stands, in pixels. */
  drop: number;
};

/** Returns a function that puts Bracken in a pose. */
export function rigBracken(svg: SVGSVGElement) {
  const part = {} as Record<Part, SVGElement>;
  for (const name of PARTS) part[name] = svg.querySelector<SVGElement>(`[data-part="${name}"]`)!;
  const mask = morph(SHAPES.mask);
  const cloak = morph(SHAPES.cloak);
  const feet = morph(SHAPES.feet);
  const folds = parse(FOLDS);
  const flap = parse(FLAP);
  const creases = parse(CREASES);
  const hem = parse(HEM);
  const lining = parse(LINING);
  let swing = 0;

  return ({ x, y, scale, hang, glide, speedX, speedY, time, drop }: Pose, dt: number) => {
    /* The body lags behind the ring, then swings back. */
    swing += (clamp(speedX / 2600, -1, 1) * 34 - swing) * (1 - Math.exp(-dt * 7));
    const sway = Math.sin(time * 2.1);
    const air = between(hang, 1, glide);
    const lift = Math.max(0, clamp(speedY / 1500, -1, 1)) * hang * (1 - glide);
    const trail = -swing * 0.5 * air + sway * between(1.6, 2.2, hang);
    const riding = clamp(hang * 2 - 0.5);

    svg.style.transform = `translate(${x.toFixed(2)}px,${(y + drop * (1 - air)).toFixed(2)}px)`;
    svg.style.opacity = "1";
    part.all.setAttribute("transform", `scale(${scale}) rotate(${((swing + sway * between(2.5, 4, glide)) * air).toFixed(2)})`);
    part.all.setAttribute("stroke-width", between(between(3.4, 2.6, hang), 3.4, glide).toFixed(2));

    /* Cloth moves more the further it is from the neck. */
    const neck = between(between(14, 56, hang), 46, glide);
    const drape = (numbers: number[], amount = 1) =>
      numbers.map((n, i) => {
        const depth = clamp((numbers[i | 1] - neck) / 42) * amount;
        return n + depth * (i % 2 ? -9 * lift : trail);
      });
    part.cloak.setAttribute("d", build(cloak.text, drape(cloak.at(hang, glide))));
    const legs = build(feet.text, drape(feet.at(hang, glide), air));
    part.feet.setAttribute("d", legs);
    part.legs.setAttribute("d", legs);
    part.hem.setAttribute("d", build(hem.text, drape(hem.numbers)));
    part.lining.setAttribute("d", build(lining.text, drape(lining.numbers)));
    part.folds.setAttribute("d", build(folds.text, drape(folds.numbers)));
    part.flap.setAttribute("d", build(flap.text, drape(flap.numbers)));
    part.creases.setAttribute("d", build(creases.text, drape(creases.numbers)));
    part.mask.setAttribute("d", build(mask.text, mask.at(hang, glide)));

    /* Standing, he holds the needle low behind him. Riding, it goes through the ring. Gliding, it rests across his body. */
    const [pinX, pinY, pinTilt, pinLength] = blend(PIN, hang, glide);
    part.pin.setAttribute("transform", `translate(${pinX} ${pinY}) rotate(${pinTilt}) scale(1 ${pinLength})`);
    const [headX, headY] = blend([[-49, 14], [-10, 60], [-3, 42]], hang, glide);
    part.head.setAttribute("transform", `rotate(${(-swing * 0.25 * air + sway * 1.2 * (1 - air)).toFixed(2)} ${headX} ${headY})`);
    const [gripX, gripY, gripWidth, gripHeight] = blend(GRIP, hang, glide);
    for (const [name, value] of Object.entries({ x: gripX, y: gripY, width: gripWidth, height: gripHeight })) {
      part.grip.setAttribute(name, value.toFixed(1));
    }

    /* Details of one pose are gone before the cloak changes shape under them, and come in once it has. */
    const show = (names: Part[], opacity: number) => {
      for (const name of names) part[name].setAttribute("opacity", clamp(opacity).toFixed(2));
    };
    const settled = clamp(1 - glide * 6);
    show(["ring"], riding * clamp(1 - glide * 3));
    show(["creases"], clamp(hang * 4 - 3) * settled);
    show(["folds", "flap"], clamp(1 - hang * 6) * settled);
    show(["hem", "lining", "legs", "collar"], glide * 9 - 7.8);
    /* He faces away while standing. */
    show(["eyes"], Math.max(riding, glide));

    const blink = Math.sin(time * 0.9) > 0.985 ? 0.12 : 1;
    EYES.forEach((poses, i) => {
      const [cx, cy, rx, ry, tilt] = blend(poses, hang, glide);
      const eye = part.eyes.children[i];
      eye.setAttribute("transform", `translate(${cx} ${cy}) rotate(${tilt})`);
      eye.setAttribute("rx", `${rx}`);
      eye.setAttribute("ry", `${ry * blink}`);
    });
  };
}
