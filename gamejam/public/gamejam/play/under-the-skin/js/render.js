/* Draws the board. Reads the simulation, never changes it. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  const T = U.TUNE, TAU = Math.PI * 2;
  const INK = '#3a0f2a', CREAM = '#fff3df';
  const C = {
    0: { body: '#ffcc3d', dark: '#e2901c', light: '#ffe796' },
    1: { body: '#3bd3bf', dark: '#12968e', light: '#b0f6e6' },
    2: { body: '#ff8a4a', dark: '#c9501c', light: '#ffc79a' },
    '-1': { body: '#efacbd', dark: '#c97991', light: '#ffd7df' },
  };
  U.COLORS = C;
  const FONT = '"Grandstander", "Comic Sans MS", system-ui, sans-serif';

  function blob(c, x, y, r, bumps, amp, ph) {
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU, k = r * (1 + amp * Math.sin(a * bumps + ph));
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    c.closePath();
  }

  /* One island character. Silhouettes differ by side: defenders are round with two feelers,
     jellies are domes with legs and one eye, the Lunch Bunch is a bitten cookie, neutrals are pebbles. */
  function body(c, x, y, r, o) {
    const { owner, core, t, id, off } = o, k = C[owner], w = t * 2 + id;
    c.lineCap = c.lineJoin = 'round';
    c.fillStyle = 'rgba(50,5,35,.32)';
    c.beginPath(); c.ellipse(x + r * 0.1, y + r * 0.9, r * 0.95, r * 0.3, 0, 0, TAU); c.fill();
    if (owner === 0) {
      c.strokeStyle = k.dark; c.lineWidth = r * 0.14;
      for (const d of [-1, 1]) {
        const a = d * 0.42 + Math.sin(w + d) * 0.07, bx = x + Math.sin(a) * r * 0.8, by = y - Math.cos(a) * r * 0.8;
        const tx = x + Math.sin(a) * r * 1.22, ty = y - Math.cos(a) * r * 1.22;
        c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.lineTo(tx - r * 0.17, ty - r * 0.18); c.moveTo(tx, ty); c.lineTo(tx + r * 0.17, ty - r * 0.18); c.stroke();
      }
    }
    if (owner === 1) {
      c.strokeStyle = k.dark; c.lineWidth = r * 0.2;
      for (let i = -2; i <= 2; i++) {
        const lx = x + i * r * 0.36; c.beginPath(); c.moveTo(lx, y + r * 0.4);
        c.quadraticCurveTo(lx + Math.sin(w + i) * r * 0.22, y + r * 0.9, lx + Math.sin(w * 1.2 + i) * r * 0.16, y + r * 1.22); c.stroke();
      }
    }
    const shape = () => {
      if (owner === 1) {
        c.beginPath(); c.moveTo(x - r, y + r * 0.45);
        c.bezierCurveTo(x - r * 1.1, y - r * 1.25, x + r * 1.1, y - r * 1.25, x + r, y + r * 0.45);
        for (let i = 0; i < 4; i++) c.quadraticCurveTo(x + r * (0.75 - i * 0.5), y + r * (0.95 + 0.06 * Math.sin(w + i)), x + r * (0.5 - i * 0.5), y + r * 0.5);
        c.closePath();
      } else if (owner === 2) {
        c.beginPath(); c.arc(x, y, r, -0.1, TAU - 1.05); c.arc(x + r * 0.8, y - r * 0.62, r * 0.4, 3.6, 1.4, true); c.closePath();
      } else blob(c, x, y, r, owner === 0 ? 3 : 5, owner === 0 ? 0.02 : 0.05, owner === 0 ? w : id);
    };
    shape(); c.fillStyle = k.dark; c.fill();
    c.save(); shape(); c.clip();
    c.fillStyle = k.body; c.beginPath(); c.arc(x - r * 0.14, y - r * 0.16, r * 1.02, 0, TAU); c.fill();
    c.fillStyle = k.light; c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.6, r * 0.3, r * 0.15, -0.6, 0, TAU); c.fill();
    if (owner === 2) { c.fillStyle = '#7d2b10'; for (const [a, b] of [[-0.6, 0.1], [0.45, 0.35], [-0.1, -0.75], [0, 0.75]]) { c.beginPath(); c.arc(x + a * r, y + b * r, r * 0.1, 0, TAU); c.fill(); } }
    if (off) { c.fillStyle = 'rgba(70,20,55,.42)'; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
    c.restore();
    if (core != null) { // cores wear hats
      const h = y - r * 0.82;
      if (owner === 0) {
        c.fillStyle = '#e8364f'; c.beginPath(); c.arc(x, h + r * 0.08, r * 0.5, Math.PI, 0); c.closePath(); c.fill();
        c.fillStyle = CREAM; c.fillRect(x - r * 0.62, h + r * 0.02, r * 1.24, r * 0.14);
      } else {
        c.fillStyle = '#b14be0'; c.beginPath(); c.moveTo(x - r * 0.5, h + r * 0.14);
        for (let i = 0; i < 3; i++) { c.lineTo(x + r * (-0.5 + i * 0.5), h - r * 0.36); if (i < 2) c.lineTo(x + r * (-0.25 + i * 0.5), h - r * 0.04); }
        c.lineTo(x + r * 0.5, h + r * 0.14); c.closePath(); c.fill();
      }
    }
    face(c, x, y - r * 0.12, r, o);
  }

  function face(c, x, y, r, { owner, mood, t, id }) {
    c.fillStyle = c.strokeStyle = INK; c.lineWidth = r * 0.085;
    const eyes = owner === 1 ? [0] : [-0.32, 0.32], blink = (t + id * 0.7) % 4 < 0.13;
    for (const d of eyes) {
      const ex = x + d * r, ey = y - r * 0.08, big = owner === 1 ? 0.3 : 0.19;
      c.beginPath();
      if (mood === 'sleep') { c.arc(ex, ey - r * 0.05, r * 0.15, 0.3, Math.PI - 0.3); c.stroke(); continue; }
      if (mood === 'joy') { c.arc(ex, ey + r * 0.1, r * big * 0.8, Math.PI + 0.3, -0.3); c.stroke(); continue; }
      if (blink) { c.moveTo(ex - r * 0.14, ey); c.lineTo(ex + r * 0.14, ey); c.stroke(); continue; }
      const h = mood === 'scared' ? 1.2 : 1;
      c.fillStyle = '#fff'; c.ellipse(ex, ey, r * big, r * big * h, 0, 0, TAU); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(ex + r * 0.05 * Math.sin(t + id), ey + r * 0.03, r * big * (mood === 'scared' ? 0.36 : 0.55), 0, TAU); c.fill();
      if (mood === 'sad') { c.fillStyle = C[owner].dark; c.beginPath(); c.ellipse(ex, ey - r * big * 0.85, r * big * 1.15, r * big * 0.7, 0, 0, TAU); c.fill(); }
    }
    const m = y + r * 0.3; c.strokeStyle = INK; c.beginPath();
    if (mood === 'sleep') { c.moveTo(x - r * 0.08, m); c.lineTo(x + r * 0.08, m); c.stroke(); }
    else if (mood === 'sad') { c.arc(x, m + r * 0.14, r * 0.15, Math.PI + 0.3, -0.3); c.stroke(); }
    else if (mood === 'scared') { c.fillStyle = INK; c.ellipse(x, m + r * 0.03, r * 0.1, r * 0.13, 0, 0, TAU); c.fill(); }
    else if (mood === 'joy') { c.fillStyle = INK; c.arc(x, m - r * 0.06, r * 0.2, 0, Math.PI); c.fill(); }
    else { c.arc(x, m - r * 0.08, r * 0.16, 0.3, Math.PI - 0.3); c.stroke(); }
  }

  function pill(c, x, y, text, size, bg = INK, fg = '#fff') {
    c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = Math.max(size * 1.5, c.measureText(text).width + size * 0.8), h = size * 1.3;
    c.fillStyle = bg; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.fillStyle = fg; c.fillText(text, x, y + size * 0.09);
    return w;
  }

  function scissors(c, x, y, r, n, col) {
    c.fillStyle = CREAM; c.beginPath(); c.roundRect(x - r * 1.5, y - r, r * 3, r * 2, r); c.fill();
    c.strokeStyle = col; c.lineWidth = r * 0.24; c.beginPath();
    const q = x - r * 0.62;
    c.arc(q - r * 0.36, y - r * 0.38, r * 0.22, 0, TAU); c.moveTo(q - r * 0.14, y + r * 0.38); c.arc(q - r * 0.36, y + r * 0.38, r * 0.22, 0, TAU);
    c.moveTo(q - r * 0.18, y - r * 0.25); c.lineTo(q + r * 0.6, y + r * 0.45); c.moveTo(q - r * 0.18, y + r * 0.25); c.lineTo(q + r * 0.6, y - r * 0.45); c.stroke();
    c.fillStyle = INK; c.font = `800 ${r * 1.5}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x + r * 0.75, y + r * 0.12);
  }

  class Renderer {
    constructor(canvas) { this.cv = canvas; this.c = canvas.getContext('2d'); this.fx = []; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; }

    fit(sim) {
      const b = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      const W = Math.round(b.width), H = Math.round(b.height);
      if (!W || !H) return;
      const key = [W, H, d, sim.level.map].join();
      if (key === this.key) return;
      this.key = key; this.W = W; this.H = H; this.d = d;
      this.cv.width = W * d; this.cv.height = H * d;
      this.tall = H > W * 1.05;
      // on a tall screen the board turns a quarter: your side is at the bottom
      const ww = this.tall ? 606 : 1040, wh = this.tall ? 1040 : 606;
      this.s = Math.min(W / ww, H / wh);
      this.ox = W / 2; this.oy = H / 2;
      this.paintGround(sim);
    }
    X(p) { return this.ox + (this.tall ? p.y - 302 : p.x - 500) * this.s; }
    Y(p) { return this.oy + (this.tall ? 500 - p.x : p.y - 302) * this.s; }
    R(n) { return n.r * this.s * (this.tall ? 1.06 : 1); }
    hit(sim, x, y) {
      let best = null, bd = Infinity;
      for (const n of sim.nodes) { const d = Math.hypot(this.X(n) - x, this.Y(n) - y); if (d < bd && d < Math.max(27, this.R(n) * 1.25)) { bd = d; best = n; } }
      return best;
    }
    hitTendril(sim, x, y, fac) {
      let best = null, bd = 16;
      for (const t of sim.tendrils) if (t.fac === fac) {
        const a = this.end(sim, t, 0), b = this.end(sim, t, 1), d = U.segDist(x, y, a.x, a.y, b.x, b.y);
        if (d < bd) { bd = d; best = t; }
      }
      return best;
    }

    paintGround(sim) {
      const g0 = (this.ground = document.createElement('canvas')); g0.width = this.cv.width; g0.height = this.cv.height;
      const c = g0.getContext('2d'), { W, H, s } = this, r = U.rng(5); c.scale(this.d, this.d);
      c.fillStyle = '#7c1a48'; c.fillRect(0, 0, W, H);
      const P = (x, y) => [this.X({ x, y }), this.Y({ x, y })];
      const arena = (grow) => {
        c.beginPath();
        if (sim.map.heart) {
          const h = (x, y) => P(500 + (x - 500) * grow, 310 + (y - 310) * grow);
          c.moveTo(...h(500, 120)); c.bezierCurveTo(...h(430, 5), ...h(130, 0), ...h(95, 210)); c.bezierCurveTo(...h(70, 400), ...h(330, 500), ...h(500, 600));
          c.bezierCurveTo(...h(670, 500), ...h(930, 400), ...h(905, 210)); c.bezierCurveTo(...h(870, 0), ...h(570, 5), ...h(500, 120));
        } else for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * TAU, k = grow * (1 + 0.035 * Math.sin(a * 9) + 0.02 * Math.sin(a * 5 + 1));
          const e = (v) => Math.sign(v) * Math.abs(v) ** 0.62; // a squarish tummy
          c[i ? 'lineTo' : 'moveTo'](...P(500 + e(Math.cos(a)) * 488 * k, 302 + e(Math.sin(a)) * 274 * k));
        }
        c.closePath();
      };
      // soft folds outside
      for (let i = 0; i < 26; i++) { const q = Math.min((40 + r() * 90) * Math.max(0.6, s), H * 0.3), x = r() * W, y = q + r() * (H - 2 * q); c.fillStyle = i % 2 ? '#8b2352' : '#6d1540'; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
      c.save(); c.translate(0, 9 * s); arena(1.02); c.fillStyle = '#5a0f35'; c.fill(); c.restore();
      arena(1.02); c.fillStyle = '#d9577c'; c.fill();
      arena(0.985); const f = c.createLinearGradient(0, 0, W * 0.3, H); f.addColorStop(0, '#b63a68'); f.addColorStop(1, '#94265a'); c.fillStyle = f; c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 46; i++) {
        const [x, y] = P(40 + r() * 920, 20 + r() * 560), q = (7 + r() * 30) * s;
        c.fillStyle = i % 3 ? 'rgba(255,140,165,.13)' : 'rgba(80,10,55,.16)'; c.beginPath(); c.ellipse(x, y, q * 1.4, q, r() * 3, 0, TAU); c.fill();
      }
      c.lineWidth = 9 * s; c.lineCap = 'round'; c.strokeStyle = 'rgba(80,10,55,.17)';
      for (let i = 0; i < 9; i++) { const x = 90 + r() * 820, y = 50 + r() * 500; c.beginPath(); c.moveTo(...P(x, y)); c.bezierCurveTo(...P(x + 60, y - 50), ...P(x + 70, y + 60), ...P(x + 150, y)); c.stroke(); }
      c.restore();
      for (const [kind, x, y, q] of sim.map.rocks) this.rock(c, kind, ...P(x, y), q * s);
    }
    rock(c, kind, x, y, r) {
      const dot = (cx, cy, q, col) => { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, q, 0, TAU); c.fill(); };
      c.fillStyle = 'rgba(50,5,35,.35)'; c.beginPath(); c.ellipse(x + r * 0.15, y + r * 0.85, r, r * 0.35, 0, 0, TAU); c.fill();
      if (kind === 'marble') { dot(x, y, r, '#5b6fe0'); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.strokeStyle = '#ffd25e'; c.lineWidth = r * 0.35; c.beginPath(); c.moveTo(x - r, y + r * 0.5); c.quadraticCurveTo(x, y - r * 0.9, x + r, y + r * 0.1); c.stroke(); c.restore(); dot(x - r * 0.4, y - r * 0.45, r * 0.18, '#fff'); }
      if (kind === 'button') { dot(x, y, r, '#c8322f'); dot(x, y, r * 0.74, '#ee5a4c'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a * r * 0.24, y + b * r * 0.24, r * 0.12, '#6b1420'); }
      if (kind === 'lunchbox') {
        const w = r * 1.75, h = r * 1.25;
        c.strokeStyle = CREAM; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x, y - h * 0.5, r * 0.36, Math.PI, 0); c.stroke();
        c.fillStyle = '#2f58c9'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r * 0.22); c.fill();
        c.fillStyle = '#4b7bf0'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h * 0.45, r * 0.22); c.fill();
        dot(x, y + h * 0.05, r * 0.27, '#ff8a4a'); dot(x - r * 0.08, y, r * 0.05, INK); dot(x + r * 0.08, y, r * 0.05, INK);
      }
    }

    /* A tendril's ends sit on the island rims; two opposing links run side by side. */
    end(sim, t, k) {
      const a = sim.pos(t.a), b = sim.pos(t.b), ax = this.X(a), ay = this.Y(a), bx = this.X(b), by = this.Y(b);
      const l = Math.hypot(bx - ax, by - ay) || 1, twin = sim.tendrils.some((o) => o.a === t.b && o.b === t.a) ? 7 * Math.max(0.7, this.s) : 0;
      const ox = (-(by - ay) / l) * twin, oy = ((bx - ax) / l) * twin;
      const q = k ? 1 - (this.R(b) * 0.95) / l : (this.R(a) * 0.8) / l;
      return { x: ax + (bx - ax) * q + ox, y: ay + (by - ay) * q + oy };
    }

    line(pts, col, w, dash = [], off = 0) {
      const c = this.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash); c.lineDashOffset = off;
      c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); c.stroke(); c.setLineDash([]);
    }
    pts(sim, path) { return path.map((id) => { const p = sim.pos(id); return { x: this.X(p), y: this.Y(p) }; }); }
    arrow(a, b, col, size) {
      const c = this.c, an = Math.atan2(b.y - a.y, b.x - a.x); c.save(); c.translate(b.x, b.y); c.rotate(an); c.fillStyle = col;
      c.beginPath(); c.moveTo(size, 0); c.lineTo(-size * 0.7, -size * 0.8); c.lineTo(-size * 0.7, size * 0.8); c.closePath(); c.fill(); c.restore();
    }

    add(type, dur, o) { this.fx.push({ type, dur, t0: this.now || 0, ...o }); if (this.fx.length > 80) this.fx.shift(); }

    draw(sim, ui, now, lead) {
      this.fit(sim); if (!this.W) return;
      const c = this.c, s = this.s, t = this.calm ? 0 : now; this.now = now;
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.ground, 0, 0); c.setTransform(this.d, 0, 0, this.d, 0, 0);
      const cut = new Set(ui.cut || []);
      this.roads(sim, t); this.tendrils(sim, ui, t);

      // the last order's road stays open, ready to be used again
      if (ui.again && !ui.routes) for (const p of ui.again) this.line(this.pts(sim, p), 'rgba(255,231,150,.55)', 3, [2, 9], 0);
      for (const e of this.fx) if (e.type === 'route') {
        const k = 1 - (now - e.t0) / e.dur; if (k <= 0) continue;
        c.globalAlpha = Math.min(1, k * 2);
        for (const p of e.paths) { const q = this.pts(sim, p); this.line(q, C[e.fac].body, 6 * s + 2, [12, 9], -t * 60); }
        const n = sim.nodes[e.dst]; c.strokeStyle = C[e.fac].light; c.lineWidth = 3; c.beginPath(); c.arc(this.X(n), this.Y(n), this.R(n) * (1.35 + k * 0.5), 0, TAU); c.stroke();
        c.globalAlpha = 1;
      }
      if (ui.routes) for (const p of ui.routes) { const q = this.pts(sim, p); this.line(q, INK, 11 * s + 3); this.line(q, CREAM, 6 * s + 2, [14, 9], -t * 60); this.arrow(q[q.length - 2], { x: (q[q.length - 2].x + q[q.length - 1].x * 1.4) / 2.4, y: (q[q.length - 2].y + q[q.length - 1].y * 1.4) / 2.4 }, CREAM, 12 * s + 4); }
      if (ui.reach) { // tendril being dragged out
        const n = sim.nodes[ui.reach.from], x = this.X(n), y = this.Y(n);
        c.setLineDash([4, 8]); c.strokeStyle = 'rgba(255,243,223,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, sim.range(0) * s, 0, TAU); c.stroke(); c.setLineDash([]);
        for (const id of ui.reach.ok) { const m = sim.nodes[id]; c.strokeStyle = CREAM; c.lineWidth = 3; c.beginPath(); c.arc(this.X(m), this.Y(m), this.R(m) * 1.3, 0, TAU); c.stroke(); }
        this.line([{ x, y }, ui.reach.to], ui.reach.bad ? 'rgba(60,15,42,.8)' : C[0].light, 9 * s + 2, ui.reach.bad ? [3, 12] : []);
      }
      if (ui.sever) { const a = this.end(sim, ui.sever, 0), b = this.end(sim, ui.sever, 1); this.line([a, b], '#fff', 3, [4, 6]); }

      for (const n of sim.nodes) this.island(sim, ui, n, t, now, cut);
      const loose = sim.packets.filter((p) => p.n > 0);
      for (const p of loose) this.packet(sim, p, t, lead);
      for (const n of sim.nodes) if (!n.eaten) this.badge(sim, n); // counts stay on top of everything that moves
      for (const p of loose) if (!p.stream || p.n > 1) this.packetLabel(sim, p, lead);
      this.effects(sim, now);
      if (ui.tip) this.tip(ui.tip);
    }

    roads(sim, t) {
      const s = this.s;
      const list = sim.scheme === 'orders' ? sim.links : sim.map.links.map(([a, b]) => ({ a, b, ghost: true }));
      for (const l of list) {
        const [p, q] = this.pts(sim, [l.a, l.b]);
        if (l.ghost) { if (sim.level.mob) this.line([p, q], 'rgba(90,15,53,.35)', 5 * s, [1, 14 * s]); continue; }
        const dead = sim.nodes[l.a].eaten || sim.nodes[l.b].eaten;
        if (l.snapped || dead) { // two frayed ends
          const f = (k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
          this.line([p, f(0.33)], '#5a0f35', 5 * s, [6, 7]); this.line([q, f(0.67)], '#5a0f35', 5 * s, [6, 7]); continue;
        }
        const st = Math.max(0, Math.min(1, (l.stretch - 1.02) / (T.stretchSnap - 1.02))), warn = l.stretch > T.stretchWarn;
        const own = sim.nodes[l.a].owner === sim.nodes[l.b].owner && sim.nodes[l.a].on && sim.nodes[l.b].on ? sim.nodes[l.a].owner : null;
        const pts = warn ? this.wobble(p, q, t, 3.5 * s) : [p, q];
        this.line(pts, '#5a0f35', (13 - 7 * st) * s + 2);
        this.line(pts, warn ? '#fff' : own != null ? C[own].body : l.fac === 0 ? '#f6c98a' : '#e58ba4', (7 - 4.5 * st) * s + 1, l.fac === 0 && own == null ? [6, 8] : []);
      }
    }
    wobble(p, q, t, amp) {
      const l = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l, out = [];
      for (let i = 0; i <= 14; i++) { const k = i / 14, w = Math.sin(k * 16 + t * 24) * amp * Math.sin(k * Math.PI); out.push({ x: p.x + (q.x - p.x) * k + nx * w, y: p.y + (q.y - p.y) * k + ny * w }); }
      return out;
    }

    tendrils(sim, ui, t) {
      const s = Math.max(0.6, this.s), c = this.c;
      for (const d of sim.tendrils) {
        const a = this.end(sim, d, 0); let b = this.end(sim, d, 1);
        const len = sim.dist(d.a, d.b), k = d.live ? 1 : Math.min(1, d.g / len);
        b = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
        const col = C[d.fac], warn = d.stretch > T.stretchWarn, thin = 1 - 0.55 * Math.max(0, Math.min(1, (d.stretch - 1.02) / 0.18));
        const pts = this.wobble(a, b, d.live && !warn ? t * 0.12 + d.id : t, (warn ? 4 : 5) * s);
        if (d.paused) c.globalAlpha = 0.7;
        this.line(pts, INK, 13 * s * thin + 2); this.line(pts, col.dark, 11 * s * thin); this.line(pts, warn ? '#fff' : col.body, 6 * s * thin, d.paused ? [2, 12] : [], 0);
        if (d.live && !d.paused) this.line(pts, col.light, 3 * s, [3, 16], -t * 55);
        const e = pts[pts.length - 1]; c.fillStyle = col.body; c.strokeStyle = INK; c.lineWidth = 2;
        if (d.live) this.arrow(pts[pts.length - 3], e, INK, 11 * s), this.arrow(pts[pts.length - 3], e, col.light, 7 * s);
        else { c.beginPath(); c.arc(e.x, e.y, 8 * s, 0, TAU); c.fill(); c.stroke(); }
        c.globalAlpha = 1;
        if (d.paused) { const m = pts[7]; c.fillStyle = CREAM; c.beginPath(); c.arc(m.x, m.y, 11, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(m.x - 5, m.y - 5, 4, 10); c.fillRect(m.x + 1, m.y - 5, 4, 10); }
      }
    }

    island(sim, ui, n, t, now, cut) {
      const c = this.c, x = this.X(n), y = this.Y(n), owned = n.owner === 0 || n.owner === 1, off = owned && !n.on;
      let r = this.R(n);
      if (n.eaten) { // crumbs until it grows back
        const all = T.snackRecover * (sim.muts.has('appetite') ? 0.5 : 1), k = 1 - n.eaten / all;
        c.fillStyle = 'rgba(60,8,40,.55)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.strokeStyle = CREAM; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
        pill(c, x, y, Math.ceil(n.eaten) + 's', 15, CREAM, INK); return;
      }
      const threat = sim.packets.some((p) => p.fac !== n.owner && p.path[p.path.length - 1] === n.id && p.i + 2 === p.path.length);
      const cheer = this.fx.some((e) => e.type === 'burst' && e.id === n.id && now - e.t0 < 1.2);
      const bump = n.pulse != null ? Math.max(0, 1 - (sim.t - n.pulse) / 0.3) : 0;
      if (!this.calm) r *= 1 + bump * 0.06;
      if (n.type === 'fast') { c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y + r * (0.95 + i * 0.16), r * (0.8 - i * 0.05), r * 0.2, 0, 0, Math.PI); c.stroke(); } }
      // production pulse
      if (owned && n.on && n.pulse != null) {
        const k = (sim.t - n.pulse) / 0.8;
        if (k < 1) { c.globalAlpha = 1 - k; c.strokeStyle = C[n.owner].light; c.lineWidth = 4 * (1 - k) + 1; c.beginPath(); c.arc(x, y, r * (1.05 + k * 0.55), 0, TAU); c.stroke(); c.globalAlpha = 1; }
      }
      const doomed = cut.has(n.id);
      body(c, x, y, r, { owner: n.owner, core: n.core, t, id: n.id, off, mood: n.owner === -1 ? 'sleep' : doomed || (threat && n.owner >= 0) ? 'scared' : off ? 'sad' : cheer ? 'joy' : 'calm' });
      if (n.type === 'pouch') { c.strokeStyle = CREAM; c.lineWidth = 2.5; c.setLineDash([5, 4]); c.beginPath(); c.arc(x, y + r * 0.3, r * 0.62, 0.15, Math.PI - 0.15); c.closePath(); c.stroke(); c.setLineDash([]); }
      if (off || doomed) { // the broken ring: four arcs with clear gaps
        c.strokeStyle = doomed ? '#fff' : '#d9c3d3'; c.lineWidth = doomed ? 5 : 4;
        for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + 0.35 + (doomed ? t * 0.8 : 0); c.beginPath(); c.arc(x, y, r * 1.3, a, a + 0.85); c.stroke(); }
      }
      if (ui.sel && ui.sel.has(n.id)) { c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.beginPath(); c.arc(x, y, r * 1.22, 0, TAU); c.stroke(); }
    }
    badge(sim, n) {
      const c = this.c, x = this.X(n), y = this.Y(n), r = this.R(n), owned = n.owner === 0 || n.owner === 1, off = owned && !n.on;
      const size = Math.max(15, Math.min(24, (n.core != null ? 23 : 20) * this.s * 1.05));
      pill(c, x, y + r * 0.82, String(n.units), size, off ? '#6d5566' : INK, n.units >= sim.cap(n) ? '#ffe796' : '#fff');
      if (owned) {
        const k = sim.cutPreview(n.id).length;
        if (k >= 1 && n.core == null) scissors(c, x + r * 1.02, y - r * 0.85, Math.max(8.5, 10 * this.s), k, n.owner ? C[1].dark : C[0].dark);
      }
      if (n.core != null) { // someone is holding this core
        const f = 1 - n.core, need = sim.holdNeed(f);
        if (sim.hold[f] > 0) {
          const k = sim.hold[f] / need;
          c.strokeStyle = 'rgba(58,15,42,.6)'; c.lineWidth = 12; c.beginPath(); c.arc(x, y, r * 1.5, 0, TAU); c.stroke();
          c.strokeStyle = C[f].body; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r * 1.5, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
          pill(c, x, y - r * 1.62, 'Hold ' + (need - sim.hold[f]).toFixed(1), Math.max(16, 20 * this.s), C[f].body, INK);
        }
      }
    }

    where(sim, p, lead) {
      const a = sim.pos(p.path[p.i]), b = sim.pos(p.path[p.i + 1]), len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const k = Math.min(1, p.p + (T.speed * (p.back ? T.backMul : 1) * lead) / len);
      return { x: this.X(a) + (this.X(b) - this.X(a)) * k, y: this.Y(a) + (this.Y(b) - this.Y(a)) * k, a: Math.atan2(this.Y(b) - this.Y(a), this.X(b) - this.X(a)) };
    }
    packet(sim, p, t, lead) {
      const c = this.c, w = this.where(sim, p, lead), k = C[p.fac], s = Math.max(0.65, this.s);
      if (p.stream) for (const id of [p.path[p.i], p.path[p.i + 1]]) { // singles slip under the island they leave or enter
        const n = sim.nodes[id]; if (Math.hypot(this.X(n) - w.x, this.Y(n) - w.y) < this.R(n) * 0.95) return;
      }
      if (p.mob) { body(c, w.x, w.y + Math.sin(t * 9) * 3, 21 * s, { owner: 2, core: null, t, id: p.id, mood: 'joy' }); return; }
      const m = p.stream ? 1 : Math.min(13, 1 + Math.ceil(p.n / 4));
      const nx = -Math.sin(w.a), ny = Math.cos(w.a);
      for (let i = m - 1; i >= 0; i--) {
        const row = i === 0 ? 0 : Math.ceil(i / 3), col = i === 0 ? 0 : ((i - 1) % 3) - 1;
        const back = row * 11 * s, side = col * 11 * s + Math.sin(t * 9 + i * 2 + p.id) * 2 * s;
        const x = w.x - Math.cos(w.a) * back + nx * side, y = w.y - Math.sin(w.a) * back + ny * side, r = (p.stream ? 6 : 7) * s;
        c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 1.8, 0, TAU); c.fill();
        c.fillStyle = k.body; c.beginPath();
        if (p.fac === 1) { c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + r * 0.9); c.lineTo(x + r * 0.35, y + r * 0.3); c.lineTo(x, y + r); c.lineTo(x - r * 0.35, y + r * 0.3); c.lineTo(x - r, y + r * 0.9); c.closePath(); }
        else c.arc(x, y, r, 0, TAU);
        c.fill();
        c.fillStyle = INK; for (const d of p.fac === 1 ? [0] : [-1, 1]) { c.beginPath(); c.arc(x + d * r * 0.35, y - r * 0.1, r * 0.2, 0, TAU); c.fill(); }
      }
    }
    packetLabel(sim, p, lead) {
      const w = this.where(sim, p, lead);
      pill(this.c, w.x, w.y - 21 * Math.max(0.8, this.s) - (p.mob ? 8 : 0), String(p.n), Math.max(14, 17 * this.s), C[p.fac].light, INK);
    }

    effects(sim, now) {
      const c = this.c;
      this.fx = this.fx.filter((e) => now - e.t0 < e.dur);
      for (const e of this.fx) {
        const k = (now - e.t0) / e.dur, n = e.id != null ? sim.nodes[e.id] : null, x = n && this.X(n), y = n && this.Y(n);
        if (e.type === 'burst') {
          c.globalAlpha = 1 - k; c.fillStyle = C[e.fac].light; const r = this.R(n);
          for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, d = r * (1.1 + k * 1.1); c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 5 * (1 - k) + 1, 0, TAU); c.fill(); }
        }
        if (e.type === 'text') { c.globalAlpha = Math.min(1, 2.2 - k * 2.2); pill(c, x, y - this.R(n) * 1.35 - k * 16, e.text, e.size || 16, e.bg || CREAM, INK); }
        if (e.type === 'gust') {
          c.globalAlpha = Math.sin(Math.PI * Math.min(1, k)); const q = [];
          for (let i = 0; i < 16; i++) { const yy = ((i + 0.5) / 16) * this.H, off = ((i * 137) % 300) + k * this.W * 1.5 - this.W * 0.5; q.push([off, yy]); }
          for (const [gx, gy] of q) { c.strokeStyle = 'rgba(214,255,240,.85)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx, gy); c.bezierCurveTo(gx + 60, gy - 24, gx + 120, gy + 24, gx + 190, gy); c.stroke(); }
        }
        c.globalAlpha = 1;
      }
    }

    tip({ x, y, lines, tone }) {
      const c = this.c, size = 15, lh = 21; c.font = `700 ${size}px ${FONT}`;
      const max = Math.min(330, this.W - 40), out = [];
      for (const l of lines) { let cur = ''; for (const w of l.split(' ')) { const q = cur ? cur + ' ' + w : w; if (c.measureText(q).width > max && cur) { out.push(cur); cur = w; } else cur = q; } out.push(cur); }
      const w = Math.max(...out.map((l) => c.measureText(l).width)) + 24, h = out.length * lh + 14;
      let bx = Math.max(8, Math.min(this.W - w - 8, x - w / 2)), by = y - h - 6; if (by < 8) by = Math.min(this.H - h - 8, y + 74);
      c.fillStyle = tone === 'bad' ? '#ffd7df' : CREAM; c.beginPath(); c.roundRect(bx, by, w, h, 12); c.fill();
      c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle'; out.forEach((l, i) => c.fillText(l, bx + 12, by + 7 + lh * (i + 0.55)));
    }
  }
  U.Renderer = Renderer; U.drawBody = body; U.pill = pill;
})(globalThis);
