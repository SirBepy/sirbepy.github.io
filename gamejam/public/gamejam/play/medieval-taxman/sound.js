// Tiny synth, no audio files.
{
  let ac, out, on = true;
  const tone = (f, d, type = 'square', v = 0.08, to = f, at = 0) => {
    if (!ac || !on) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d);
  };
  const boom = (d, v, f) => {
    if (!ac || !on) return;
    const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), g = ac.createGain(), l = ac.createBiquadFilter();
    l.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(l).connect(g).connect(out); s.start();
  };
  window.Snd = {
    init() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); out = out || ac.createGain(); out.gain.value = 0.7; out.connect(ac.destination); } catch (e) { ac = null; } },
    toggle() { on = !on; return on; },
    coin(k) { tone(620 + 900 * k, 0.09, 'triangle', 0.1, 760 + 1100 * k); },
    rattle(k) { tone(150 + 90 * k, 0.05, 'sawtooth', 0.06); },
    drop() { tone(900 + Math.random() * 500, 0.07, 'triangle', 0.05); },
    perfect(n) { [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** ((s + Math.min(n, 6)) / 12), 0.2, 'triangle', 0.12, undefined, i * 0.055)); },
    ok() { tone(440, 0.12, 'triangle', 0.1, 560); },
    snap() { tone(480, 0.45, 'sawtooth', 0.14, 70); boom(0.3, 0.3, 900); },
    caught() { [0, 5, 9, 12, 17].forEach((s, i) => tone(392 * 2 ** (s / 12), 0.13, 'square', 0.06, undefined, i * 0.06)); },
    wrong() { tone(200, 0.3, 'square', 0.09, 110); },
    robbed() { tone(300, 0.25, 'sawtooth', 0.12, 120); },
    boom() { boom(0.45, 0.22, 420); },
    stamp() { boom(0.18, 0.5, 260); tone(110, 0.16, 'sine', 0.3, 50); },
    fanfare() { [[0, 0], [0, .13], [0, .26], [5, .39], [9, .6], [12, .8]].forEach(([s, a]) => tone(349 * 2 ** (s / 12), 0.26, 'sawtooth', 0.07, undefined, a)); },
    lose() { [7, 5, 3, 0].forEach((s, i) => tone(262 * 2 ** (s / 12), 0.4, 'triangle', 0.13, undefined, i * 0.3)); },
    horn() { tone(196, 0.7, 'sawtooth', 0.08, 185); }
  };
}
