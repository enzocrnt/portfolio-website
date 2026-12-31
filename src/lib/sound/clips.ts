import { voice } from "@/data/voice";

type Clip = { buffer: AudioBuffer; start: number; level: number };

/** How loud every clip ends up in its loudest moment, and the highest single peak allowed. */
const LOUDNESS = 0.046;
const PEAK = 0.17;

/** Finds where the clip really starts and how much to turn it up or down. */
function prepare(buffer: AudioBuffer): Clip {
  const samples = buffer.getChannelData(0);
  const step = Math.round(buffer.sampleRate * 0.05);
  let peak = 0;
  let loudest = 0;
  for (let i = 0; i < samples.length; i += step) {
    let sum = 0;
    for (const sample of samples.subarray(i, i + step)) {
      peak = Math.max(peak, Math.abs(sample));
      sum += sample * sample;
    }
    loudest = Math.max(loudest, Math.sqrt(sum / step));
  }
  const first = samples.findIndex((sample) => Math.abs(sample) > peak * 0.04);
  return {
    buffer,
    start: Math.max(0, first / buffer.sampleRate - 0.01),
    level: peak ? Math.min(LOUDNESS / loudest, PEAK / peak) : 0,
  };
}

/** Loads Bracken's voice files. A line is never cut off by the next one. */
export function createClips(context: BaseAudioContext) {
  const clips = new Map<string, Clip>();
  let next = 0;
  let busyUntil = 0;

  for (const name of new Set([...voice.tapped, voice.lookBack].filter(Boolean))) {
    fetch(`/sounds/${encodeURIComponent(name)}`)
      .then((response) => {
        if (!response.ok) throw new Error("the file was not found");
        return response.arrayBuffer();
      })
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => clips.set(name, prepare(buffer)))
      .catch((error: Error) => console.warn(`Could not load public/sounds/${name}: ${error.message}`));
  }

  const play = (out: AudioNode, name: string, wait = 0) => {
    const clip = clips.get(name);
    if (!clip) return;
    const now = context.currentTime;
    if (now < busyUntil) return;
    if (voice.tapped.includes(name)) next++;
    const source = new AudioBufferSourceNode(context, { buffer: clip.buffer });
    source.connect(new GainNode(context, { gain: clip.level })).connect(out);
    source.start(now + wait, clip.start);
    busyUntil = now + wait + clip.buffer.duration - clip.start;
  };

  return {
    tapped: (out: AudioNode) => play(out, voice.tapped[next % voice.tapped.length]),
    /** Waits a moment, so the head has turned first. */
    lookBack: (out: AudioNode) => play(out, voice.lookBack, 0.25),
  };
}
