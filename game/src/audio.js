// Tiny WebAudio ambience: pentatonic plucks + soft waves. Starts on first input only.
let ctx = null, timer = null;
export function startAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 587.33, 659.25, 783.99, 880];
    let i = 0;
    const pluck = () => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = notes[i++ % notes.length];
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 1);
    };
    pluck(); timer = setInterval(pluck, 1400);
  } catch { /* audio is optional */ }
}
export function chime() {
  if (!ctx) return;
  [880, 1174.66].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.09, ctx.currentTime + i * 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.12 + 0.7);
    o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * 0.12); o.stop(ctx.currentTime + i * 0.12 + 0.8);
  });
}
