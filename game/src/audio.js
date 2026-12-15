// WebAudio synth only: no audio files, nothing fetched. Every cue is a
// couple of oscillators with a short envelope.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ac.currentTime + at;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sndFind(combo) {
  const base = 660 + Math.min(combo, 6) * 70;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.335, 0.07, 0.2, 'sine', 0.14);
  tone(base * 2, 0.14, 0.26, 'triangle', 0.1);
}

export function sndWrong() {
  tone(150, 0, 0.22, 'sawtooth', 0.08);
  tone(118, 0.05, 0.24, 'sawtooth', 0.07);
}

export function sndHint() {
  tone(880, 0, 0.14, 'triangle', 0.1);
  tone(1174, 0.1, 0.2, 'triangle', 0.09);
}

export function sndTick() { tone(1200, 0, 0.05, 'square', 0.03); }

export function sndClick() { tone(520, 0, 0.06, 'triangle', 0.06); }

export function sndWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.13));
}

export function sndLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.32, 'sine', 0.12));
}
