// All sounds are synthesised, so there are no audio files.
const Sound = (() => {
  let ac = null, out = null, muted = false, noise = null;
  function start() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = muted ? 0 : .5; out.connect(ac.destination);
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch { ac = null; }
  }
  function tone(type, f0, f1, dur, vol, at = 0) {
    if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur);
  }
  function hiss(f0, f1, dur, vol) {
    if (!ac || muted) return; const t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; b.type = 'lowpass'; b.Q.value = 6; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + dur);
  }
  const play = {
    enter: e => { const p = 1 + .12 * Math.min(8, e.chain || 0); tone('sine', 190 * p, 620 * p, .13, .5); tone('triangle', 520 * p, 780 * p, .1, .2, .08); },
    burst: e => { hiss(2600, 120, .3 + .3 * e.r, .9); tone('sine', 170, 38, .3 + .25 * e.r, .9); if (e.ripe) { tone('triangle', 520, 1040, .2, .3, .05); tone('triangle', 780, 1560, .25, .25, .12); } },
    pop: () => { hiss(1800, 200, .16, .5); tone('sine', 260, 70, .16, .5); },
    kill: () => tone('square', 700, 240, .06, .09), stick: () => tone('square', 150, 110, .06, .12),
    daze: () => tone('triangle', 900, 420, .22, .16), ram: () => { tone('square', 120, 50, .16, .4); hiss(900, 150, .12, .5); },
    bite: () => { tone('sawtooth', 160, 60, .18, .4); hiss(700, 200, .1, .5); }, eat: () => { tone('sine', 140, 420, .12, .5); tone('sine', 130, 380, .1, .4, .11); },
    steal: () => [330, 440, 660, 880].forEach((f, i) => tone('triangle', f, f, .16, .3, i * .06)),
    aim: () => tone('sine', 700, 1000, .5, .12), lunge: () => hiss(300, 2400, .2, .4), zap: () => { tone('sawtooth', 1500, 180, .16, .22); hiss(5000, 900, .14, .3); },
    clot: () => { hiss(900, 160, .2, .5); tone('sine', 220, 90, .14, .4); }, lost: () => tone('sawtooth', 300, 60, .45, .35),
    dead: () => { tone('sawtooth', 340, 40, .8, .35); tone('sine', 170, 30, .9, .5); }, beat: () => { tone('sine', 75, 42, .22, .8); tone('sine', 62, 36, .26, .6, .22); },
    exit: () => [392, 523, 659].forEach((f, i) => tone('triangle', f, f, .3, .35, i * .1)), clear: () => [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, .35, .35, i * .1)),
    use: e => e.k === 'red' || e.k === 'white' ? hiss(500, 2200, .16, .3) : e.k === 'muscle' ? tone('sine', 110, 40, .3, .8) : e.k === 'platelet' ? tone('sine', 420, 180, .1, .3) : 0,
    tick: () => tone('sine', 95, 50, .12, .6),
  };
  return { start, ev: e => { if (ac && !muted && play[e.t]) play[e.t](e); }, toggle() { muted = !muted; if (out) out.gain.value = muted ? 0 : .5; return muted; } };
})();
