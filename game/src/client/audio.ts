/**
 * Synthesised sound effects (no assets; original). Created on the first user gesture (browser autoplay rules).
 * Presentation only: Math.random here shapes noise buffers, never the simulation.
 */
let ac: AudioContext | null = null;
export let soundOn = true;
export function setSound(on: boolean) { soundOn = on; }
export function unlockAudio() { try { ac = ac ?? new AudioContext(); void ac.resume(); } catch { ac = null; } }

export type Sfx = 'middle' | 'edge' | 'block' | 'stumps' | 'pitch' | 'boundary' | 'call' | 'appeal';

const noiseCache = new Map<number, AudioBuffer>();
function noise(sec: number): AudioBuffer {
  const key = Math.round(sec * 100);
  let b = noiseCache.get(key);
  if (!b && ac) { b = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * sec)), ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseCache.set(key, b); }
  return b!;
}
/** Filtered noise burst with an attack/decay envelope. */
function burst(t: number, dur: number, type: BiquadFilterType, freq: number, q: number, gain: number, attack = 0.002) {
  if (!ac) return;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noise(dur + 0.05); f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(ac.destination); src.start(t); src.stop(t + dur + 0.05);
}
function tone(t: number, f0: number, f1: number, dur: number, type: OscillatorType, gain: number) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}

export function play(kind: Sfx) {
  if (!soundOn || !ac) return;
  const t = ac.currentTime;
  switch (kind) {
    case 'middle':  // the "tock" of a well-struck ball: short woody body + crack
      burst(t, 0.05, 'bandpass', 1900, 3, 0.9); tone(t, 1150, 700, 0.07, 'triangle', 0.45); tone(t, 420, 300, 0.09, 'sine', 0.3); break;
    case 'edge':    // thinner, higher, shorter
      burst(t, 0.03, 'highpass', 3200, 1, 0.5); tone(t, 2400, 1700, 0.04, 'triangle', 0.25); break;
    case 'block':   // dead bat: dull and soft
      burst(t, 0.06, 'lowpass', 900, 1, 0.5); tone(t, 520, 380, 0.07, 'sine', 0.25); break;
    case 'pitch':   // ball on the pitch
      burst(t, 0.07, 'lowpass', 380, 1, 0.35); break;
    case 'stumps':  // stumps and bails: a sharp knock and a clatter
      tone(t, 300, 180, 0.12, 'square', 0.25);
      for (const [dt, f] of [[0, 2600], [0.045, 3400], [0.1, 2900], [0.16, 3800]] as const) burst(t + dt, 0.05, 'bandpass', f, 6, 0.45);
      break;
    case 'call':    // umpire's call: a short vocal-ish shout
      tone(t, 220, 190, 0.28, 'sawtooth', 0.08); burst(t, 0.28, 'bandpass', 900, 4, 0.12, 0.03); break;
    case 'appeal':  // crowd swell
      burst(t, 1.4, 'bandpass', 700, 0.7, 0.35, 0.25); break;
    case 'boundary':
      burst(t, 1.6, 'bandpass', 950, 0.6, 0.45, 0.2); burst(t + 0.15, 1.3, 'bandpass', 1500, 0.8, 0.2, 0.2); break;
  }
}
