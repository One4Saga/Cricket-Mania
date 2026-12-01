/** Minimal synthesised SFX (no assets). Created on the first user gesture (browser autoplay rules). */
let ac: AudioContext | null = null;
export let soundOn = true;
export function setSound(on: boolean) { soundOn = on; }
export function unlockAudio() { try { ac = ac ?? new AudioContext(); void ac.resume(); } catch { ac = null; } }

export type Sfx = 'middle' | 'edge' | 'block' | 'stumps' | 'pitch' | 'boundary';
export function play(kind: Sfx) {
  if (!soundOn || !ac) return;
  const t = ac.currentTime;
  if (kind === 'boundary') {           // short crowd-like swell: filtered noise
    const len = Math.floor(ac.sampleRate * 1.2), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);   // presentation only, not simulation
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; g.gain.value = 0.35;
    src.buffer = buf; src.connect(f).connect(g).connect(ac.destination); src.start(t);
    return;
  }
  const o = ac.createOscillator(), g = ac.createGain();
  const f = { middle: 950, edge: 2300, block: 520, stumps: 330, pitch: 140 }[kind];
  o.type = kind === 'stumps' ? 'square' : 'triangle';
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.08);
  g.gain.setValueAtTime(kind === 'pitch' ? 0.12 : 0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'stumps' ? 0.25 : 0.09));
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.3);
}
