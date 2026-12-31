// Game rules only: no drawing, no DOM. The page and the tests run this same file.
globalThis.Sim = (() => {
  const C = {
    speed: 150, r: 13, dash: 460, dashTime: .17, dashWait: 1.3, reach: 34,
    pr: 21, walk: 72, hunt: 157, range: 235, half: .52, near: 44,
    learn: .24, crowd: .3, crowdR: 78, scream: 170, regrow: 15, husk: 7,
  };
  const COATS = ['red', 'platelet', 'nerve', 'fat'];
  const NAMES = { red: 'red cell', platelet: 'platelet', nerve: 'nerve cell', fat: 'fat cell' };
  const G = 8, N = 20; // sdf grid, nav grid
  const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const adiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };

  function buildMap(L) {
    const gw = Math.ceil(L.w / G) + 1, gh = Math.ceil(L.h / G) + 1, f = new Float32Array(gw * gh);
    const tubes = L.tubes.map(([a, b, w]) => [...L.rooms[a], ...L.rooms[b], w]), rooms = Object.values(L.rooms);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const x = i * G, y = j * G; let d = 1e4;
      for (const [cx, cy, r] of rooms) d = smin(d, hyp(x - cx, y - cy) - r, 40);
      for (const [ax, ay, , bx, by, , w] of tubes) {
        const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        d = smin(d, hyp(x - ax - t * dx, y - ay - t * dy) - w, 40);
      }
      for (const [cx, cy, r] of L.posts) d = Math.max(d, r - hyp(x - cx, y - cy));
      f[j * gw + i] = -d; // positive inside the vessel
    }
    const sdf = (x, y) => {
      const u = clamp(x / G, 0, gw - 1.001), v = clamp(y / G, 0, gh - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * gw + i;
      return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + gw] * (1 - a) + f[k + gw + 1] * a) * b;
    };
    const valves = L.valves.map(([a, b, t, coat]) => {
      const A = L.rooms[a], B = L.rooms[b], w = L.tubes.find(q => (q[0] === a && q[1] === b) || (q[0] === b && q[1] === a))[2];
      const dx = B[0] - A[0], dy = B[1] - A[1], l = hyp(dx, dy);
      return { x: A[0] + dx * t, y: A[1] + dy * t, nx: dx / l, ny: dy / l, w: w + 10, coat, open: 0 };
    });
    const nw = Math.ceil(L.w / N), nh = Math.ceil(L.h / N), walk = new Uint8Array(nw * nh);
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) walk[j * nw + i] = sdf(i * N + N / 2, j * N + N / 2) > 20 ? 1 : 0;
    return { sdf, valves, nw, nh, walk };
  }

  const inValve = (v, x, y, pad) => Math.abs((x - v.x) * v.nx + (y - v.y) * v.ny) < pad && Math.abs((x - v.x) * -v.ny + (y - v.y) * v.nx) < v.w;

  // Steps to (x,y) from everywhere. shut(i,j) may block squares.
  function field(m, x, y, shut) {
    const { nw, nh, walk } = m, d = new Float32Array(nw * nh).fill(Infinity);
    let ci = clamp(x / N | 0, 0, nw - 1), cj = clamp(y / N | 0, 0, nh - 1), best = Infinity, s = -1;
    for (let j = Math.max(0, cj - 3); j <= Math.min(nh - 1, cj + 3); j++) for (let i = Math.max(0, ci - 3); i <= Math.min(nw - 1, ci + 3); i++) {
      const q = hyp(i * N + N / 2 - x, j * N + N / 2 - y); if (walk[j * nw + i] && q < best) { best = q; s = j * nw + i; }
    }
    if (s < 0) return d;
    d[s] = 0; let cur = [s];
    while (cur.length) {
      const nx = [];
      for (const k of cur) {
        const i = k % nw, j = k / nw | 0;
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
          const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= nw || q >= nh || (!a && !b)) continue;
          const n = q * nw + p, c = d[k] + (a && b ? 1.41 : 1);
          if (!walk[n] || c >= d[n] - .01 || (shut && shut(p * N + N / 2, q * N + N / 2))) continue;
          d[n] = c; nx.push(n);
        }
      }
      cur = nx;
    }
    return d;
  }
  function downhill(m, d, x, y) {
    const { nw, nh } = m, ci = x / N | 0, cj = y / N | 0; let best = Infinity, t = null;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      if (i < 0 || j < 0 || i >= nw || j >= nh) continue;
      const v = d[j * nw + i]; if (v < best) { best = v; t = [i * N + N / 2, j * N + N / 2]; }
    }
    return t;
  }

  function create(index, seed = 1) {
    const L = LEVELS[index], m = buildMap(L); let sd = seed * 7919 + index * 101 + 1;
    const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const at = p => typeof p === 'string' ? L.rooms[p].slice(0, 2) : p;
    const kinds = COATS.filter(c => L.cells.some(q => q[0] === c));
    const g = {
      L, index, m, rnd, kinds, slots: Math.min(2, kinds.length - 1), time: 0, status: 'play', events: [],
      known: { red: 0, platelet: 0, nerve: 0, fat: 0 }, wanted: [], alarms: 0, thefts: 0, husks: [], crowd: false, watched: false,
      exit: { x: L.rooms[L.exit][0], y: L.rooms[L.exit][1], r: 46 },
      p: { x: L.rooms[L.start][0], y: L.rooms[L.start][1], vx: 0, vy: 0, coat: null, dash: 0, wait: 0, dx: 1, dy: 0, target: null },
      cells: [], patrols: [],
    };
    for (const [coat, room, n] of L.cells) for (let i = 0; i < n; i++) {
      const [hx, hy, hr] = L.rooms[room]; let x, y, tries = 0;
      do { const a = rnd() * 6.28, r = (.45 + rnd() * .45) * (hr - 18); x = hx + Math.cos(a) * r; y = hy + Math.sin(a) * r; } while (tries++ < 60 && (m.sdf(x, y) < 22 || g.cells.some(c => hyp(c.x - x, c.y - y) < 36)));
      g.cells.push({ coat, x, y, hx, hy, hr, bare: 0, told: false, a: rnd() * 6.28, turn: rnd() * 2, r: coat === 'fat' ? 19 : 15 });
    }
    for (const route of L.patrols) {
      const sentry = typeof route[1] === 'number', stops = (sentry ? [route[0]] : route).map(at);
      const nx = stops[1] || stops[0];
      g.patrols.push({ sentry, base: sentry ? route[1] : 0, stops, i: sentry ? 0 : 1, x: stops[0][0], y: stops[0][1], face: sentry ? route[1] : Math.atan2(nx[1] - stops[0][1], nx[0] - stops[0][0]), state: 'walk', pause: 0, alert: 0, lost: 0, timer: 0, gx: 0, gy: 0, coat: null, sees: false, stare: 0, phase: g.patrols.length * 2, field: null, fkey: '' });
    }
    return g;
  }

  const emit = (g, type, o) => g.events.push({ type, ...o });
  function sight(g, x, y, tx, ty) {
    const d = hyp(tx - x, ty - y), n = Math.ceil(d / 9);
    for (let i = 1; i < n; i++) {
      const px = x + (tx - x) * i / n, py = y + (ty - y) * i / n;
      if (g.m.sdf(px, py) < 1) return false;
      for (const v of g.m.valves) if (inValve(v, px, py, 6)) return false;
    }
    return true;
  }
  function canSee(g, p, x, y) {
    const d = hyp(x - p.x, y - p.y); if (d > C.range) return false;
    if (d > C.near && Math.abs(adiff(Math.atan2(y - p.y, x - p.x), p.face)) > C.half) return false;
    return sight(g, p.x, p.y, x, y);
  }
  function push(g, o, r) {
    for (let k = 0; k < 2; k++) {
      const d = g.m.sdf(o.x, o.y); if (d >= r) return;
      const gx = g.m.sdf(o.x + 4, o.y) - g.m.sdf(o.x - 4, o.y), gy = g.m.sdf(o.x, o.y + 4) - g.m.sdf(o.x, o.y - 4), l = hyp(gx, gy) || 1;
      o.x += gx / l * (r - d); o.y += gy / l * (r - d);
    }
  }
  function addKnown(g, coat, n) {
    if (!coat || g.wanted.includes(coat)) return;
    g.known[coat] = Math.min(1, g.known[coat] + n);
    if (g.known[coat] >= 1) {
      g.wanted.push(coat); emit(g, 'learned', { coat });
      if (g.wanted.length > g.slots) { const o = g.wanted.shift(); g.known[o] = 0; emit(g, 'forgot', { coat: o }); }
    }
  }
  function chase(g, p) {
    if (p.state === 'chase') return;
    p.state = 'chase'; p.lost = 0; p.coat = g.p.coat; p.gx = g.p.x; p.gy = g.p.y; p.alert = 1;
    if (!g.patrols.some(q => q !== p && q.state === 'chase')) g.alarms++;
    emit(g, 'alarm', { p });
    for (const q of g.patrols) if (q !== p && (q.state === 'walk' || q.state === 'search') && hyp(q.x - p.x, q.y - p.y) < 300) look(q, g.p.x, g.p.y);
  }
  function look(p, x, y) { p.state = 'look'; p.gx = x; p.gy = y; p.timer = 7; }
  function go(g, p, x, y, sp, dt) {
    const d = hyp(x - p.x, y - p.y); if (d < 6) return true;
    let tx = x, ty = y, clear = true;
    for (let i = 1, n = Math.ceil(d / 14); i < n; i++) if (g.m.sdf(p.x + (x - p.x) * i / n, p.y + (y - p.y) * i / n) < 17) { clear = false; break; }
    if (!clear) {
      const key = (x / N | 0) + ',' + (y / N | 0);
      if (p.fkey !== key) { p.field = field(g.m, x, y); p.fkey = key; }
      const t = downhill(g.m, p.field, p.x, p.y); if (t) [tx, ty] = t;
    }
    const a = Math.atan2(ty - p.y, tx - p.x), s = Math.min(sp * dt, d);
    p.face += clamp(adiff(a, p.face), -(sp > 100 ? 8 : 3.6) * dt, (sp > 100 ? 8 : 3.6) * dt);
    p.x += Math.cos(a) * s; p.y += Math.sin(a) * s;
    return false;
  }

  function steal(g) {
    const p = g.p, c = p.target; if (!c) return false;
    const seenBy = g.patrols.filter(q => canSee(g, q, p.x, p.y));
    if (p.coat) g.husks.push({ x: p.x, y: p.y, coat: p.coat, t: C.husk });
    p.coat = c.coat; c.bare = C.regrow; c.told = false; g.thefts++; p.target = null;
    emit(g, 'steal', { x: c.x, y: c.y, coat: c.coat, c });
    if (seenBy.length) { addKnown(g, p.coat, 1); for (const q of seenBy) { if (q.state === 'chase') { q.coat = p.coat; } else chase(g, q); } }
    else for (const q of g.patrols) if (hyp(q.x - c.x, q.y - c.y) < C.scream && q.state === 'walk') { look(q, c.x, c.y); emit(g, 'heard', { p: q }); }
    return true;
  }

  function step(g, inp, dt) {
    if (g.status !== 'play') return;
    g.time += dt; const p = g.p, m = g.m;
    // player
    let ix = inp.x || 0, iy = inp.y || 0; const il = hyp(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    if (il > .15) { p.dx = ix / hyp(ix, iy); p.dy = iy / hyp(ix, iy); }
    p.wait = Math.max(0, p.wait - dt); p.dash = Math.max(0, p.dash - dt);
    if (inp.dash && !p.wait) { p.dash = C.dashTime; p.wait = C.dashWait; emit(g, 'dash', { x: p.x, y: p.y }); if (g.patrols.some(q => canSee(g, q, p.x, p.y))) addKnown(g, p.coat, .2); }
    const k = Math.min(1, dt * 14), tvx = p.dash ? p.dx * C.dash : ix * C.speed, tvy = p.dash ? p.dy * C.dash : iy * C.speed;
    if (p.dash) { p.vx = tvx; p.vy = tvy; } else { p.vx += (tvx - p.vx) * k; p.vy += (tvy - p.vy) * k; }
    const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; push(g, p, C.r);
    for (const v of m.valves) {
      const was = (ox - v.x) * v.nx + (oy - v.y) * v.ny, lat = Math.abs((p.x - v.x) * -v.ny + (p.y - v.y) * v.nx), now = (p.x - v.x) * v.nx + (p.y - v.y) * v.ny, pad = C.r + 5;
      let near = false;
      if (lat < v.w) {
        if (p.coat === v.coat) near = Math.abs(now) < 50;
        else if (Math.abs(now) < pad || was * now < 0) { const s = (was >= 0 ? 1 : -1) * pad - now; p.x += v.nx * s; p.y += v.ny * s; if (il > .3) emit(g, 'blocked', { coat: v.coat, v }); }
      }
      if (g.patrols.some(q => hyp(q.x - v.x, q.y - v.y) < 48)) near = true;
      v.open += ((near ? 1 : 0) - v.open) * Math.min(1, dt * 10);
    }
    // cells
    let best = C.reach + C.r; p.target = null; g.crowd = false;
    for (const c of g.cells) {
      if (c.bare) { c.bare = Math.max(0, c.bare - dt); if (!c.bare) emit(g, 'regrow', { x: c.x, y: c.y }); }
      c.turn -= dt; if (c.turn < 0) { c.turn = 1 + g.rnd() * 2.5; c.a = hyp(c.x - c.hx, c.y - c.hy) > c.hr * .8 ? Math.atan2(c.hy - c.y, c.hx - c.x) + g.rnd() - .5 : g.rnd() * 6.28; }
      const s = c.bare ? 42 : 17; c.x += Math.cos(c.a) * s * dt; c.y += Math.sin(c.a) * s * dt;
      for (const o of g.cells) if (o !== c) { const d = hyp(c.x - o.x, c.y - o.y); if (d < 34 && d > 0) { c.x += (c.x - o.x) / d * 24 * dt; c.y += (c.y - o.y) / d * 24 * dt; } }
      const d = hyp(c.x - p.x, c.y - p.y); if (d < c.r + C.r && d > 0) { const q = (c.r + C.r - d); c.x += (c.x - p.x) / d * q; c.y += (c.y - p.y) / d * q; }
      push(g, c, c.r);
      if (hyp(c.x - c.hx, c.y - c.hy) > c.hr) c.a = Math.atan2(c.hy - c.y, c.hx - c.x);
      if (!c.bare && c.coat === p.coat && d < C.crowdR) g.crowd = true;
      if (!c.bare && c.coat !== p.coat && d - c.r < best && sight(g, p.x, p.y, c.x, c.y)) { best = d - c.r; p.target = c; }
    }
    if (inp.steal) steal(g);
    for (const h of g.husks) h.t -= dt; g.husks = g.husks.filter(h => h.t > 0);
    // patrols
    g.watched = false;
    for (const q of g.patrols) {
      const d = hyp(p.x - q.x, p.y - q.y), sees = canSee(g, q, p.x, p.y), threat = !p.coat || g.wanted.includes(p.coat);
      const to = Math.atan2(p.y - q.y, p.x - q.x); q.sees = sees; q.stare = Math.max(0, q.stare - dt);
      let still = false;
      if (sees) g.watched = true;
      if (q.state === 'chase') {
        if (sees && threat) { q.lost = 0; q.gx = p.x; q.gy = p.y; q.coat = p.coat; }
        else if (sees) { q.state = 'search'; q.timer = 2; q.alert = 0; emit(g, 'fooled', { p: q }); }
        else { q.lost += dt; if (q.lost < 1.1 && p.coat === q.coat) { q.gx = p.x; q.gy = p.y; } }
        const h = g.husks.find(h => h.coat === q.coat && q.coat !== p.coat && hyp(h.x - q.x, h.y - q.y) < C.range && sight(g, q.x, q.y, h.x, h.y));
        if (h && q.state === 'chase' && !(sees && threat)) { q.state = 'eat'; q.husk = h; q.timer = 1.4; }
      } else {
        if (sees && threat) {
          if (!q.alert) emit(g, 'notice', { p: q });
          q.alert += dt / (.18 + .5 * d / C.range); still = true;
          q.face += clamp(adiff(to, q.face), -5 * dt, 5 * dt);
          if (q.alert >= 1) chase(g, q);
        } else {
          q.alert = Math.max(0, q.alert - dt * .8);
          if (sees) {
            const b = g.known[p.coat]; addKnown(g, p.coat, dt * C.learn * (g.L.learn || 1) * (1.3 - .7 * d / C.range) * (g.crowd ? C.crowd : 1));
            if (b < .55 && g.known[p.coat] >= .55) emit(g, 'suspect', { p: q });
            if (!q.greeted || g.time - q.greeted > 12) { q.greeted = g.time; if (b < .5) emit(g, 'greet', { p: q, coat: p.coat }); }
            if (b > .55 && !g.crowd) { still = true; q.face += clamp(adiff(to, q.face), -2.4 * dt, 2.4 * dt); }
          }
        }
        for (const c of g.cells) if (c.bare && !c.told && canSee(g, q, c.x, c.y)) { c.told = true; addKnown(g, c.coat, .34); emit(g, 'witness', { p: q, coat: c.coat }); }
      }
      if (q.state === 'chase') {
        if (go(g, q, q.gx, q.gy, C.hunt, dt) && !sees) { q.state = 'search'; q.timer = 3; q.alert = 0; emit(g, 'lost', { p: q }); }
        if (d < C.pr + C.r - 5 && sees && threat) { g.status = 'caught'; g.by = q; emit(g, 'caught', { p: q }); return; }
      } else if (still) { /* staring at you */ }
      else if (q.state === 'eat') { if (!g.husks.includes(q.husk)) { q.state = 'search'; q.timer = 2; q.alert = 0; } else if (hyp(q.husk.x - q.x, q.husk.y - q.y) > 16) go(g, q, q.husk.x, q.husk.y, C.hunt, dt); else if ((q.timer -= dt) < 0) { g.husks = g.husks.filter(h => h !== q.husk); q.state = 'search'; q.timer = 1.5; q.alert = 0; emit(g, 'ate', { p: q }); } }
      else if (q.state === 'look') { q.timer -= dt; if (go(g, q, q.gx, q.gy, 105, dt) || hyp(q.gx - q.x, q.gy - q.y) < 24 || q.timer < 0) { q.state = 'search'; q.timer = 2.2; } }
      else if (q.state === 'search') { q.timer -= dt; q.face += Math.sin(q.timer * 2.6) * 2.4 * dt; if (q.timer < 0) q.state = 'walk'; }
      else if (q.sentry) {
        const [sx, sy] = q.stops[0];
        if (hyp(sx - q.x, sy - q.y) > 6) go(g, q, sx, sy, C.walk, dt);
        else { q.phase += dt * .75; q.face += clamp(adiff(q.base + Math.sin(q.phase) * 1.25, q.face), -2 * dt, 2 * dt); }
      } else if (q.pause > 0) { q.pause -= dt; q.face += Math.sin(q.pause * 5) * 1.1 * dt; }
      else if (go(g, q, ...q.stops[q.i], C.walk, dt)) { q.i = (q.i + 1) % q.stops.length; q.pause = .5; }
      for (const o of g.patrols) if (o !== q) { const e = hyp(q.x - o.x, q.y - o.y); if (e < 44 && e > 0) { q.x += (q.x - o.x) / e * 40 * dt; q.y += (q.y - o.y) / e * 40 * dt; } }
      push(g, q, 17);
    }
    if (hyp(p.x - g.exit.x, p.y - g.exit.y) < g.exit.r) { g.status = 'won'; emit(g, 'won', {}); }
  }
  return { C, COATS, NAMES, create, step, sight, canSee, field, downhill, inValve, adiff, N };
})();
