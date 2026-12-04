// WordLink sounds (v2): tiny WebAudio synth, no audio files, no network.
// Every call is wrapped so a browser without sound never breaks the game.
// The AudioContext is created on the first user gesture (Start), as browsers
// require; the mute setting survives in localStorage.
let ctx = null;
let muted = false;
try {
  muted = localStorage.getItem('wordlink-muted') === '1';
} catch (e) { /* storage unavailable: sound just stays on */ }

function ensureCtx() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) { /* sound is decoration, never fatal */ }
}

export const sound = {
  get muted() { return muted; },
  toggle() {
    muted = !muted;
    try { localStorage.setItem('wordlink-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
    if (!muted) this.blip();
    return muted;
  },
  // Call on the Start / Play Again gesture so the context exists.
  unlock() { ensureCtx(); },
  blip() { tone(660, 0.07, 'sine', 0.07); },
  correct() {
    // Two-note chime, E5 -> A5.
    tone(659.25, 0.12, 'sine', 0.12);
    tone(880, 0.18, 'sine', 0.12, 0.09);
  },
  wrong() {
    // Low buzz.
    tone(140, 0.15, 'sawtooth', 0.06);
  },
  levelUp() {
    // Rising arpeggio C5 E5 G5 C6.
    tone(523.25, 0.12, 'triangle', 0.12);
    tone(659.25, 0.12, 'triangle', 0.12, 0.09);
    tone(783.99, 0.12, 'triangle', 0.12, 0.18);
    tone(1046.5, 0.22, 'triangle', 0.12, 0.27);
  },
  quest() {
    // Sparkle: quick high notes.
    tone(1318.5, 0.1, 'sine', 0.1);
    tone(1567.98, 0.1, 'sine', 0.1, 0.07);
    tone(2093, 0.2, 'sine', 0.1, 0.14);
  },
};
