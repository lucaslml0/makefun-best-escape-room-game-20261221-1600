// Synthesised WebAudio only — rain, ticks, dial clicks, beeps, thunder. No audio files.
// Starts on the first user gesture; M mutes.
let ctx = null, master = null, muted = false, rainNodes = null;
export function audioInit() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    startRain();
  } catch { ctx = null; }
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
function startRain() {
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 2.4; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = 0.038;   // rain sits under the clicks
  src.connect(f); f.connect(g); g.connect(master); src.start(); rainNodes = { src, g };
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.2, freq = 1200, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, len = Math.max(1, ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
export const sfx = {
  click: () => tone(1400, 0.05, 'square', 0.06),
  pickup: () => { tone(660, 0.09, 'sine', 0.16); tone(990, 0.12, 'sine', 0.14, null, 0.07); },
  dialTick: () => noise(0.03, 0.16, 2600),
  dialSet: () => { tone(220, 0.12, 'triangle', 0.25, 140); noise(0.06, 0.18, 700); },
  beep: (n = 0) => tone(760 + n * 60, 0.09, 'square', 0.1),
  deny: () => { tone(196, 0.18, 'sawtooth', 0.14); tone(147, 0.22, 'sawtooth', 0.14, null, 0.14); },
  clunk: () => { tone(90, 0.28, 'sine', 0.4, 45); noise(0.12, 0.22, 300); },
  drawer: () => noise(0.45, 0.16, 500),
  key: () => { noise(0.05, 0.2, 3400); tone(1560, 0.08, 'triangle', 0.12, null, 0.05); },
  crank: () => { noise(0.09, 0.2, 900); tone(180, 0.14, 'triangle', 0.12, 260); },
  power: () => { tone(110, 0.5, 'sawtooth', 0.08, 220); tone(880, 0.2, 'sine', 0.12, null, 0.35); },
  thunder: () => noise(1.6, 0.32, 120),
  tick: () => noise(0.02, 0.05, 3000),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.2, null, i * 0.16)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.18, null, i * 0.22)),
};
