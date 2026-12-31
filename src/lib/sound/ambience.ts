import type { BiomeName } from "../cave/biomes";
import { creak, drop, glass, noise } from "./voices";

type Layer = "wind" | "open" | "pad" | "rustle" | "hum" | "rain";
type Event = "glass" | "drop" | "creak";
type Recipe = Partial<Record<Layer | Event, number>>;

/** What each section sounds like. Layers are how loud, from 0 to 1. Events are how many a minute. */
const recipes: Record<BiomeName, Recipe> = {
  entrance: { wind: 1, open: 0.8 },
  crystal: { wind: 0.7, glass: 9 },
  mushroom: { wind: 0.5, pad: 1 },
  fern: { wind: 0.6, rustle: 1 },
  honey: { wind: 0.4, hum: 1 },
  rain: { wind: 0.4, rain: 1, drop: 34 },
  spirits: { wind: 0.8, pad: 0.8 },
  lake: { wind: 0.5, glass: 5, drop: 16 },
  workshop: { wind: 0.5, hum: 0.7, creak: 6 },
  summit: { wind: 0.8, open: 1 },
};

const events: Record<Event, (out: AudioNode) => void> = {
  glass: (out) => glass(out, 0.035),
  drop: (out) => drop(out, 0.03 + Math.random() * 0.03),
  creak: (out) => creak(out, 0.11),
};

export type Place = { from: BiomeName; to: BiomeName; blend: number };

/** Builds the background layers, all silent until `move` says where the visitor is. */
export function createAmbience(out: AudioNode) {
  const { context } = out;
  let place: Place | null = null;

  /** Makes `param` rise and fall slowly by `depth`. */
  const sway = (param: AudioParam, speed: number, depth: number) => {
    const wave = new OscillatorNode(context, { frequency: speed });
    wave.connect(new GainNode(context, { gain: depth })).connect(param);
    wave.start();
  };

  const layer = (...swaying: [speed: number, depth: number][]) => {
    const fader = new GainNode(context, { gain: 0 });
    const body = new GainNode(context, { gain: 1 });
    for (const [speed, depth] of swaying) sway(body.gain, speed, depth);
    body.connect(fader).connect(out);
    return { fader, body };
  };

  const air = (level: number, filters: BiquadFilterOptions[], ...swaying: [number, number][]) => {
    const { fader, body } = layer(...swaying);
    const source = noise(context);
    let end: AudioNode = source;
    for (const filter of filters) end = end.connect(new BiquadFilterNode(context, filter));
    end.connect(new GainNode(context, { gain: level })).connect(body);
    /* A random start keeps the noise layers from matching each other. */
    source.start(0, Math.random() * 4);
    return fader;
  };

  const chord = (level: number, notes: number[], ...swaying: [number, number][]) => {
    const { fader, body } = layer(...swaying);
    for (const [i, note] of notes.entries()) {
      const wave = new OscillatorNode(context, { frequency: note, detune: i % 2 ? 4 : -4 });
      wave.connect(new GainNode(context, { gain: level / (1 + i * 0.5) })).connect(body);
      wave.start();
    }
    return fader;
  };

  const layers: Record<Layer, GainNode> = {
    wind: air(0.2, [{ type: "lowpass", frequency: 260, Q: 0.3 }, { type: "highpass", frequency: 60 }], [0.07, 0.3], [0.17, 0.15]),
    open: air(0.13, [{ type: "bandpass", frequency: 430, Q: 1.1 }, { type: "lowpass", frequency: 900 }], [0.05, 0.4], [0.13, 0.25]),
    pad: chord(0.014, [146.8, 220, 293.7, 349.2], [0.09, 0.55]),
    rustle: air(0.08, [{ type: "bandpass", frequency: 820, Q: 0.7 }, { type: "lowpass", frequency: 1300 }], [0.21, 0.45], [0.57, 0.3]),
    hum: chord(0.017, [110, 146.8, 220, 440], [0.11, 0.2]),
    rain: air(0.11, [{ type: "highpass", frequency: 260 }, { type: "lowpass", frequency: 950, Q: 0.3 }], [0.13, 0.12]),
  };

  const amount = (name: Layer | Event) => {
    if (!place) return 0;
    const from = recipes[place.from][name] ?? 0;
    const to = recipes[place.to][name] ?? 0;
    return from + (to - from) * place.blend;
  };

  return {
    move(next: Place) {
      place = next;
      for (const [name, fader] of Object.entries(layers)) {
        fader.gain.setTargetAtTime(amount(name as Layer), context.currentTime, 0.5);
      }
    },
    /** Rolls the dice for drops, glass and creaks. Call it regularly with the seconds since the last call. */
    sprinkle(seconds: number) {
      for (const [name, play] of Object.entries(events)) {
        if (Math.random() < (amount(name as Event) * seconds) / 60) play(out);
      }
    },
  };
}
