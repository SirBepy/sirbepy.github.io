// The shapes you can draw, and the recogniser that reads a pointer stroke.
// The same point lists are used to paint the shapes and to match strokes.
const Shapes = (() => {
  const TAU = Math.PI * 2, N = 48;
  const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  // tier: how hard it is to draw. closed: the stroke may start anywhere on it.
  const list = {
    flat:   { tier: 1, name: 'flat line', pts: [[-1, 0], [1, 0]] },
    tall:   { tier: 1, name: 'upright line', pts: [[0, -1], [0, 1]] },
    vee:    { tier: 1, name: 'V', pts: [[-.85, -.85], [0, .85], [.85, -.85]] },
    caret:  { tier: 1, name: 'arrowhead', pts: [[-.85, .85], [0, -.85], [.85, .85]] },
    circle: { tier: 1, name: 'circle', closed: true, pts: curve(32, t => [Math.sin(t * TAU) * .9, -Math.cos(t * TAU) * .9]) },
    zed:    { tier: 2, name: 'Z', pts: [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]] },
    en:     { tier: 2, name: 'N', pts: [[-.75, .85], [-.75, -.85], [.75, .85], [.75, -.85]] },
    tri:    { tier: 2, name: 'triangle', closed: true, pts: [[0, -.9], [.95, .75], [-.95, .75], [0, -.9]] },
    dubya:  { tier: 2, name: 'W', pts: [[-1, -.75], [-.5, .75], [0, -.45], [.5, .75], [1, -.75]] },
    spiral: { tier: 3, name: 'spiral', spin: true, pts: curve(60, t => { const a = t * TAU * 2.1 - 1, r = .08 + t * .87; return [Math.cos(a) * r, Math.sin(a) * r]; }) },
    eight:  { tier: 3, name: 'infinity loop', closed: true, mirror: true, pts: curve(48, t => [Math.sin(t * TAU), Math.sin(t * TAU * 2) * .55]) },
    star:   { tier: 3, name: 'star', closed: true, pts: curve(5, t => { const a = t * TAU * 2 + TAU / 4; return [Math.cos(a + TAU / 10) * .98, Math.sin(a + TAU / 10) * .98]; }) },
  };
  // Pairs that are too alike to ask for at the same time.
  const clash = [['circle', 'tri'], ['circle', 'spiral'], ['spiral', 'star'], ['circle', 'eight'], ['tri', 'star']];
  const clashes = (a, b) => clash.some(p => p.includes(a) && p.includes(b));

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const length = p => p.reduce((s, q, i) => i ? s + dist(p[i - 1], q) : 0, 0);
  function resample(p, n) {
    const step = length(p) / (n - 1), out = [p[0]];
    let need = step, a = p[0];
    for (let i = 1; i < p.length;) {
      const d = dist(a, p[i]);
      if (d >= need && d > 0) {
        a = [a[0] + (p[i][0] - a[0]) * need / d, a[1] + (p[i][1] - a[1]) * need / d];
        out.push(a); need = step;
        if (out.length === n) break;
      } else { need -= d; a = p[i]; i++; }
    }
    while (out.length < n) out.push(p[p.length - 1]);
    return out;
  }
  function normal(p) { // stretch to a unit box and centre it
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), m = Math.max(w, h) * .25;
    const sx = Math.max(w, m), sy = Math.max(h, m);
    const cx = xs.reduce((a, b) => a + b) / p.length, cy = ys.reduce((a, b) => a + b) / p.length;
    return p.map(q => [(q[0] - cx) / sx, (q[1] - cy) / sy]);
  }
  const turn = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return p.map(q => [q[0] * c - q[1] * s, q[0] * s + q[1] * c]); };

  const templates = [];
  for (const [id, s] of Object.entries(list)) {
    if (id === 'flat' || id === 'tall') continue;
    const add = p => { const r = normal(resample(p, N)); templates.push({ id, p: r }, { id, p: r.slice().reverse() }); };
    const flips = s.spin || s.mirror ? [s.pts, s.pts.map(q => [-q[0], q[1]])] : [s.pts];
    for (const base of flips) {
      if (s.spin) for (let k = 0; k < 12; k++) add(turn(base, k * TAU / 12));
      else if (s.closed) {
        const ring = resample(base, 49).slice(0, 48);
        for (let k = 0; k < 48; k += 3) add([...ring.slice(k), ...ring.slice(0, k), ring[k]]);
      } else add(base);
    }
  }

  // Returns the shape id, or null for a scribble. `active` shapes win near ties.
  function recognize(raw, active = []) {
    const p = raw.filter((q, i) => !i || dist(q, raw[i - 1]) > 0);
    const len = length(p);
    if (p.length < 2 || len < 28) return null;
    const a = p[0], b = p[p.length - 1], chord = dist(a, b);
    // A line may wobble, but never strays far from its own chord or doubles back.
    const bow = Math.max(...p.map(q => Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / (chord || 1)));
    if (chord > 24 && bow < chord * .17 && chord / length(resample(p, 14)) > .86) return Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? 'flat' : 'tall';
    const line = resample(p, N), best = {};
    for (const ang of [-.3, -.15, 0, .15, .3]) {
      const q = normal(turn(line, ang));
      for (const t of templates) {
        let d = Math.abs(ang) * .06;
        for (let i = 0; i < N; i++) d += Math.hypot(q[i][0] - t.p[i][0], q[i][1] - t.p[i][1]) / N;
        if (!(best[t.id] <= d)) best[t.id] = d;
      }
    }
    const rank = Object.entries(best).sort((x, y) => x[1] - y[1]);
    const top = rank[0], mine = rank.find(r => active.includes(r[0]));
    const pick = mine && mine[1] < top[1] + .045 ? mine : top;
    return pick[1] < .2 ? pick[0] : null;
  }
  return { list, clashes, recognize, resample, length };
})();
if (typeof module !== 'undefined') module.exports = Shapes;
