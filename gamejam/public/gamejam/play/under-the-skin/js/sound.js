/* Small synthesised noises. No audio files. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  let ac = null;
  const S = (U.sound = { on: true, wake() { try { ac = ac || new AudioContext(); ac.resume(); } catch { /* no audio, no problem */ } } });
  function tone(f0, f1, dur, type = 'sine', vol = 0.12, wait = 0) {
    if (!ac || !S.on) return;
    const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + wait;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t + dur);
  }
  const FX = {
    pick: () => tone(420, 560, 0.07, 'sine', 0.06),
    send: () => tone(300, 640, 0.14, 'triangle'),
    nope: () => tone(200, 140, 0.14, 'triangle', 0.08),
    got: () => { tone(440, 660, 0.12); tone(660, 990, 0.16, 'sine', 0.12, 0.09); },
    lost: () => tone(380, 130, 0.3, 'triangle'),
    snip: () => { tone(1500, 700, 0.05, 'square', 0.05); tone(1700, 600, 0.06, 'square', 0.05, 0.09); },
    back: () => { tone(500, 750, 0.1); tone(750, 1000, 0.1, 'sine', 0.1, 0.08); },
    snap: () => tone(900, 90, 0.18, 'sawtooth', 0.05),
    tickle: () => { for (let i = 0; i < 3; i++) tone(500 + i * 90, 560 + i * 90, 0.12, 'sine', 0.06, i * 0.16); },
    choo: () => { tone(700, 60, 0.5, 'sawtooth', 0.1); tone(300, 50, 0.6, 'square', 0.06); },
    munch: () => { for (let i = 0; i < 4; i++) tone(220, 120, 0.06, 'square', 0.06, i * 0.09); },
    tick: () => tone(880, 880, 0.05, 'sine', 0.08),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.25, 'triangle', 0.12, i * 0.13)),
    lose: () => [440, 370, 311].forEach((f, i) => tone(f, f * 0.96, 0.3, 'triangle', 0.1, i * 0.2)),
  };
  S.play = (n) => FX[n] && FX[n]();
})(globalThis);
