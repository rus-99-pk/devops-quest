// Крошечный 8-bit синтезатор на WebAudio. Звук только по клику и только если включён.
let ctx = null;
let enabled = false;

export const isSfxOn = () => enabled;

export function setSfx(on) {
  enabled = on;
  if (on) blip(660, 0.08, 'square');
}

export function blip(freq = 440, dur = 0.08, type = 'square', slideTo = null) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    /* звук — приятный бонус, не критично */
  }
}

export const quack = () => {
  blip(520, 0.09, 'sawtooth', 300);
  setTimeout(() => blip(480, 0.09, 'sawtooth', 260), 110);
};
export const coin = () => {
  blip(988, 0.07, 'square');
  setTimeout(() => blip(1319, 0.18, 'square'), 70);
};
export const crash = () => blip(220, 0.4, 'sawtooth', 40);
