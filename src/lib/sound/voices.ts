/**
 * Every sound is made here from tones and noise, so there are no audio files.
 * Taps and the background are low and round, with a soft start. The lamps and the zipline stand out above them.
 */

type Tone = { at: number; pitch: number; level: number; attack: number; fade: number; bend?: number };

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

/** A small random change, so repeated sounds don't feel like a machine. */
const vary = (value: number, amount: number) => value * (1 + (Math.random() * 2 - 1) * amount);

/** Rises softly to `level`, then fades. Returns when the sound is over. */
function shape(gain: AudioParam, at: number, level: number, attack: number, fade: number) {
  gain.setValueAtTime(0, at);
  gain.linearRampToValueAtTime(level, at + attack);
  gain.setTargetAtTime(0, at + attack, fade / 3);
  return at + attack + fade * 2.5;
}

/** A single tone. `bend` is where the pitch starts, as a share of `pitch`. */
export function tone(out: AudioNode, { at, pitch, level, attack, fade, bend = 1 }: Tone) {
  const wave = new OscillatorNode(out.context, { frequency: pitch * bend });
  const gain = new GainNode(out.context, { gain: 0 });
  if (bend !== 1) {
    wave.frequency.setValueAtTime(pitch * bend, at);
    wave.frequency.exponentialRampToValueAtTime(pitch, at + attack + fade * 0.4);
  }
  wave.connect(gain).connect(out);
  wave.start(at);
  wave.stop(shape(gain.gain, at, level, attack, fade));
}

/** Four seconds of noise on a loop, the start of every wind, rain and cloth sound. */
export function noise(context: BaseAudioContext) {
  let buffer = noises.get(context);
  if (!buffer) {
    buffer = new AudioBuffer({ length: context.sampleRate * 4, sampleRate: context.sampleRate });
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    noises.set(context, buffer);
  }
  return new AudioBufferSourceNode(context, { buffer, loop: true });
}

/** A round hollow knock. `glow` adds a warm ring after it. */
export function tok(out: AudioNode, { pitch = 240, level = 0.3, glow = 0, at = out.context.currentTime } = {}) {
  const note = vary(pitch, 0.012);
  const loud = vary(level, 0.08);
  tone(out, { at, pitch: note, level: loud, attack: 0.007, fade: 0.075, bend: 1.12 });
  /* The hollow part is what small phone speakers can play. */
  tone(out, { at, pitch: note * 2.7, level: loud * 0.5, attack: 0.007, fade: 0.055 });
  if (glow) {
    tone(out, { at, pitch: note, level: loud * glow, attack: 0.03, fade: 0.9 });
    tone(out, { at, pitch: note * 1.5, level: loud * glow * 0.4, attack: 0.05, fade: 0.7 });
  }
}

/** A lamp catching light: a small high bell with a glint after it. */
export function chime(out: AudioNode, pitch: number, level = 0.075) {
  const at = out.context.currentTime;
  const loud = vary(level, 0.08);
  tone(out, { at, pitch, level: loud, attack: 0.005, fade: 0.8 });
  tone(out, { at, pitch: pitch * 2.76, level: loud * 0.16, attack: 0.003, fade: 0.16 });
  tone(out, { at: at + 0.075, pitch: pitch * 1.5, level: loud * 0.4, attack: 0.006, fade: 0.55 });
}

/** How a small piece of steel rings: pitch, level and length of each part. Uneven steps make it metal, not a beep. */
const STEEL = [[1, 0.6, 1], [1.017, 0.45, 0.9], [1.58, 0.7, 0.7], [2.31, 0.5, 0.45], [3.17, 0.3, 0.25]];

/** Metal touching metal. `ring` is how many seconds it lasts. */
export function clink(out: AudioNode, { at = out.context.currentTime, pitch = 1500, level = 0.1, ring = 0.1 } = {}) {
  const note = vary(pitch, 0.02);
  for (const [ratio, share, length] of STEEL) {
    tone(out, { at, pitch: note * ratio, level: level * share, attack: 0.0015, fade: ring * length });
  }
  /* The knock of the two pieces meeting. */
  tone(out, { at, pitch: note * 0.31, level: level * 0.7, attack: 0.002, fade: 0.018, bend: 1.4 });
}

/** The ring snapping back onto the line: "cl-ink". */
export function clasp(out: AudioNode) {
  const at = out.context.currentTime;
  clink(out, { at, pitch: 1240, level: 0.055, ring: 0.05 });
  clink(out, { at: at + 0.06, pitch: 1660, level: 0.088, ring: 0.32 });
}

/** A soft glass note that rings for a while. */
export function glass(out: AudioNode, level: number) {
  const at = out.context.currentTime;
  const pitch = [293.7, 349.2, 440, 523.3][Math.floor(Math.random() * 4)];
  tone(out, { at, pitch, level, attack: 0.018, fade: 1.7 });
  tone(out, { at, pitch: pitch * 2.004, level: level * 0.22, attack: 0.012, fade: 0.8 });
}

/** A drop of water and its echo. */
export function drop(out: AudioNode, level: number) {
  const at = out.context.currentTime;
  const pitch = vary(620, 0.22);
  tone(out, { at, pitch, level, attack: 0.006, fade: 0.06, bend: 0.62 });
  tone(out, { at: at + 0.19, pitch, level: level * 0.3, attack: 0.01, fade: 0.09, bend: 0.7 });
}

/** Old wood under a load. */
export function creak(out: AudioNode, level: number) {
  const { context } = out;
  const at = context.currentTime;
  const pitch = vary(38, 0.15);
  const wave = new OscillatorNode(context, { type: "sawtooth", frequency: pitch });
  wave.frequency.setValueAtTime(pitch, at);
  wave.frequency.linearRampToValueAtTime(pitch * 1.35, at + 0.3);
  wave.frequency.linearRampToValueAtTime(pitch * 0.9, at + 0.8);
  const wood = new BiquadFilterNode(context, { type: "bandpass", frequency: 310, Q: 3 });
  const soft = new BiquadFilterNode(context, { type: "lowpass", frequency: 700 });
  const gain = new GainNode(context, { gain: 0 });
  wave.connect(wood).connect(soft).connect(gain).connect(out);
  wave.start(at);
  wave.stop(shape(gain.gain, at, level, 0.12, 0.5));
}
