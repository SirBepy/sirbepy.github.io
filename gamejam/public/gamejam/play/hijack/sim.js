// Hijack: all game rules. No drawing, no DOM, so it runs in the browser and in tests.
const Sim = (() => {
  const W = 2400, H = 1600, LIFE = 4.5;
  const KINDS = {
    red:      { name: 'Red blood cell', r: 34, hp: 90,  speed: 270, ripe: 9,  cd: .85 },
    platelet: { name: 'Platelet',       r: 25, hp: 65,  speed: 235, ripe: 7,  cd: .5 },
    muscle:   { name: 'Muscle cell',    r: 46, hp: 170, speed: 165, ripe: 11, cd: 1.4 },
    nerve:    { name: 'Nerve cell',     r: 34, hp: 75,  speed: 215, ripe: 8,  cd: 1.1 },
    white:    { name: 'White blood cell', r: 48, hp: 200, speed: 225, ripe: 10, cd: .45 },
  };
  const STAGES = [
    { name: 'The cut',   cells: { red: 17, platelet: 9 }, whites: 2, killers: 0, first: 8, every: 7, squad: 4, cap: 14 },
    { name: 'The lung',  cells: { red: 12, platelet: 7, muscle: 8 }, whites: 4, killers: 1, first: 4, every: 6, squad: 6, cap: 20, breath: 1 },
    { name: 'The heart', cells: { red: 9, platelet: 6, muscle: 6, nerve: 9 }, whites: 4, killers: 3, first: 4, every: 5, squad: 7, cap: 26, beat: 1 },
  ];
  const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function create(stage = 0, seed = 1) {
    let s = (seed * 2654435761) >>> 0 || 1;
    const S = {
      W, H, LIFE, stage, def: STAGES[stage], t: 0, ev: [], cells: [], foes: [], shots: [], nid: 1,
      meter: 0, exit: null, over: null, chain: 0, best: 0, taken: 0, bursts: 0, slow: 0,
      squadT: STAGES[stage].first, whiteT: 0, killT: 0, beatT: 3, flow: 0,
      p: { x: 200, y: H / 2, vx: 1050, vy: 0, life: LIFE, host: null, naked: 0, safe: .8, aim: { x: 1, y: 0 } },
      rnd() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; },
    };
    addCell(S, 'red', 640, H / 2);          // the first host is always straight ahead
    addCell(S, stage ? 'muscle' : 'platelet', 860, H / 2 - 190);
    for (const k in S.def.cells) for (let i = 0; i < S.def.cells[k]; i++) spawnCell(S, k, 0);
    for (let i = 0; i < S.def.whites; i++) spawnFoe(S, 'white', 900);
    for (let i = 0; i < S.def.killers; i++) spawnFoe(S, 'killer', 1000);
    return S;
  }
  function addCell(S, k, x, y) {
    const K = KINDS[k], c = { id: S.nid++, k, x, y, vx: 0, vy: 0, r: K.r, hp: K.hp, max: K.hp, a: S.rnd() * 6.28, inf: 0, depth: 0, ripe: 0, cd: 0, dash: 0, dx: 1, dy: 0, host: false, age: 0 };
    S.cells.push(c); return c;
  }
  // Pick an open spot at least `min` away from the player.
  function spot(S, min) {
    let x, y;
    for (let i = 0; i < 40; i++) {
      x = 80 + S.rnd() * (W - 160); y = 80 + S.rnd() * (H - 160);
      if (hyp(x - S.p.x, y - S.p.y) < min) continue;
      if (S.cells.every(c => hyp(c.x - x, c.y - y) > c.r + 60)) break;
    }
    return [x, y];
  }
  function spawnCell(S, k, min) { return addCell(S, k, ...spot(S, min)); }
  function addFoe(S, k, x, y) {
    const f = { id: S.nid++, k, x, y, vx: 0, vy: 0, r: k === 'anti' ? 11 : k === 'white' ? 48 : 30, daze: 0, cd: 1, st: 'seek', tm: 0, dx: 1, dy: 0, a: S.rnd() * 6.28, stuck: false, sa: 0, hit: false, age: 0 };
    S.foes.push(f); return f;
  }
  function spawnFoe(S, k, min) { return addFoe(S, k, ...spot(S, min)); }

  function gain(S, n) {
    if (S.exit) return;
    S.meter = Math.min(100, S.meter + n * [.72, .62, .56][S.stage]);
    if (S.meter >= 100) {
      const o = S.def.beat ? [[W / 2, H / 2]] : [[180, 180], [W - 180, 180], [180, H - 180], [W - 180, H - 180]];
      o.sort((a, b) => hyp(b[0] - S.p.x, b[1] - S.p.y) - hyp(a[0] - S.p.x, a[1] - S.p.y));
      const [x, y] = o[Math.min(1, o.length - 1)];
      S.exit = { x, y, r: 80 };
      S.ev.push({ t: 'exit', x, y });
    }
  }
  const mult = S => 1 + .25 * Math.min(4, Math.max(0, S.chain - 1));

  // The cell a leap in direction (ax, ay) would home in on, or null.
  function target(S, ax, ay) {
    let best = null, bs = 1e9;
    const see = (c) => {
      const dx = c.x - S.p.x, dy = c.y - S.p.y, d = hyp(dx, dy) || 1, cos = (dx * ax + dy * ay) / d;
      if (d > 620 || cos < .82) return;
      const sc = d * (3 - 2 * cos); if (sc < bs) { bs = sc; best = c; }
    };
    for (const c of S.cells) if (!c.host) see(c);
    for (const f of S.foes) if (f.k === 'white' && f.daze > .3) see(f);
    return best;
  }

  function dazeFoe(S, f, t) { f.daze = Math.max(f.daze, t); f.st = 'seek'; f.cd = 1; S.ev.push({ t: 'daze', x: f.x, y: f.y }); }
  function killFoe(S, f) { f.dead = true; S.ev.push({ t: 'kill', x: f.x, y: f.y, k: f.k }); }

  function blast(S, x, y, R, pow, depth) {
    for (const f of S.foes) {
      if (f.dead) continue;
      const dx = f.x - x, dy = f.y - y, d = hyp(dx, dy) || 1;
      if (d > R + f.r) continue;
      if (f.k === 'anti') killFoe(S, f);
      else { dazeFoe(S, f, 1.6 + 2.2 * pow); f.vx += dx / d * 320 * pow; f.vy += dy / d * 320 * pow; }
    }
    if (depth < 3 && pow > .25) for (const c of S.cells) {
      if (c.host || c.inf || c.dead) continue;
      if (hyp(c.x - x, c.y - y) < R + c.r * .5) { c.inf = 1.3 + S.rnd() * .5; c.depth = depth + 1; S.ev.push({ t: 'infect', x: c.x, y: c.y }); }
    }
  }

  function burst(S, ax, ay, forced) {
    const p = S.p, c = p.host, r = clamp(c.ripe, 0, 1), ripe = !forced && r >= .75;
    const tg = forced ? null : target(S, ax, ay);
    const R = 90 + 170 * r, g = 10 * r * (ripe ? 1.5 : 1) * (forced ? .5 : 1) * mult(S);
    c.dead = true; c.host = false; p.host = null; S.bursts++;
    p.x = c.x; p.y = c.y; p.naked = 0; p.safe = .35; p.life = forced ? LIFE * .6 : LIFE;
    if (forced) { const a = S.rnd() * 6.283; ax = Math.cos(a); ay = Math.sin(a); }
    let sp = 880;
    if (tg) { const dx = tg.x + tg.vx * .3 - p.x, dy = tg.y + tg.vy * .3 - p.y, d = hyp(dx, dy) || 1; ax = dx / d; ay = dy / d; sp = Math.max(880, d * 2.1); }
    p.vx = ax * sp; p.vy = ay * sp;
    for (const f of S.foes) if (f.stuck) killFoe(S, f);
    blast(S, c.x, c.y, R, r, 0);
    gain(S, g); S.slow = .3;
    S.ev.push({ t: 'burst', x: c.x, y: c.y, R, r, ripe, forced, g, k: c.k });
  }

  function enter(S, c) {
    const p = S.p;
    if (c.st) { // a dazed white blood cell: swap the enemy for a body you can wear
      c.dead = true; const n = addCell(S, 'white', c.x, c.y); n.a = c.a; c = n; S.ev.push({ t: 'steal', x: c.x, y: c.y });
      for (const f of S.foes) f.stuck = false;
    }
    S.chain = p.naked < 1.7 ? S.chain + 1 : 1; S.best = Math.max(S.best, S.chain); S.taken++;
    if (c.inf) { c.inf = 0; c.ripe = .3; }
    c.host = true; c.hp = c.max; c.cd = .15; p.host = c; p.life = LIFE; c.held = 0;
    c.vx = p.vx * .35; c.vy = p.vy * .35;
    S.ev.push({ t: 'enter', x: c.x, y: c.y, k: c.k, chain: S.chain });
  }

  function hurt(S, hp, life, x, y) {
    const p = S.p; if (p.safe > 0) return false;
    if (p.host) p.host.hp -= hp; else p.life -= life * LIFE;
    S.ev.push({ t: 'hurt', x, y, n: hp }); return true;
  }

  function ability(S, c, ax, ay) {
    c.cd = KINDS[c.k].cd; c.dx = ax; c.dy = ay;
    S.ev.push({ t: 'use', k: c.k, x: c.x, y: c.y, ax, ay });
    if (c.k === 'red' || c.k === 'white') {
      c.dash = c.k === 'red' ? .28 : .24;
      if (c.k === 'red') for (const f of S.foes) if (f.stuck) killFoe(S, f);
    } else if (c.k === 'platelet') {
      S.shots.push({ x: c.x + ax * 30, y: c.y + ay * 30, vx: ax * 720, vy: ay * 720, t: .8 });
    } else if (c.k === 'muscle') {
      for (const f of S.foes) {
        const dx = f.x - c.x, dy = f.y - c.y, d = hyp(dx, dy) || 1; if (d > 250 + f.r) continue;
        if (f.k === 'anti') killFoe(S, f); else { f.vx += dx / d * 620; f.vy += dy / d * 620; dazeFoe(S, f, 1.1); }
      }
    } else if (c.k === 'nerve') {
      let x = c.x, y = c.y; const pts = [[x, y]], hit = new Set();
      for (let i = 0; i < 6; i++) {
        let b = null, bd = i ? 280 : 420;
        for (const f of S.foes) {
          if (f.dead || hit.has(f)) continue;
          const d = hyp(f.x - x, f.y - y); if (d < bd) { bd = d; b = f; }
        }
        if (!b) break;
        hit.add(b); x = b.x; y = b.y; pts.push([x, y]);
        if (b.k === 'anti') killFoe(S, b); else dazeFoe(S, b, 2.4);
      }
      if (pts.length === 1) pts.push([x + ax * 200, y + ay * 200]);
      S.ev.push({ t: 'zap', pts });
    }
  }

  function wall(o, r) {
    if (o.x < r) { o.x = r; o.vx = Math.abs(o.vx) * .5; } if (o.x > W - r) { o.x = W - r; o.vx = -Math.abs(o.vx) * .5; }
    if (o.y < r) { o.y = r; o.vy = Math.abs(o.vy) * .5; } if (o.y > H - r) { o.y = H - r; o.vy = -Math.abs(o.vy) * .5; }
  }

  // input: mx,my move (-1..1); ax,ay aim direction; fire held; burst pressed this step
  function step(S, real, inp) {
    if (S.over) return;
    let dt = real; if (S.slow > 0) { S.slow -= real; dt = real * .35; }
    S.t += dt;
    const p = S.p, D = S.def;
    let { mx, my, ax, ay } = inp; const ml = hyp(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    const al = hyp(ax, ay); if (al > .01) { ax /= al; ay /= al; } else { ax = p.aim.x; ay = p.aim.y; }
    p.aim = { x: ax, y: ay }; p.safe = Math.max(0, p.safe - dt);
    const flow = D.breath ? Math.sin(S.t * 1.05) * 55 : 0; S.flow = flow;
    if (D.beat && (S.beatT -= dt) <= 0) {
      S.beatT = 3; S.ev.push({ t: 'beat' });
      for (const o of [...S.cells, ...S.foes, ...(p.host ? [] : [p])]) {
        const dx = o.x - W / 2, dy = o.y - H / 2, d = hyp(dx, dy) || 1, k = (o.host ? 110 : 200) * clamp(1.3 - d / 1300, .2, 1); o.vx += dx / d * k; o.vy += dy / d * k;
      }
    }

    // --- player ---
    let c = p.host;
    if (c) {
      const K = KINDS[c.k]; let stuck = 0; for (const f of S.foes) if (f.stuck) stuck++;
      c.held += dt; c.cd -= dt; c.ripe += dt / K.ripe;
      if (c.dash > 0) { c.dash -= dt; const v = c.k === 'red' ? 900 : 780; c.vx = c.dx * v; c.vy = c.dy * v; if (c.dash <= 0) { c.vx *= .35; c.vy *= .35; } }
      else {
        const sp = K.speed * Math.max(.5, 1 - stuck * .05), e = 1 - Math.exp(-7 * dt);
        c.vx += (mx * sp - c.vx) * e; c.vy += (my * sp - c.vy) * e;
        if (inp.fire && c.cd <= 0) ability(S, c, ax, ay);
      }
      c.x += (c.vx + flow * .5) * dt; c.y += c.vy * dt; wall(c, c.r);
      if (stuck) c.hp -= stuck * 4.5 * dt;
      p.x = c.x; p.y = c.y; p.vx = c.vx; p.vy = c.vy;
      if (c.hp <= 0) {
        c.dead = true; c.host = false; p.host = null; p.naked = 0; p.safe = .5; p.life = LIFE * .7; S.chain = 0;
        for (const f of S.foes) f.stuck = false;
        const l = hyp(p.vx, p.vy) || 1; p.vx = p.vx / l * 420; p.vy = p.vy / l * 420;
        S.ev.push({ t: 'lost', x: c.x, y: c.y, k: c.k });
      } else if (c.ripe >= 1) burst(S, ax, ay, true);
      else if (inp.burst && c.held > .2) burst(S, ax, ay, false);
    } else {
      p.naked += dt; p.life -= dt;
      const v = hyp(p.vx, p.vy), e = 1 - Math.exp(-(v > 260 ? 1.9 : 7) * dt);
      p.vx += (mx * 215 - p.vx) * e; p.vy += (my * 215 - p.vy) * e;
      p.x += (p.vx + flow) * dt; p.y += p.vy * dt; wall(p, 14);
      let hit = null, hd = 1e9;
      const tryIn = o => {
        const dx = o.x - p.x, dy = o.y - p.y, d = hyp(dx, dy) || 1, gap = d - o.r;
        if (gap < 14 && d < hd) { hit = o; hd = d; }
        else if (gap < 80) { p.vx += dx / d * 900 * dt; p.vy += dy / d * 900 * dt; }
      };
      if (p.naked > .04) {
        for (const o of S.cells) if (!o.dead) tryIn(o);
        for (const f of S.foes) if (!f.dead && f.k === 'white' && f.daze > 0) tryIn(f);
      }
      if (hit) enter(S, hit);
      else if (p.life <= 0) { S.over = 'dead'; S.ev.push({ t: 'dead', x: p.x, y: p.y }); return; }
    }
    c = p.host;
    const hidden = !!c && c.k === 'white';

    // --- healthy cells ---
    for (const o of S.cells) {
      o.age += dt; if (o.host || o.dead) continue;
      o.a += (S.rnd() - .5) * 2.4 * dt; const e = 1 - Math.exp(-2 * dt);
      o.vx += (Math.cos(o.a) * 26 - o.vx) * e; o.vy += (Math.sin(o.a) * 26 - o.vy) * e;
      o.x += (o.vx + flow) * dt; o.y += o.vy * dt; wall(o, o.r);
      if (o.inf && (o.inf -= dt) <= 0) {
        o.dead = true; gain(S, 1.6);
        S.ev.push({ t: 'pop', x: o.x, y: o.y, R: 115, k: o.k }); blast(S, o.x, o.y, 115, .4, o.depth);
      }
    }
    for (let i = 0; i < S.cells.length; i++) for (let j = i + 1; j < S.cells.length; j++) {
      const a = S.cells[i], b = S.cells[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      const d = hyp(dx, dy) || 1; if (d >= m) continue;
      const q = (m - d) / d, wa = a.host ? .1 : b.host ? .9 : .5;
      a.x -= dx * q * wa; a.y -= dy * q * wa; b.x += dx * q * (1 - wa); b.y += dy * q * (1 - wa);
    }

    // --- immune system ---
    const rad = c ? c.r : 12, rage = S.exit ? 1.2 : 1;
    for (const f of S.foes) {
      if (f.dead) continue; f.age += dt;
      const dx = p.x - f.x, dy = p.y - f.y, d = hyp(dx, dy) || 1;
      if (f.stuck) { if (!c) f.stuck = false; else { f.x = c.x + Math.cos(f.sa) * (c.r + 4); f.y = c.y + Math.sin(f.sa) * (c.r + 4); continue; } }
      if (f.daze > 0) { f.daze -= dt; f.vx *= Math.exp(-3 * dt); f.vy *= Math.exp(-3 * dt); }
      else {
        const sees = !hidden && d < (S.exit ? 2000 : f.k === 'anti' ? 700 : 600);
        let tx, ty, sp, ac = 2.5;
        if (f.k === 'killer' && f.st !== 'seek') {
          f.tm -= dt; tx = ty = 0; sp = 0; ac = 6;
          if (f.st === 'aim') {
            if (hidden) f.st = 'seek';
            if (f.tm > .28) { f.dx = dx / d; f.dy = dy / d; }
            if (f.tm <= 0) { f.st = 'lunge'; f.tm = .5; f.hit = false; S.ev.push({ t: 'lunge', x: f.x, y: f.y }); }
          } else if (f.st === 'lunge') { f.vx = f.dx * 900; f.vy = f.dy * 900; if (f.tm <= 0) { f.st = 'rest'; f.tm = 1.3; } }
          else if (f.tm <= 0) f.st = 'seek';
        } else if (sees) {
          sp = (f.k === 'anti' ? 225 : f.k === 'white' ? 165 : 185) * rage; tx = dx / d; ty = dy / d; f.a = Math.atan2(ty, tx);
          if (f.k === 'killer') {
            f.cd -= dt; if (d < 260) { tx = -tx; ty = -ty; } else if (d < 400) sp = 20;
            if (d < 460 && f.cd <= 0) { f.st = 'aim'; f.tm = .95; f.cd = 1.4; S.ev.push({ t: 'aim', x: f.x, y: f.y }); }
          }
        } else { f.a += (S.rnd() - .5) * 3 * dt; tx = Math.cos(f.a); ty = Math.sin(f.a); sp = f.k === 'anti' ? 70 : 50; }
        const e = 1 - Math.exp(-ac * dt); f.vx += (tx * sp - f.vx) * e; f.vy += (ty * sp - f.vy) * e;
      }
      f.x += (f.vx + flow * .6) * dt; f.y += f.vy * dt; wall(f, f.r);

      // contact with the player
      if (d > rad + f.r + 4) continue;
      if (c && c.dash > 0) {
        if (f.k === 'anti') { killFoe(S, f); if (c.k === 'white') { gain(S, .4); c.hp = Math.min(c.max, c.hp + 3); } }
        else if (c.k === 'white') { killFoe(S, f); gain(S, 3); c.hp = Math.min(c.max, c.hp + 25); S.ev.push({ t: 'eat', x: f.x, y: f.y }); }
        else if (f.daze < 1) { dazeFoe(S, f, 2.6); f.vx = c.dx * 420; f.vy = c.dy * 420; c.dash = 0; c.vx = -c.dx * 220; c.vy = -c.dy * 220; S.slow = .08; S.ev.push({ t: 'ram', x: f.x, y: f.y }); }
        continue;
      }
      if (f.daze > 0 || hidden) { if (hidden || c) { const q = (rad + f.r - d) / d; if (q > 0) { f.x -= dx * q; f.y -= dy * q; } } continue; }
      if (f.k === 'anti') {
        if (c) { f.stuck = true; f.sa = Math.atan2(-dy, -dx) + (S.rnd() - .5) * .8; S.ev.push({ t: 'stick', x: f.x, y: f.y }); }
        else if (hurt(S, 0, .2, f.x, f.y)) killFoe(S, f);
      } else if (f.k === 'white') {
        if (S.t > f.cd + 0 || !f.bit) {
          if (hurt(S, 24, .4, p.x, p.y)) { f.bit = true; f.cd = S.t + .9; const k = 380; if (c) { c.vx = dx / d * k; c.vy = dy / d * k; } else { p.vx = dx / d * 520; p.vy = dy / d * 520; } f.vx = -dx / d * 120; f.vy = -dy / d * 120; S.ev.push({ t: 'bite', x: f.x, y: f.y }); }
        }
      } else if (f.st === 'lunge' && !f.hit) { if (hurt(S, 30, .4, p.x, p.y)) f.hit = true; }
    }
    for (let i = 0; i < S.foes.length; i++) for (let j = i + 1; j < S.foes.length; j++) {
      const a = S.foes[i], b = S.foes[j]; if (a.stuck || b.stuck) continue;
      const m = a.r + b.r + 4, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      const d = hyp(dx, dy) || 1; if (d < m) { const q = (m - d) / d * .5; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; }
    }

    // --- clots thrown by the platelet ---
    for (const s of S.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
      let land = s.t <= 0 || s.x < 0 || s.y < 0 || s.x > W || s.y > H;
      if (!land) for (const f of S.foes) if (!f.dead && !f.stuck && hyp(f.x - s.x, f.y - s.y) < f.r + 16) { land = true; break; }
      if (!land) continue;
      s.dead = true; S.ev.push({ t: 'clot', x: s.x, y: s.y });
      for (const f of S.foes) if (!f.dead && !f.stuck && hyp(f.x - s.x, f.y - s.y) < f.r + 75) f.k === 'anti' ? killFoe(S, f) : dazeFoe(S, f, 2.6);
    }

    S.cells = S.cells.filter(o => !o.dead); S.foes = S.foes.filter(o => !o.dead); S.shots = S.shots.filter(o => !o.dead);

    // --- reinforcements ---
    for (const k in D.cells) { let n = 0; for (const o of S.cells) if (o.k === k && !o.host) n++; if (n < D.cells[k] && S.rnd() < dt * 1.2) spawnCell(S, k, 420); }
    if (!p.host && p.naked > .5 && !S.cells.some(o => hyp(o.x - p.x, o.y - p.y) < 430)) { // never strand the player
      const a = Math.atan2(H / 2 - p.y, W / 2 - p.x); addCell(S, 'red', clamp(p.x + Math.cos(a) * 340, 60, W - 60), clamp(p.y + Math.sin(a) * 340, 60, H - 60));
    }
    const num = k => { let n = 0; for (const f of S.foes) if (f.k === k) n++; return n; };
    if ((S.squadT -= dt) <= 0) {
      S.squadT = D.every * (1 - .4 * S.meter / 100);
      const n = Math.min(D.squad + (S.meter > 50 ? 2 : 0), D.cap - num('anti'));
      const [x, y] = spot(S, 620);
      for (let i = 0; i < n; i++) addFoe(S, 'anti', x + S.rnd() * 90 - 45, y + S.rnd() * 90 - 45);
      if (n > 0) S.ev.push({ t: 'squad' });
    }
    if (num('white') < D.whites) { if ((S.whiteT += dt) > 5) { S.whiteT = 0; spawnFoe(S, 'white', 750); } }
    if (num('killer') < D.killers) { if ((S.killT += dt) > 7) { S.killT = 0; spawnFoe(S, 'killer', 750); } }

    if (S.exit && hyp(S.exit.x - p.x, S.exit.y - p.y) < S.exit.r + 10) { S.over = 'clear'; S.ev.push({ t: 'clear', x: S.exit.x, y: S.exit.y }); }
  }

  // A simple player: drives the title screen and the automated playtests.
  function bot(S, skill = 1) {
    const p = S.p, c = p.host, o = { mx: 0, my: 0, ax: 1, ay: 0, fire: false, burst: false };
    const near = (l, f = () => true) => { let b = null, bd = 1e9; for (const q of l) if (f(q)) { const d = hyp(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } return b && { q: b, d: bd }; };
    const to = (q, s = 1) => { const dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy) || 1; o.mx += dx / d * s; o.my += dy / d * s; };
    if (!c) { const n = near(S.cells); if (S.exit && hyp(S.exit.x - p.x, S.exit.y - p.y) < 300) to(S.exit); else if (n) to(n.q); return o; }
    const foe = near(S.foes, f => !f.stuck && f.daze <= 0), prey = near(S.cells, q => !q.host), stuck = S.foes.some(f => f.stuck);
    if (S.exit) to(S.exit, 1.4); else if (prey) to(prey.q, prey.d > 170 ? .7 : 0);
    if (foe && c.k !== 'white' && foe.d < 330) to(foe.q, -1.2);
    if (foe && c.k === 'white') to(foe.q, 1);
    if (foe) { o.ax = foe.q.x - p.x; o.ay = foe.q.y - p.y; o.fire = foe.d < (c.k === 'platelet' ? 420 : c.k === 'white' ? 230 : 210) && skill > .3; }
    if (stuck && c.k !== 'platelet') o.fire = true;
    if (c.ripe > .6 + .3 * skill * .9 || c.hp < 26) {
      const daz = near(S.foes, f => f.k === 'white' && f.daze > .8), g = daz && daz.d < 380 ? daz : prey;
      if (g && (g.d < 480 || c.hp < 20 || c.ripe > .94)) { o.ax = g.q.x - p.x; o.ay = g.q.y - p.y; o.burst = true; }
    }
    return o;
  }
  return { create, step, target, bot, mult, addCell, addFoe, KINDS, STAGES };
})();
if (typeof module !== 'undefined') module.exports = Sim;
