import { TAU } from "../cave/draw";
import { clink, noise } from "./voices";

/** `ride` is called about 20 times a second with the speed, from 0 for still to 1 for very fast. */
type Zipline = { ride: (speed: number) => void };

const amp = (context: BaseAudioContext, gain: number) => new GainNode(context, { gain });

const band = (context: BaseAudioContext, frequency: number, Q: number) =>
  new BiquadFilterNode(context, { type: "bandpass", frequency, Q });

/** Returns a function that moves a setting smoothly to a new value. */
const createSlide = (context: BaseAudioContext) => (param: AudioParam, value: number, seconds = 0.07) =>
  param.setTargetAtTime(value, context.currentTime, seconds);

/** Loudness for a speed. A low `curve` makes slow rides easier to hear. */
const loud = (speed: number, level: number, curve = 0.45) => Math.pow(speed, curve) * level;

/** Calls `play` at a steady rate that can change at any moment, always a little ahead of time. */
function createBeat(context: BaseAudioContext, play: (at: number) => void) {
  let next = 0;
  return (rate: number) => {
    const now = context.currentTime;
    if (rate <= 0) {
      next = 0;
      return;
    }
    next = Math.max(next, now);
    while (next < now + 0.08) {
      play(next);
      next += 1 / rate;
    }
  };
}

/** The scrape of skates on metal: frequency, sharpness and level. */
const SCRAPE = [[820, 2.5, 1], [1450, 4, 1], [2300, 5, 0.8], [3400, 5, 0.45]];

/** The grind itself. */
function createScrape(out: AudioNode, level: number) {
  const { context } = out;
  const slide = createSlide(context);
  const gain = amp(context, 0);
  const grit = amp(context, 0.7);
  const soft = new BiquadFilterNode(context, { type: "lowpass", frequency: 3000, Q: 0.3 });
  const steel = noise(context);
  const edges = SCRAPE.map(([frequency, Q, share]) => {
    const edge = band(context, frequency, Q);
    steel.connect(edge).connect(amp(context, share)).connect(grit);
    return edge;
  });
  grit.connect(soft).connect(gain).connect(out);
  steel.start(0, 1);
  /* Uneven catches: quick ones make it rough, slow ones make it surge. */
  for (const [frequency, depth, offset] of [[70, 5.5, 2], [5, 14, 3]]) {
    const catches = noise(context);
    catches
      .connect(new BiquadFilterNode(context, { type: "lowpass", frequency }))
      .connect(amp(context, depth))
      .connect(grit.gain);
    catches.start(0, offset);
  }
  return {
    ride(speed: number) {
      slide(gain.gain, loud(speed, level, 0.4));
      slide(soft.frequency, 2600 + speed * 2600);
      for (const edge of edges) slide(edge.detune, speed * 500, 0.12);
    },
  };
}

/** The links of the line ring at these pitches as the ring passes them. */
const LINKS = [1480, 1710, 1320, 1890];

/** A long metal scrape with clinks in it. */
function clinks(out: AudioNode): Zipline {
  const scrape = createScrape(out, 0.06);
  let link = 0;
  let speedNow = 0;
  const beat = createBeat(out.context, (at) => {
    /* Never quite on time or equally loud, like real links. */
    const late = Math.random() * 0.05;
    const level = (0.025 + speedNow * 0.022) * (0.5 + Math.random() * 0.5);
    clink(out, { at: at + late, pitch: LINKS[link++ % LINKS.length], level, ring: 0.09 });
  });
  return {
    ride(speed) {
      speedNow = speed;
      beat(speed > 0.02 ? 2.5 + speed * 9 : 0);
      scrape.ride(speed);
    },
  };
}

type Zipper = {
  /** Teeth passing each second at a middling speed. */
  teeth: number;
  /** How each tooth rings: pitch, seconds and level. */
  ring: number[][];
  /** How uneven the teeth are, from 0 to 1. */
  loose: number;
  /** How much quieter every second tooth is, from 0 to 1. The two sides of a zipper never match. */
  sides: number;
  /** How slow and how fast it plays at the two ends of the speed range. */
  pace: [slow: number, fast: number];
  /** What the zipper is sewn to: the pitch it boosts, how sharply, and the top it lets through. */
  cloth: [pitch: number, sharpness: number, top: number];
  /** Air and fabric rubbing under the teeth. */
  rub: number;
  level: number;
};

const ZIPPERS = {
  /** A metal jacket zipper: clear teeth, bright and even. */
  jacket: { teeth: 105, ring: [[2300, 0.0028, 1], [3900, 0.0018, 0.7], [1150, 0.003, 0.5]], loose: 0.18, sides: 0.35, pace: [0.45, 2.1], cloth: [1700, 0.8, 6500], rub: 0.12, level: 0.061 },
  /** A big tent door: chunky plastic teeth and a lot of loose fabric. */
  tent: { teeth: 48, ring: [[820, 0.006, 1], [1500, 0.004, 0.7], [380, 0.008, 0.6]], loose: 0.3, sides: 0.5, pace: [0.5, 2.4], cloth: [700, 0.7, 3200], rub: 0.35, level: 0.071 },
  /** Old jeans: short, rough brass teeth. */
  jeans: { teeth: 80, ring: [[1650, 0.0035, 1], [2750, 0.003, 0.8], [4300, 0.0015, 0.5]], loose: 0.45, sides: 0.6, pace: [0.5, 1.9], cloth: [1250, 1.1, 5000], rub: 0.08, level: 0.072 },
  /** A backpack: tiny nylon teeth that blur into one smooth "zzz". */
  backpack: { teeth: 210, ring: [[1900, 0.0016, 1], [3200, 0.0012, 0.6]], loose: 0.22, sides: 0.25, pace: [0.4, 1.8], cloth: [1450, 0.9, 4600], rub: 0.2, level: 0.061 },
  /** A sleeping bag: deep, soft and padded. */
  sleepingbag: { teeth: 120, ring: [[620, 0.004, 1], [1100, 0.003, 0.7]], loose: 0.25, sides: 0.3, pace: [0.45, 1.9], cloth: [520, 0.8, 1900], rub: 0.5, level: 0.075 },
  /** A cartoon zip: it sweeps from a slow purr to a squeaky "zwip". */
  cartoon: { teeth: 70, ring: [[1300, 0.005, 1], [2600, 0.003, 0.5]], loose: 0.08, sides: 0.15, pace: [0.4, 4.4], cloth: [1500, 1.6, 5200], rub: 0.05, level: 0.088 },
} satisfies Record<string, Zipper>;

/** Builds two seconds of teeth going by, which can loop without a gap. */
function drawTeeth(context: BaseAudioContext, { teeth, ring, loose, sides, rub }: Zipper) {
  const { sampleRate } = context;
  const length = sampleRate * 2;
  const buffer = new AudioBuffer({ length, sampleRate });
  const samples = buffer.getChannelData(0);
  const count = teeth * 2;
  const reach = Math.round(sampleRate * Math.max(...ring.map(([, seconds]) => seconds)) * 5);
  for (let tooth = 0; tooth < count; tooth++) {
    const start = Math.round(((tooth + (Math.random() - 0.5) * loose) / count) * length);
    const level = (tooth % 2 ? 1 - sides : 1) * (1 - Math.random() * loose);
    const bend = 1 + (Math.random() - 0.5) * loose * 0.4;
    for (let i = 0; i < reach; i++) {
      const time = i / sampleRate;
      let sum = (Math.random() * 2 - 1) * Math.exp(-time / 0.0007) * 0.8;
      for (const [pitch, seconds, share] of ring) {
        sum += Math.sin(TAU * pitch * bend * time) * Math.exp(-time / seconds) * share;
      }
      samples[(start + i + length) % length] += sum * level;
    }
  }
  let power = 0;
  for (const sample of samples) power += sample * sample;
  /* Every zipper starts out equally loud, however many teeth it has. */
  const even = 0.12 / Math.sqrt(power / length);
  for (let i = 0; i < length; i++) samples[i] = samples[i] * even + (Math.random() * 2 - 1) * rub * 0.12;
  return buffer;
}

/** Pulling faster makes the teeth pass quicker and higher, while the cloth keeps its own tone. */
const zipper = (settings: Zipper) => (out: AudioNode): Zipline => {
  const { context } = out;
  const slide = createSlide(context);
  const { pace, cloth, level } = settings;
  const [pitch, sharpness, top] = cloth;
  const teeth = new AudioBufferSourceNode(context, { buffer: drawTeeth(context, settings), loop: true, playbackRate: pace[0] });
  const body = new BiquadFilterNode(context, { type: "peaking", frequency: pitch, Q: sharpness, gain: 9 });
  const soft = new BiquadFilterNode(context, { type: "lowpass", frequency: top * 0.6, Q: 0.3 });
  const thin = new BiquadFilterNode(context, { type: "highpass", frequency: pitch * 0.25 });
  const gain = amp(context, 0);
  teeth.connect(body).connect(thin).connect(soft).connect(gain).connect(out);
  teeth.start();
  return {
    ride(speed) {
      /* A hand never pulls at a perfectly steady speed. */
      const tug = 1 + (Math.random() - 0.5) * 0.08;
      slide(gain.gain, loud(speed, level, 0.6), 0.04);
      slide(teeth.playbackRate, (pace[0] + (pace[1] - pace[0]) * Math.pow(speed, 0.8)) * tug, 0.06);
      slide(soft.frequency, top * (0.6 + speed * 0.4));
    },
  };
};

export const ziplines = {
  jacket: zipper(ZIPPERS.jacket),
  tent: zipper(ZIPPERS.tent),
  jeans: zipper(ZIPPERS.jeans),
  backpack: zipper(ZIPPERS.backpack),
  sleepingbag: zipper(ZIPPERS.sleepingbag),
  cartoon: zipper(ZIPPERS.cartoon),
  clinks,
};

export type ZiplineName = keyof typeof ziplines;
