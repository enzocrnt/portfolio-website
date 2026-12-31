import { zipline } from "@/data/sound";
import { clamp } from "../cave/draw";
import { createAmbience, type Place } from "./ambience";
import { createClips } from "./clips";
import { chime, clasp, tok } from "./voices";
import { ziplines } from "./zipline";

const SAVED = "sound";
/** The lamps play these notes from the top of the page to the bottom. */
const LAMP_NOTES = [1046.5, 1174.7, 1396.9, 1568, 1760, 1568, 1396.9, 1760, 2093];
/** Bracken's speed in pixels a second: silent below the first, loudest at the second. */
const SLOWEST = 50;
const FASTEST = 2200;
/** The zipline's sound levels off here, however fast the scroll. 1 is no limit, and lower keeps it calmer and deeper. */
const RIDE_TOP = 0.4;
/** Seconds to catch up with Bracken, so a burst of scrolling eases in and fades out quickly. */
const RIDE_RISE = 0.4;
const RIDE_FALL = 0.12;
/** How loud the cave is next to the taps. */
const BACKGROUND = 0.55;
const SPRINKLE = 0.25;

/** The way from the sounds to the speakers. The limiter keeps busy moments from getting loud. */
export function createMixer(context: BaseAudioContext, name = zipline) {
  const limiter = new DynamicsCompressorNode(context, { threshold: -14, knee: 6, ratio: 14, attack: 0.003, release: 0.18 });
  /* Browsers make everything louder after limiting, so turn it back down. */
  const output = new GainNode(context, { gain: 0.9 });
  limiter.connect(output).connect(context.destination);
  const bus = (gain: number) => {
    const node = new GainNode(context, { gain });
    node.connect(limiter);
    return node;
  };
  const effects = bus(1);
  const background = bus(0);
  const ride = bus(0);
  return { output, effects, background, ride, ambience: createAmbience(background), zipline: ziplines[name](ride) };
}

type Mixer = ReturnType<typeof createMixer>;

/** Speed on the line as 0 to `RIDE_TOP`. Slow rides keep their full range, and fast ones bend toward the top. */
const rideAmount = (speed: number) => RIDE_TOP * Math.tanh(clamp((speed - SLOWEST) / (FASTEST - SLOWEST)) / RIDE_TOP);

function createSound() {
  /** The visitor's saved choice. Sound is on unless they turned it off. */
  let on: boolean | null = null;
  /** Whether sound has really started, which is what the button shows. */
  let playing = false;
  let context: AudioContext | null = null;
  let mixer: Mixer | null = null;
  let clips: ReturnType<typeof createClips> | null = null;
  let place: Place | null = null;
  let lastFrame = 0;
  let lastLamp = 0;
  let ride = 0;
  let resting: ReturnType<typeof setTimeout> | undefined;
  let sprinkling: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();

  const isOn = () => {
    if (on === null) {
      try {
        on = localStorage.getItem(SAVED) !== "off";
      } catch {
        on = true;
      }
    }
    return on;
  };

  const save = (value: boolean) => {
    on = value;
    try {
      localStorage.setItem(SAVED, value ? "on" : "off");
    } catch {
      /* Private windows can refuse storage. The choice then lasts until the page closes. */
    }
  };

  const setPlaying = (value: boolean) => {
    playing = value;
    for (const listener of listeners) listener();
  };

  const fade = (node: GainNode, value: number, seconds: number) =>
    node.gain.setTargetAtTime(value, node.context.currentTime, seconds / 3);

  /** Runs `play` only while sound is on and started. */
  const effect = (play: (out: AudioNode) => void) => {
    if (on && mixer && !document.hidden) play(mixer.effects);
  };

  /** Starts or wakes the sound. Browsers allow this only after a click, tap or key press. */
  function start() {
    try {
      clearTimeout(resting);
      if (!context) {
        context = new AudioContext();
        mixer = createMixer(context);
        clips = createClips(context);
        const started = context;
        started.addEventListener("statechange", () => {
          if (started === context && started.state === "running") setPlaying(true);
        });
      }
      context.resume().catch(() => {});
      if (place) mixer!.ambience.move(place);
      fade(mixer!.background, BACKGROUND, 1.2);
      fade(mixer!.ride, 1, 0.3);
      clearInterval(sprinkling);
      sprinkling = setInterval(() => mixer?.ambience.sprinkle(SPRINKLE), SPRINKLE * 1000);
    } catch {
      /* No audio on this device. The page works the same without it. */
      stop();
      save(false);
    }
  }

  /** Silences everything at once, voice lines too, and throws the audio away so nothing can carry on later. */
  function stop() {
    clearInterval(sprinkling);
    clearTimeout(resting);
    const old = context;
    if (mixer) fade(mixer.output, 0, 0.03);
    context = mixer = clips = null;
    /* The short fade stops the cut from making a click. */
    if (old) setTimeout(() => old.close().catch(() => {}), 60);
    setPlaying(false);
  }

  /** Fades the cave out, then stops the audio once the last tap has finished. */
  function rest(after: number) {
    if (!context || !mixer) return;
    clearInterval(sprinkling);
    clearTimeout(resting);
    fade(mixer.background, 0, 0.25);
    fade(mixer.ride, 0, 0.1);
    resting = setTimeout(() => context?.suspend().catch(() => {}), after);
  }

  return {
    isPlaying: () => playing,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    toggle() {
      if (playing) {
        stop();
        save(false);
        return;
      }
      save(true);
      start();
      effect((out) => {
        const at = out.context.currentTime + 0.02;
        [220, 293.7].forEach((pitch, i) => tok(out, { pitch, level: 0.26, glow: 0.3, at: at + i * 0.12 }));
      });
    },
    stop,

    /** Call on any click or key press, the first moment browsers allow sound. */
    wake() {
      if (isOn() && !playing) start();
    },
    hide: () => rest(300),
    show() {
      if (on && context) start();
    },

    /** Where the visitor is and how fast Bracken rides, in pixels a second. */
    frame(next: Place, speed: number) {
      place = next;
      const now = performance.now();
      if (!on || !mixer || now - lastFrame < 45) return;
      const seconds = Math.min(0.2, (now - lastFrame) / 1000);
      lastFrame = now;
      mixer.ambience.move(next);
      const target = rideAmount(speed);
      ride += (target - ride) * (1 - Math.exp(-seconds / (target > ride ? RIDE_RISE : RIDE_FALL)));
      if (ride < 0.004) ride = 0;
      mixer.zipline.ride(ride);
    },
    stopRide() {
      ride = 0;
      mixer?.zipline.ride(0);
    },

    /** Lamp `index` lights. A jump down the page passes many, so some stay silent. */
    lamp(index: number) {
      const now = performance.now();
      if (now - lastLamp < 120) return;
      lastLamp = now;
      effect((out) => chime(out, LAMP_NOTES[(index - 1) % LAMP_NOTES.length]));
    },
    /** Tapped or dragged: Bracken says the next line, with no other sound. */
    pickUp: () => effect((out) => clips?.tapped(out)),
    attach: () => effect(clasp),
    lookBack: () => effect((out) => clips?.lookBack(out)),
    tap: (big: boolean) => effect((out) => tok(out, big ? { pitch: 190, level: 0.36, glow: 0.3 } : { pitch: 240, level: 0.3 })),
  };
}

export type Sound = ReturnType<typeof createSound>;

export const sound = createSound();
