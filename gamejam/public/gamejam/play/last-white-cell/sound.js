// Last White Cell: all sound is synthesised, no files.
(function (root) {
  let ac, out, on = true, chain = 0, last = 0, beat = 0;
  function start() {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = on ? 0.5 : 0; out.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch (e) { ac = null; }
  }
  function tone(type, f0, f1, len, vol, delay) {
    if (!ac || !on || ac.state !== 'running') return;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function noise(len, vol, f) {
    if (!ac || !on || ac.state !== 'running') return;
    const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = vol; s.connect(q); q.connect(g); g.connect(out); s.start();
  }
  const seq = (type, notes, gap, vol) => notes.forEach((f, i) => tone(type, f, f, gap * 1.6, vol, i * gap));
  const limit = {};
  function events(ev, t) {
    for (const e of ev) {
      // Many of the same thing in one instant should sound like one.
      if (e.e !== 'eat' && limit[e.e] && t - limit[e.e] < 0.05) continue;
      limit[e.e] = t;
      if (e.e === 'eat') { chain = t - last < 0.8 ? Math.min(14, chain + 1) : 0; if (t - last > 0.03) { const f = 240 * Math.pow(2, chain / 12); tone('sine', f, f * 2.1, 0.11, 0.4); } last = t; }
      else if (e.e === 'kill') tone('triangle', 330, 120, 0.09, 0.15);
      else if (e.e === 'split') { tone('square', 300, 700, 0.1, 0.1); }
      else if (e.e === 'lunge') tone('sine', 520, 170, 0.16, 0.22);
      else if (e.e === 'hurt') { tone('sawtooth', 210, 70, 0.22, 0.25); noise(0.15, 0.3, 900); }
      else if (e.e === 'burst') { noise(0.5, 0.8, 1400); tone('sine', 190, 38, 0.5, 0.7); }
      else if (e.e === 'red') { tone('sine', 420, 110, 0.28, 0.3); if (e.by === 'you') noise(0.2, 0.5, 700); }
      else if (e.e === 'trait') seq('triangle', [523, 659, 784, 1047], 0.07, 0.3);
      else if (e.e === 'berserk') { tone('sawtooth', 90, 230, 0.7, 0.35); tone('sawtooth', 95, 245, 0.7, 0.35); }
      else if (e.e === 'calm') tone('sine', 300, 200, 0.3, 0.2);
      else if (e.e === 'wave') seq('triangle', [392, 523], 0.12, 0.25);
      else if (e.e === 'bosscome') seq('sawtooth', [98, 92, 82], 0.26, 0.3);
      else if (e.e === 'aim') tone('square', 120, 360, 0.7, 0.1);
      else if (e.e === 'boss' && e.big) { noise(0.12, 0.4, 1200); tone('square', 160, 70, 0.14, 0.2); }
      else if (e.e === 'spit') tone('sine', 900, 500, 0.05, 0.07);
      else if (e.e === 'glob') tone('sine', 200, 420, 0.12, 0.12);
      else if (e.e === 'win') seq('triangle', [523, 659, 784, 1047, 784, 1047], 0.13, 0.35);
      else if (e.e === 'lose') seq('triangle', [330, 294, 247, 165], 0.22, 0.35);
    }
  }
  // Heartbeat that races with your frenzy.
  function heart(dt, f) { beat -= dt; if (beat <= 0) { beat = 1.05 - 0.62 * f; tone('sine', 72, 42, 0.13, 0.5); tone('sine', 62, 38, 0.12, 0.35, 0.16); } }
  function set(v) { on = v; if (out) out.gain.value = v ? 0.5 : 0; }
  root.Sound = { start, events, heart, set, on: () => on };
})(self);
