import { seededRandom } from "../random";
import type { Sound } from "../sound";
import { biomes, type BiomeName, type Particle, type Prop } from "./biomes";
import { rigBracken } from "./bracken";
import { clamp, glow, mix, rgba, TAU, type Rgb } from "./draw";
import { brackenScale, measureLine, STANDING_HEIGHT, type Line } from "./line";
import { drawProp } from "./props";
import { drawTiled, paintRuins, paintWall, TILE, type Ledge } from "./walls";

type Elements = {
  canvas: HTMLCanvasElement;
  main: HTMLElement;
  bracken: SVGSVGElement;
  sound: Sound;
};

type Placed = { kind: Prop; biome: number; right: boolean; x: number; y: number; size: number; phase: number };
type Mote = { x: number; y: number; depth: number; phase: number; kind: Particle };
type Vine = { x: number; y: number; length: number; phase: number; leaves: number };
type Eyes = { x: number; y: number; phase: number; open: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };

const LAMP: Rgb = [255, 205, 130];
const WARM: Rgb = [255, 226, 170];
const NIGHT: Rgb = [6, 8, 13];
const PARALLAX = 0.72;

/**
 * Full detail first, then lighter versions for browsers that draw without a graphics card.
 * `density` is the most canvas pixels per screen pixel, `far` keeps the distant layers, `motes` is the share of particles.
 */
const DETAIL = [
  { density: 1.5, far: true, motes: 1 },
  { density: 0.6, far: false, motes: 0.7 },
  { density: 0.4, far: false, motes: 0.4 },
];
/** Frames slower than this on average, about 45 a second, switch to the next lighter version. */
const SLOW_FRAME = 22;

/** Runs the cave until `destroy` is called. Nothing here goes through React renders. */
export function startCave({ canvas, main, bracken, sound }: Elements) {
  const context = canvas.getContext("2d");
  const sections = [...main.querySelectorAll<HTMLElement>("[data-biome]")];
  const photo = main.querySelector<HTMLElement>("[data-photo]");
  if (!context || !photo || sections.length < 2) return null;

  const g = context;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const names = sections.map((section) => section.dataset.biome as BiomeName);
  const places = names.map((name) => biomes[name]);
  const poseBracken = rigBracken(bracken);
  const listeners = new AbortController();
  const { signal } = listeners;

  let running = !still;
  let frame = 0;
  let lastTime = 0;
  let clock = 4;
  let W = 0;
  let H = 0;
  let phone = false;

  let detail = 0;
  let slowCheck = { after: performance.now() + 1500, frames: 0, total: 0 };

  let line: Line;
  let centers: number[] = [];
  let lampLight: number[] = [];

  let walls: { image: HTMLCanvasElement; ledges: Ledge[]; alpha: number; speed: number }[] = [];
  let ruins: HTMLCanvasElement;
  let props: Placed[] = [];
  let motes: Mote[] = [];
  let vines: Vine[] = [];
  let eyes: Eyes[] = [];
  let sparks: Spark[] = [];

  let height: number | null = null;
  let speedX = 0;
  let speedY = 0;
  let previousX = 0;
  let previousScroll = scrollY;
  let wind = 0;
  /** Off the line he floats: where he is, and where he drifts around, both on screen. */
  const float = { x: 0, y: 0, homeX: 0, homeY: 0, speedX: 0, speedY: 0 };
  /** Where he was last drawn on screen. */
  const spot = { x: 0, y: 0 };
  let loose = false;
  let looseScroll = 0;
  /** 0 is free, 1 is back on the line. */
  let attached = 1;
  let landed = false;
  let glide = 0;
  let grab: { x: number; y: number } | null = null;
  const grip = bracken.querySelector<SVGElement>('[data-part="grip"]')!;
  const pointer = { x: -999, y: -999 };

  function layout() {
    line = measureLine(main, sections, photo!);
    lampLight = line.stops.map((_, i) => lampLight[i] ?? (i ? 0 : 1));
    centers = sections.map((section, i) => {
      const box = section.getBoundingClientRect();
      return i ? box.top + scrollY + box.height / 2 - innerHeight / 2 : 0;
    });
  }

  function resize() {
    const width = innerWidth;
    const tall = canvas.offsetHeight;
    if (width === W && tall === H) return;
    W = width;
    H = tall;
    phone = W <= 820;
    setDensity();
    furnish();
  }

  function setDensity() {
    const density = Math.min(DETAIL[detail].density, devicePixelRatio || 1);
    canvas.width = W * density;
    canvas.height = H * density;
    g.setTransform(density, 0, 0, density, 0, 0);
    canvas.dataset.detail = String(detail);

    const k = phone ? 0.55 : 1;
    const sharp = Math.min(1, density);
    walls = [
      { ...paintWall(W, W * 0.25 * k, W * 0.1 * k, 1, 0.9 * k, sharp), alpha: 0.3, speed: 0.22 },
      { ...paintWall(W, W * 0.16 * k, W * 0.085 * k, 2, 1.15 * k, sharp), alpha: 0.5, speed: 0.42 },
      { ...paintWall(W, W * 0.065 * k, W * 0.05 * k, 3, 1.1 * k, sharp), alpha: 0.94, speed: 0.9 },
    ];
    ruins = paintRuins(W, k, sharp);
  }

  /** Moves to a lighter version when frames stay slow. It never moves back, so the look doesn't flicker. */
  function watchSpeed(now: number, took: number) {
    if (detail === DETAIL.length - 1 || now < slowCheck.after) return;
    /* A long gap means the tab was hidden, not that drawing is slow. */
    if (took > 500) {
      slowCheck = { after: now + 500, frames: 0, total: 0 };
      return;
    }
    slowCheck.frames++;
    slowCheck.total += took;
    if (slowCheck.total < 1000) return;
    if (slowCheck.total / slowCheck.frames > SLOW_FRAME) {
      detail++;
      setDensity();
    }
    slowCheck = { after: now + 300, frames: 0, total: 0 };
  }

  function furnish() {
    const k = phone ? 0.55 : 1;
    const random = seededRandom(5);
    /* Vines grow from under the nearest ledges, taking turns between the left and right wall. */
    const { ledges } = walls[2];
    vines = Array.from({ length: phone ? 6 : 14 }, (_, i) => {
      const ledge = ledges[(i * 7) % ledges.length];
      return {
        x: ledge.x + ledge.reach * (0.4 + random() * 0.45),
        y: ledge.y + 4,
        length: 120 + random() * 260,
        phase: random() * 9,
        leaves: 3 + Math.floor(random() * 4),
      };
    });
    motes = Array.from({ length: phone ? 34 : 84 }, () => ({
      x: random() * W,
      y: random() * H,
      depth: 0.3 + random() * 0.9,
      phase: random() * 9,
      kind: "dust",
    }));
    props = places.flatMap(({ prop }, biome) =>
      Array.from({ length: prop?.count ?? 0 }, (_, j) => ({
        kind: prop!.kind,
        biome,
        right: j % 2 === 1,
        x: j % 2 ? W - random() * W * 0.06 : random() * W * 0.06,
        y: (j / prop!.count - 0.5) * H * 1.9 + random() * 110,
        size: (0.7 + random() * 0.8) * k,
        phase: random() * 9,
      })),
    );
    eyes = Array.from({ length: phone ? 5 : 12 }, (_, i) => ({
      x: i % 2 ? W * (0.87 + random() * 0.1) : W * (0.03 + random() * 0.1),
      y: random() * H * 2.2,
      phase: random() * 20,
      open: 0,
    }));
  }

  /** Which section we are in. 2.5 means halfway from the third to the fourth. */
  function position(scroll: number) {
    for (let i = 0; i < centers.length - 1; i++) {
      if (scroll < centers[i + 1]) return i + clamp((scroll - centers[i]) / (centers[i + 1] - centers[i] || 1));
    }
    return centers.length - 1;
  }

  function letGo(scroll: number) {
    loose = true;
    looseScroll = scroll;
    attached = 0;
    Object.assign(float, { x: spot.x, y: spot.y, homeX: spot.x, homeY: spot.y, speedX: 0, speedY: 0 });
  }

  /** Drifts slowly around his spot, or follows the pointer while he is held. Paused, he stays put. */
  function floatAround(time: number, dt: number) {
    const scale = brackenScale(W);
    const reach = phone ? 0.45 : 1;
    const insideX = (v: number) => clamp(v, 56 * scale, W - 80 * scale);
    const insideY = (v: number) => clamp(v, 76 + 28 * scale, Math.max(120, innerHeight - 135 * scale));
    if (grab) {
      float.homeX = pointer.x - grab.x;
      float.homeY = pointer.y - grab.y;
    }
    float.homeX = insideX(float.homeX);
    float.homeY = insideY(float.homeY);
    const calm = grab || !running;
    const wanderX = calm ? 0 : (Math.sin(time * 0.33) * 62 + Math.sin(time * 0.57 + 1) * 22) * reach;
    const wanderY = calm ? 0 : (Math.sin(time * 0.43 + 2) * 40 + Math.sin(time * 0.71) * 14) * reach;
    const pull = 1 - Math.exp(-dt * (grab ? 14 : 1.5));
    const moveX = (insideX(float.homeX + wanderX) - float.x) * pull;
    const moveY = (insideY(float.homeY + wanderY) - float.y) * pull;
    float.x += moveX;
    float.y += moveY;
    float.speedX = moveX / dt;
    float.speedY = moveY / dt;
  }

  /** Decides whether he is on the line, floating, or being pulled back, and returns where he is on screen. */
  function placeBracken(lineX: number, lineY: number, scroll: number, time: number, dt: number, first: boolean) {
    const atTop = scroll <= 2;
    if (first || still) {
      Object.assign(spot, { x: lineX, y: atTop ? lineY - 35 : lineY });
      glide = Number(atTop);
      if (still) return;
    }
    if (!loose && atTop) {
      letGo(scroll);
      Object.assign(float, { homeX: lineX, homeY: lineY - 35 });
    } else if (loose && !atTop && Math.abs(scroll - looseScroll) > 3) {
      loose = false;
      grab = null;
    }
    if (loose) floatAround(time, dt);
    else if (attached < 1) {
      attached = Math.min(1, attached + dt / 0.8);
      if (attached === 1) sound.attach();
    }
    glide += (Number(loose) - glide) * (1 - Math.exp(-dt * 7));
    if (glide < 0.002) glide = 0;
    /* The pull starts softly, gets stronger, then settles, like a magnet. */
    const pulled = attached * attached * (3 - 2 * attached);
    spot.x = float.x + (lineX - float.x) * pulled;
    spot.y = float.y + (lineY - float.y) * pulled;
    grip.style.touchAction = loose ? "none" : "pan-y";
  }

  function moveBracken(scroll: number, time: number, dt: number) {
    const atEnd = scroll + innerHeight > document.documentElement.scrollHeight - 6;
    const middle = scroll - line.offset.top + innerHeight * 0.42;
    /* Leave the photo gently instead of jumping to the middle of the screen. */
    const eased = middle > line.top ? line.top + (middle - line.top) * clamp(scroll / 320) : middle;
    const target = clamp(atEnd ? Infinity : eased, line.top, line.bottom);

    const first = height === null;
    if (height === null || still) {
      height = target;
      previousX = line.pointAt(height).x;
    } else {
      const before = height;
      height += (target - height) * (1 - Math.exp(-dt * 6.5));
      speedY = speedY * 0.85 + ((height - before) / dt) * 0.15;
    }

    const onLine = line.pointAt(height);
    placeBracken(onLine.x + line.offset.left, onLine.y + line.offset.top - scroll, scroll, time, dt, first);
    const { x, y } = spot;
    if (first) previousX = x;
    speedX = speedX * 0.8 + ((x - previousX) / dt) * 0.2;
    previousX = x;
    const hang = clamp((line.bottom - height) / 60);
    if (landed ? hang > 0.9 : hang < 0.15) {
      landed = !landed;
      if (landed && !first && !still) sound.lookBack();
    }
    const scale = brackenScale(W);
    const drop = main.offsetHeight + groundAt(x - 38 * scale) - (onLine.y + STANDING_HEIGHT * scale) + 3;
    poseBracken(
      { x: x - line.offset.left, y: y - line.offset.top + scroll, scale, hang, glide, speedX, speedY, time, drop },
      dt,
    );

    /* The ring grinds on the line, sideways or straight down, and throws sparks back the way he came. */
    if (running && attached === 1 && hang > 0.9 && Math.hypot(speedX, speedY) > 420 && sparks.length < 60) {
      const back = clamp(-speedY * 0.14, -240, 240);
      const spread = Math.abs(speedY) > Math.abs(speedX) ? 260 : 160;
      for (let i = 0; i < 2; i++) {
        sparks.push({ x, y, vx: -speedX * 0.12 + (Math.random() - 0.5) * spread, vy: back - Math.random() * 130, life: 1 });
      }
    }
    for (let i = 0; i < line.stops.length; i++) {
      const lit = i === 0 || height >= line.stops[i].y - 4;
      const value = String(lit);
      if (line.stops[i].section.dataset.lit !== value) {
        line.stops[i].section.dataset.lit = value;
        if (lit && !first && !still) sound.lamp(i);
      }
      lampLight[i] = still ? Number(lit) : lampLight[i] + (Number(lit) - lampLight[i]) * Math.min(1, dt * 4);
    }
    return { x, y, middle: y + STANDING_HEIGHT * scale * 0.7, length: onLine.length };
  }

  function drawAir(scroll: number, time: number, air: Rgb, light: Rgb) {
    g.globalAlpha = 1;
    g.fillStyle = rgba(mix(NIGHT, air, 0.34));
    g.fillRect(0, 0, W, H);
    glow(g, W * (0.5 + Math.sin(time * 0.08) * 0.05), H * 0.44, Math.max(W * 0.62, H * 0.8), air, 0.9);
    if (!DETAIL[detail].far) return;
    g.globalAlpha = 0.13;
    drawTiled(g, ruins, scroll * 0.12, H);
    for (let i = 0; i < 3; i++) {
      const drift = ((time * (9 + i * 5) + i * W * 0.45) % (W * 1.7)) - W * 0.35;
      glow(g, drift, H * (0.3 + i * 0.26) + Math.sin(time * 0.2 + i) * 30, W * 0.36, light, 0.085);
    }
  }

  function drawWall(index: number, scroll: number) {
    const wall = walls[index];
    g.globalAlpha = wall.alpha;
    drawTiled(g, wall.image, scroll * wall.speed, H);
    g.globalAlpha = 1;
  }

  function drawProps(scroll: number, time: number, zone: number) {
    for (const p of props) {
      const alpha = clamp(1.45 - Math.abs(zone - p.biome)) * (phone ? 0.28 : 1);
      const y = H / 2 + p.y - (scroll - centers[p.biome]) * PARALLAX;
      if (alpha <= 0 || y < -160 || y > H + 160) continue;
      const { light } = places[p.biome];
      const grows = p.kind === "crystal" || p.kind === "mushroom" || p.kind === "fern";
      g.save();
      g.translate(p.x, y);
      if (grows) g.rotate(p.right ? -1.15 : 1.15);
      g.scale(p.size, p.size);
      if (p.kind === "crystal" || p.kind === "mushroom") glow(g, 0, -50, 120, light, 0.2 * alpha);
      g.globalAlpha = alpha;
      drawProp[p.kind](g, time + p.phase, light);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  function drawVines(scroll: number, time: number, light: Rgb) {
    g.lineWidth = 3;
    for (const v of vines) {
      const y = ((((v.y + 420 - scroll * walls[2].speed) % TILE) + TILE) % TILE) - 420;
      if (y > H) continue;
      const bend = Math.sin(time * 0.7 + v.phase) * 16;
      g.strokeStyle = "#07090d";
      g.beginPath();
      g.moveTo(v.x, y);
      g.quadraticCurveTo(v.x + bend * 0.3, y + v.length * 0.5, v.x + bend, y + v.length);
      g.stroke();
      for (let k = 1; k <= v.leaves; k++) {
        const u = k / v.leaves;
        const tip = k === v.leaves;
        g.fillStyle = tip ? rgba(light, 0.75) : "#07090d";
        g.beginPath();
        g.ellipse(v.x + bend * u * u, y + v.length * u, tip ? 4 : 9, tip ? 6 : 4, k % 2 ? 0.6 : -0.6, 0, TAU);
        g.fill();
      }
      glow(g, v.x + bend, y + v.length, 26, light, 0.45);
    }
  }

  function drawLine(scroll: number, travelled: number) {
    const { left, top } = line.offset;
    const from = scroll - top - 60;
    const to = from + H + 120;
    const trace = (limit: number, color: string, width: number) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      let drawing = false;
      for (const [x, y, length] of line.points) {
        if (length > limit) break;
        if (y < from || y > to) {
          drawing = false;
          continue;
        }
        if (drawing) g.lineTo(x + left, y + top - scroll);
        else g.moveTo(x + left, y + top - scroll);
        drawing = true;
      }
      g.stroke();
    };
    g.lineCap = g.lineJoin = "round";
    trace(line.length, "rgba(255,255,255,.2)", 3);
    trace(travelled, "#f3e6c4", 3.5);

    line.stops.forEach((stop, i) => {
      const y = stop.y + top - scroll;
      if (!i || y < -60 || y > H + 60) return;
      g.save();
      g.translate(stop.x + left, y);
      g.beginPath();
      for (const [x1, y1, x2, y2] of [[0, -26, 0, -12], [-15, 14, 15, 14], [-5, 20, 5, 20]]) {
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
      }
      g.moveTo(-9, -12);
      g.lineTo(9, -12);
      g.lineTo(13, 14);
      g.lineTo(-13, 14);
      g.closePath();
      g.fillStyle = "#10151c";
      g.fill();
      g.strokeStyle = "#dfe2dc";
      g.lineWidth = 2.2;
      g.stroke();
      g.globalAlpha = lampLight[i];
      g.fillStyle = "#ffe3a1";
      g.beginPath();
      g.arc(0, 2, 5, 0, TAU);
      g.fill();
      g.restore();
    });
  }

  function drawEyes(scroll: number, time: number, dt: number, near: { x: number; y: number }) {
    const loop = H * 2.2;
    for (const e of eyes) {
      const y = ((((e.y - scroll * 0.8) % loop) + loop) % loop) - 60;
      const distance = Math.min(
        Math.hypot(e.x - pointer.x, y - pointer.y),
        Math.hypot(e.x - near.x, y - near.y),
      );
      const shut = distance < 190 || Math.sin(time * 0.5 + e.phase) < -0.25 || Math.sin(time * 2.7 + e.phase) > 0.985;
      e.open += (Number(!shut) - e.open) * Math.min(1, dt * 9);
      if (e.open < 0.03 || y > H + 20) continue;
      g.fillStyle = "rgba(238,240,232,.85)";
      for (const side of [-8, 8]) {
        g.beginPath();
        g.ellipse(e.x + side, y, 3.6, 5.4 * e.open, 0, 0, TAU);
        g.fill();
      }
    }
  }

  function drawMotes(time: number, dt: number, light: Rgb, kind: Particle) {
    for (const m of motes.slice(0, Math.ceil(motes.length * DETAIL[detail].motes))) {
      const { depth } = m;
      if (m.kind === "rain") {
        m.y += 900 * depth * dt;
        m.x -= 70 * depth * dt;
        g.strokeStyle = rgba(light, 0.3 * depth);
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(m.x, m.y);
        g.lineTo(m.x + 2.4, m.y - 32 * depth);
        g.stroke();
      } else if (m.kind === "leaf") {
        m.y += 46 * depth * dt;
        m.x += Math.sin(time + m.phase) * 34 * dt;
        g.fillStyle = rgba(light, 0.5 * depth);
        g.beginPath();
        g.ellipse(m.x, m.y, 8 * depth, 3.2 * depth, time * 1.1 + m.phase, 0, TAU);
        g.fill();
      } else {
        m.y += (m.kind === "rise" ? -60 : -15) * depth * dt;
        m.x += Math.sin(time * 0.5 + m.phase) * 13 * dt;
        const twinkle = 0.45 + 0.55 * Math.sin(time * 1.4 + m.phase * 3);
        const size = m.kind === "spark" ? 2 : 1.2 + 1.6 * depth;
        g.fillStyle = rgba(light, Math.max(0, (m.kind === "spark" ? 0.75 : 0.5) * twinkle * depth));
        g.beginPath();
        if (m.kind === "spark") {
          g.moveTo(m.x, m.y - size * 2);
          g.lineTo(m.x + size * 1.6, m.y);
          g.lineTo(m.x, m.y + size * 2);
          g.lineTo(m.x - size * 1.6, m.y);
        } else g.arc(m.x, m.y, size, 0, TAU);
        g.fill();
      }
      m.y -= wind * 0.35 * depth;

      /* Particles change kind only while off screen. */
      if (m.y < -40 || m.y > H + 40 || m.x < -40 || m.x > W + 40) {
        const changed = m.kind !== kind;
        m.kind = kind;
        m.x = Math.random() * W;
        if (changed && (kind === "rain" || kind === "leaf")) m.y = -Math.random() * H;
        else if (m.y < -40) m.y = H + 30;
        else if (m.y > H + 40) m.y = -30;
      }
    }
  }

  /** `moved` is how far the page scrolled since the last frame, so sparks stay by the line where they were made. */
  function drawSparks(dt: number, moved: number) {
    for (const s of sparks) {
      s.vy += 620 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt - moved;
      s.life -= dt * 2.1;
      g.strokeStyle = `rgba(255,214,130,${Math.max(0, s.life)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
      g.stroke();
    }
    sparks = sparks.filter((s) => s.life > 0);
  }

  /** How high the ground is at `x`, measured from the bottom of `main`. */
  function groundAt(x: number) {
    return -96 + Math.sin(x * 0.013) * 13 - Math.pow(Math.abs(x / W - 0.5) * 2, 3) * (phone ? 52 : 95);
  }

  function drawGround(scroll: number, time: number) {
    const bottom = line.offset.top + main.offsetHeight - scroll;
    if (bottom > H + 260) return;
    const ground = (x: number) => bottom + groundAt(x);
    g.fillStyle = "#04050a";
    g.beginPath();
    g.moveTo(0, H + 5);
    for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, ground(x) + Math.sin(x * 0.05) * 5);
    g.lineTo(W, H + 5);
    g.fill();
    for (let i = 0; i < W / 16; i++) {
      const x = i * 16 + ((i * 37) % 11);
      const h = 12 + ((i * 53) % 26);
      const y = ground(x);
      g.beginPath();
      g.moveTo(x - 3, y + 8);
      g.quadraticCurveTo(x, y - h * 0.5, x + Math.sin(time + i) * 5, y - h);
      g.quadraticCurveTo(x + 4, y - h * 0.4, x + 4, y + 8);
      g.fill();
    }
  }

  function render(time: number, dt: number) {
    const scroll = scrollY;
    const at = moveBracken(scroll, time, Math.max(dt, 0.004));
    const step = running || still ? dt : 0;
    const zone = position(scroll);
    const a = Math.min(places.length - 2, Math.floor(zone));
    const air = mix(places[a].air, places[a + 1].air, zone - a);
    const light = mix(places[a].light, places[a + 1].light, zone - a);
    const riding = !still && attached === 1 && !landed;
    sound.frame({ from: names[a], to: names[a + 1], blend: zone - a }, riding ? Math.hypot(speedX, speedY) : 0);
    const moved = scroll - previousScroll;
    wind += (moved - wind) * 0.1;
    previousScroll = scroll;

    drawAir(scroll, time, air, light);
    if (DETAIL[detail].far) drawWall(0, scroll);
    drawWall(1, scroll);
    line.stops.forEach((stop, i) => {
      const y = stop.y + line.offset.top - scroll;
      if (y < -400 || y > H + 400) return;
      glow(g, stop.x + line.offset.left, y, (phone ? 150 : 290) * (0.96 + Math.sin(time * 3 + i) * 0.04), LAMP, 0.5 * lampLight[i]);
    });
    drawProps(scroll, time, zone);
    drawWall(2, scroll);
    drawVines(scroll, time, light);
    drawLine(scroll, at.length);
    drawEyes(scroll, time, step, { x: at.x, y: at.middle });
    drawMotes(time, step, light, places[Math.round(zone)].particle);
    drawSparks(dt, moved);
    glow(g, at.x, at.middle, phone ? 150 : 250, WARM, 0.34);
    if (pointer.x > 0) glow(g, pointer.x, pointer.y, 230, light, 0.2);
    drawGround(scroll, time);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    watchSpeed(now, now - lastTime);
    const dt = Math.min(0.04, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    if (running) clock += dt;
    render(clock, dt);
  }

  const renderOnce = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => render(4, 1));
  };

  resize();
  layout();

  /* Fonts and images change the page height, which moves the line. */
  const observer = new ResizeObserver(() => {
    layout();
    if (still) renderOnce();
  });
  observer.observe(main);
  addEventListener(
    "resize",
    () => {
      resize();
      layout();
      if (still) renderOnce();
    },
    { signal },
  );

  if (still) {
    addEventListener("scroll", renderOnce, { signal, passive: true });
    renderOnce();
  } else {
    addEventListener("pointermove", (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY }), { signal });
    document.documentElement.addEventListener("pointerleave", () => Object.assign(pointer, { x: -999, y: -999 }), { signal });
    grip.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        /* On the line, a touch may be the start of a scroll, so wait for the tap. */
        if (!loose && e.pointerType === "touch") return;
        e.preventDefault();
        if (!loose) letGo(scrollY);
        Object.assign(pointer, { x: e.clientX, y: e.clientY });
        grab = { x: e.clientX - float.x, y: e.clientY - float.y };
        sound.pickUp();
      },
      { signal },
    );
    /* Let go, he glides on a little and drifts around the new place. */
    const release = () => {
      if (!grab) return;
      grab = null;
      float.homeX = float.x + float.speedX * 0.3;
      float.homeY = float.y + float.speedY * 0.3;
    };
    grip.addEventListener(
      "click",
      () => {
        if (loose) return;
        letGo(scrollY);
        sound.pickUp();
      },
      { signal },
    );
    /* Pointer capture can drop out during a fast drag, so follow the pointer over the whole page. */
    addEventListener("pointerup", release, { signal });
    addEventListener("pointercancel", release, { signal });
    addEventListener("pointermove", (e) => e.pointerType === "mouse" && !e.buttons && release(), { signal });
    /* Dragging him shouldn't select text. */
    grip.addEventListener("mousedown", (e) => e.preventDefault(), { signal });
    frame = requestAnimationFrame(tick);
  }

  return {
    setRunning(value: boolean) {
      running = value && !still;
      /* Stop right here instead of finishing the drift. */
      if (!running) Object.assign(float, { homeX: float.x, homeY: float.y });
    },
    destroy() {
      cancelAnimationFrame(frame);
      sound.stopRide();
      observer.disconnect();
      listeners.abort();
    },
  };
}
