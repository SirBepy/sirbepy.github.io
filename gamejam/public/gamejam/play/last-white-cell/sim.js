// Last White Cell: the rules. No drawing in here, so bots can play it in Node too.
(function (root) {
  const KINDS = {
    coc: { r: 13, spd: 69, frenzy: 3, pts: 10, bite: 0.24, trait: 'bulk' },
    zoo: { r: 12, spd: 151, frenzy: 3.5, pts: 15, bite: 0.3, trait: 'tail' },
    spk: { r: 17, spd: 81, frenzy: 5, pts: 30, bite: 0.39, trait: 'thorn' },
    spt: { r: 19, spd: 62, frenzy: 5, pts: 35, bite: 0, trait: 'spit' },
    spl: { r: 27, spd: 54, frenzy: 0, pts: 10, bite: 0.45, trait: null },
    bud: { r: 11, spd: 103, frenzy: 3, pts: 15, bite: 0.21, trait: 'clone' },
    sup: { r: 80, spd: 46, frenzy: 0, pts: 500, bite: 0, trait: null },
  };
  // Germs you must eat for each level of the trait they carry.
  const TRAITS = {
    bulk: { name: 'Bulk', need: [10, 32, 75], does: ['Bigger mouth', 'Even bigger mouth', 'Enormous mouth'] },
    tail: { name: 'Tail', need: [5, 16, 34], does: ['Faster, quicker lunges', 'Faster still', 'Top speed'] },
    thorn: { name: 'Thorns', need: [4, 13, 26], does: ['Two thorns circle you', 'Three thorns', 'Four thorns'] },
    clone: { name: 'Clones', need: [6, 18, 36], does: ['A mini cell hunts for you', 'Two mini cells', 'Three mini cells'] },
    spit: { name: 'Spit', need: [2, 6, 11], does: ['You spit at germs', 'You spit faster', 'Rapid spit'] },
  };
  const WAVES = [
    { coc: 36 },
    { coc: 48, zoo: 15 },
    { coc: 51, zoo: 15, spk: 17 },
    { coc: 65, zoo: 20, spk: 15, spl: 12 },
    { coc: 72, zoo: 30, spk: 21, spl: 11, spt: 13 },
    { coc: 60, zoo: 28, spk: 20, spl: 10, spt: 10, sup: 1 },
  ];
  const WOUNDS = [{ x: 0.5, y: 0 }, { x: 1, y: 0.62 }, { x: 0, y: 0.38 }];
  const AREA = 1050000, WAVE_LEN = 28, START_REDS = 22, MAX_REDS = 30, MAX_GERMS = 95;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const worldFor = (aspect) => ({ W: Math.sqrt(AREA * aspect), H: Math.sqrt(AREA / aspect) });
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function create(aspect, seed) {
    const { W, H } = worldFor(aspect);
    const s = {
      W, H, rnd: rng(seed || 1), t: 0, id: 1, wave: -1, waveT: 0, queue: [], openWounds: 1,
      reds: [], germs: [], globs: [], shots: [], clones: [], thorns: [], ev: [],
      score: 0, eaten: 0, killed: 0, friendly: 0, over: false, won: false, bossDead: false, endless: false,
      eats: { bulk: 0, tail: 0, thorn: 0, clone: 0, spit: 0 },
      lv: { bulk: 0, tail: 0, thorn: 0, clone: 0, spit: 0 },
      p: { x: W / 2, y: H * 0.5, vx: 0, vy: 0, fx: 0, fy: -1, r: 34, frenzy: 0, calm: 0, bers: 0, bite: 0,
        lunge: 0, lcd: 0, hit: false, bcd: 0, inv: 0, scd: 0 },
    };
    for (let i = 0; i < START_REDS; i++) addRed(s);
    nextWave(s);
    // Something to eat in the very first second.
    for (let i = 0; i < 12; i++) spawn(s, 'coc', W / 2 + (s.rnd() - 0.5) * 260, H * (0.14 + s.rnd() * 0.16));
    return s;
  }
  function addRed(s) {
    s.reds.push({ id: s.id++, x: s.W * (0.1 + 0.8 * s.rnd()), y: s.H * (0.32 + 0.6 * s.rnd()), vx: (s.rnd() - 0.5) * 30, vy: (s.rnd() - 0.5) * 30,
      r: 22, hp: 1, a: s.rnd() * 6.28, sick: 0, age: 0 });
  }
  function spawn(s, k, x, y) {
    const K = KINDS[k];
    const g = { id: s.id++, k, x, y, vx: 0, vy: 0, r: K.r, a: s.rnd() * 6.28, ph: s.rnd() * 6.28, on: null, tgt: null, think: s.rnd() * 0.4, cd: 1 + s.rnd() * 1.5, age: 0, dead: false };
    if (k === 'sup') { g.hp = g.max = 24 + Math.max(0, s.wave - 5) * 2; g.cd = 5; g.mode = 'walk'; g.mt = 4; g.flash = 0; }
    s.germs.push(g);
    return g;
  }
  function nextWave(s) {
    s.wave++; s.waveT = 0;
    const n = s.wave, base = WAVES[Math.min(n, 5)], mul = n > 5 ? 1 + 0.22 * (n - 5) : 1;
    s.openWounds = n < 2 ? 1 : n < 4 ? 2 : 3;
    const q = [];
    for (const k in base) {
      if (k === 'sup') { if (n === 5 || n % 3 === 2) q.push({ t: 1.5, k, n: 1, w: 0 }); continue; }
      let left = Math.round(base[k] * mul);
      const size = { coc: 7, zoo: 4, spk: 3, spl: 2, spt: 1 }[k], groups = Math.ceil(left / size);
      for (let i = 0; i < groups; i++) {
        const c = Math.min(size, left); left -= c;
        q.push({ t: 0.6 + (i + s.rnd() * 0.7) * (21 / groups) + (k === 'coc' ? 0 : 1.5), k, n: c, w: Math.floor(s.rnd() * s.openWounds) });
      }
    }
    s.queue = q.sort((a, b) => a.t - b.t);
    if (n > 0) {
      const add = Math.min(4, MAX_REDS - s.reds.length);
      for (let i = 0; i < add; i++) addRed(s);
      s.ev.push({ e: 'wave', n: n + 1, add });
    }
  }
  function woundPos(s, i) { return { x: WOUNDS[i].x * s.W, y: WOUNDS[i].y * s.H }; }
  function resize(s, aspect) {
    const { W, H } = worldFor(aspect), kx = W / s.W, ky = H / s.H;
    for (const l of [s.reds, s.germs, s.globs, s.shots, s.clones, [s.p]]) for (const o of l) { o.x *= kx; o.y *= ky; }
    s.W = W; s.H = H;
  }
  function nearest(list, x, y, max, ok) {
    let b = null, bd = max * max;
    for (const o of list) {
      if (o.dead || (ok && !ok(o))) continue;
      const d = (o.x - x) ** 2 + (o.y - y) ** 2;
      if (d < bd) { bd = d; b = o; }
    }
    return b;
  }
  const mult = (s) => (s.p.bers > 0 ? 1 : 1 + Math.min(3, Math.floor(s.p.frenzy / 25)));
  function addFrenzy(s, v) {
    const p = s.p;
    if (p.bers > 0) return;
    p.frenzy += v;
    if (p.frenzy >= 100) { p.frenzy = 100; p.bers = 4; p.bite = 0.35; s.ev.push({ e: 'berserk', x: p.x, y: p.y }); }
  }
  function kill(s, g, how) {
    if (g.dead) return;
    g.dead = true; s.killed++;
    const pts = KINDS[g.k].pts;
    s.score += pts;
    s.ev.push({ e: 'kill', x: g.x, y: g.y, k: g.k, r: g.r, how, pts });
  }
  function eat(s, g) {
    const K = KINDS[g.k];
    if (g.k === 'spl') {
      g.dead = true;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * 6.28 + g.a, b = spawn(s, 'bud', g.x + Math.cos(a) * 20, g.y + Math.sin(a) * 20);
        b.vx = Math.cos(a) * 330; b.vy = Math.sin(a) * 330; b.safe = 0.3;
      }
      s.ev.push({ e: 'split', x: g.x, y: g.y });
      return;
    }
    g.dead = true; s.eaten++;
    const m = mult(s), pts = K.pts * m;
    s.score += pts;
    s.p.calm = 0;
    s.ev.push({ e: 'eat', x: g.x, y: g.y, k: g.k, r: g.r, pts, m });
    if (K.trait) {
      s.eats[K.trait]++;
      const L = s.lv[K.trait];
      if (L < 3 && s.eats[K.trait] >= TRAITS[K.trait].need[L]) {
        s.lv[K.trait]++;
        s.ev.push({ e: 'trait', t: K.trait, L: L + 1 });
      }
    }
    addFrenzy(s, K.frenzy);
  }
  function hurt(s, fx, fy, v) {
    const p = s.p;
    if (p.inv > 0 || p.lunge > 0 || p.bers > 0) return false;
    const d = Math.hypot(p.x - fx, p.y - fy) || 1;
    p.vx = ((p.x - fx) / d) * 520; p.vy = ((p.y - fy) / d) * 520;
    p.inv = 0.9; p.calm = 0;
    s.ev.push({ e: 'hurt', x: p.x, y: p.y });
    addFrenzy(s, v);
    return true;
  }
  function hitBoss(s, g, d) {
    g.hp -= d; g.flash = 0.15;
    g.r = 50 + 30 * Math.max(0, g.hp / g.max);
    s.ev.push({ e: 'boss', x: g.x, y: g.y, big: d >= 1 });
    if (g.hp <= 0 && !g.dead) {
      kill(s, g, 'boss');
      for (const o of s.germs) if (!o.dead) kill(s, o, 'burst');
      s.globs.length = 0;
      s.ev.push({ e: 'bossdead', x: g.x, y: g.y });
      s.bossDead = true;
      if (!s.endless && s.wave === 5) { s.won = true; s.score += s.reds.length * 100; s.ev.push({ e: 'win' }); }
    }
  }
  function killRed(s, c, by) {
    if (c.dead) return;
    c.dead = true;
    s.ev.push({ e: 'red', x: c.x, y: c.y, by });
  }

  // input: mx,my (-1..1 move), lunge + lx,ly (direction), burst
  function step(s, dt, inp) {
    if (s.over || s.won) return;
    const p = s.p, L = s.lv;
    s.t += dt; s.waveT += dt;

    // Waves
    while (s.queue.length && s.queue[0].t <= s.waveT) {
      const q = s.queue.shift(), w = woundPos(s, q.w), along = WOUNDS[q.w].y === 0;
      for (let i = 0; i < q.n && s.germs.length < MAX_GERMS; i++) {
        const o = (s.rnd() - 0.5) * 130, out = (q.k === 'sup' ? 60 : 12) + s.rnd() * 60;
        const nx = along ? 0 : WOUNDS[q.w].x ? 1 : -1, ny = along ? -1 : 0;
        const g = spawn(s, q.k, w.x + (along ? o : nx * out), w.y + (along ? ny * out : o));
        g.vx = -nx * 200; g.vy = -ny * 200;
      }
      if (q.k === 'sup') s.ev.push({ e: 'bosscome' });
      else s.ev.push({ e: 'pour', w: q.w, k: q.k });
    }
    const boss = s.germs.find((g) => g.k === 'sup' && !g.dead);
    if (!s.queue.length && !boss && (s.waveT > WAVE_LEN || (s.waveT > 4 && s.germs.length === 0))) nextWave(s);
    else if (!s.queue.length && boss && s.waveT > 24) {
      // Keep the pressure up until the superbug falls.
      s.waveT = 14;
      s.queue = [{ t: 15, k: 'coc', n: 7, w: 0 }, { t: 18, k: 'spk', n: 2, w: 1 }, { t: 21, k: 'zoo', n: 4, w: 2 }];
    }

    // Player
    p.r += (34 + L.bulk * 7 - p.r) * Math.min(1, dt * 6);
    p.lcd -= dt; p.bcd -= dt; p.inv -= dt; p.calm += dt;
    let mx = inp.mx || 0, my = inp.my || 0;
    const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    let max = 285 * (1 + 0.1 * L.tail) * (1 + 0.2 * (p.frenzy / 100));
    if (p.bers > 0) {
      p.bers -= dt; p.bite -= dt;
      const c = nearest(s.reds, p.x, p.y, 1e5);
      if (c) {
        const d = Math.hypot(c.x - p.x, c.y - p.y) || 1;
        mx = mx * 0.55 + ((c.x - p.x) / d) * 0.75; my = my * 0.55 + ((c.y - p.y) / d) * 0.75;
        if (d < p.r + 14 && p.bite <= 0) { p.bite = 0.45; s.friendly++; killRed(s, c, 'you'); }
      }
      if (p.bers <= 0) { p.bers = 0; p.frenzy = 25; p.inv = 1; p.calm = 0; s.ev.push({ e: 'calm' }); }
    } else if (p.calm > 1) p.frenzy = Math.max(0, p.frenzy - 8 * dt);
    if (inp.lunge && p.lcd <= 0 && p.bers <= 0) {
      let lx = inp.lx, ly = inp.ly; const d = Math.hypot(lx || 0, ly || 0);
      if (!d) { lx = p.fx; ly = p.fy; } else { lx /= d; ly /= d; }
      p.lunge = 0.23; p.lcd = 0.85 - 0.12 * L.tail; p.hit = false;
      p.vx = lx * 1000; p.vy = ly * 1000; p.fx = lx; p.fy = ly;
      s.ev.push({ e: 'lunge', x: p.x, y: p.y });
    }
    if (p.lunge > 0) { p.lunge -= dt; if (p.lunge <= 0) { p.vx *= 0.3; p.vy *= 0.3; } }
    else {
      const k = 1 - Math.exp(-dt * (p.inv > 0.7 ? 3 : 11));
      p.vx += (mx * max - p.vx) * k; p.vy += (my * max - p.vy) * k;
    }
    if (Math.hypot(p.vx, p.vy) > 40) { const v = Math.hypot(p.vx, p.vy); p.fx = p.vx / v; p.fy = p.vy / v; }
    p.x = clamp(p.x + p.vx * dt, p.r * 0.7, s.W - p.r * 0.7);
    p.y = clamp(p.y + p.vy * dt, p.r * 0.7, s.H - p.r * 0.7);

    // Burst: turn frenzy into a shockwave
    if (inp.burst && p.bcd <= 0 && p.bers <= 0 && p.frenzy >= 25) {
      const pw = p.frenzy / 100, R = 120 + 230 * pw;
      p.bcd = 1.2; p.frenzy = 0;
      s.ev.push({ e: 'burst', x: p.x, y: p.y, R });
      for (const g of s.germs.slice()) {
        if (g.dead || Math.hypot(g.x - p.x, g.y - p.y) > R + g.r) continue;
        if (g.k === 'sup') hitBoss(s, g, 1 + 2 * pw); else kill(s, g, 'burst');
      }
      s.globs = s.globs.filter((b) => Math.hypot(b.x - p.x, b.y - p.y) > R);
    }

    // Red cells
    for (const c of s.reds) {
      c.age += dt; c.sick = Math.max(0, c.sick - dt);
      if (c.sick <= 0) c.hp = Math.min(1, c.hp + 0.06 * dt);
      const sp = Math.hypot(c.vx, c.vy) || 1, want = 16;
      c.vx += (c.vx / sp) * (want - sp) * dt; c.vy += (c.vy / sp) * (want - sp) * dt;
      const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (p.bers > 0) { if (d < 200) { c.vx += (dx / d) * 160 * dt; c.vy += (dy / d) * 160 * dt; } }
      else if (d < p.r + c.r) { c.x += (dx / d) * (p.r + c.r - d) * 0.25; c.y += (dy / d) * (p.r + c.r - d) * 0.25; }
      c.x += c.vx * dt; c.y += c.vy * dt; c.a += dt * 0.15;
      if (c.x < 34) { c.x = 34; c.vx = Math.abs(c.vx); } if (c.x > s.W - 34) { c.x = s.W - 34; c.vx = -Math.abs(c.vx); }
      if (c.y < 34) { c.y = 34; c.vy = Math.abs(c.vy); } if (c.y > s.H - 34) { c.y = s.H - 34; c.vy = -Math.abs(c.vy); }
      for (const o of s.reds) if (o.id > c.id) {
        const ex = o.x - c.x, ey = o.y - c.y, e = Math.hypot(ex, ey) || 1;
        if (e < 50) { const k = ((50 - e) / e) * 0.1; c.x -= ex * k; c.y -= ey * k; o.x += ex * k; o.y += ey * k; }
      }
    }

    // Germs
    const reach = p.r + 7 + (p.lunge > 0 ? 12 : 0);
    for (const g of s.germs.slice()) {
      if (g.dead) continue;
      const K = KINDS[g.k];
      g.age += dt; g.a += dt * 0.8; g.think -= dt; if (g.safe) g.safe = Math.max(0, g.safe - dt);
      const pdx = p.x - g.x, pdy = p.y - g.y, pd = Math.hypot(pdx, pdy) || 1;
      if (g.k === 'sup') { bossStep(s, g, dt, pdx, pdy, pd); continue; }
      if (g.on && g.on.dead) g.on = null;
      if (g.think <= 0) { g.think = 0.5; if (!g.on) g.tgt = nearest(s.reds, g.x, g.y, 1e5); }
      if (g.tgt && g.tgt.dead) g.tgt = null;
      let tx = 0, ty = 0;
      if (g.k === 'spt') {
        const aim = pd < 420 ? p : g.tgt;
        if (aim) {
          const ax = aim.x - g.x, ay = aim.y - g.y, ad = Math.hypot(ax, ay) || 1, dir = ad > 270 ? 1 : ad < 200 ? -0.8 : 0;
          tx = (ax / ad) * dir; ty = (ay / ad) * dir;
          g.cd -= dt;
          if (g.cd <= 0 && ad < 430 && g.x > 0 && g.x < s.W && g.y > 0 && g.y < s.H) {
            g.cd = 2.5;
            s.globs.push({ x: g.x, y: g.y, vx: (ax / ad) * 195, vy: (ay / ad) * 195, r: 9, life: 3.2 });
            s.ev.push({ e: 'glob', x: g.x, y: g.y });
          }
        }
      } else if (g.on) {
        const c = g.on;
        g.x += (c.x + Math.cos(g.oa) * (c.r + g.r * 0.5) - g.x) * Math.min(1, dt * 14);
        g.y += (c.y + Math.sin(g.oa) * (c.r + g.r * 0.5) - g.y) * Math.min(1, dt * 14);
        c.hp -= K.bite * dt; c.sick = 0.6;
        if (c.hp <= 0) {
          killRed(s, c, g.k);
          if (g.k === 'spk' && s.germs.length < MAX_GERMS) for (let i = 0; i < 2; i++) spawn(s, 'spk', c.x + (s.rnd() - 0.5) * 30, c.y + (s.rnd() - 0.5) * 30);
        }
      } else if (g.tgt) {
        const c = g.tgt, d = Math.hypot(c.x - g.x, c.y - g.y) || 1;
        tx = (c.x - g.x) / d; ty = (c.y - g.y) / d;
        const w = Math.sin(s.t * (g.k === 'zoo' ? 5 : 2.2) + g.ph) * (g.k === 'zoo' ? 0.9 : 0.5);
        const ox = tx; tx += -ty * w; ty += ox * w;
        if (d < c.r + g.r * 0.7) { g.on = c; g.oa = Math.atan2(g.y - c.y, g.x - c.x); }
      }
      if (!g.on) {
        const k = 1 - Math.exp(-dt * 4);
        g.vx += (tx * K.spd - g.vx) * k; g.vy += (ty * K.spd - g.vy) * k;
        for (const o of s.germs) if (o.id > g.id && !o.on && !o.dead && o.k !== 'sup') {
          const ex = o.x - g.x, ey = o.y - g.y, m = g.r + o.r;
          if (Math.abs(ex) < m && Math.abs(ey) < m) {
            const e = Math.hypot(ex, ey) || 1;
            if (e < m) { const q = ((m - e) / e) * 0.2; g.x -= ex * q; g.y -= ey * q; o.x += ex * q; o.y += ey * q; }
          }
        }
        // A bigger mouth also sucks nearby germs in.
        if (L.bulk && g.k !== 'spk' && pd < reach + 20 + L.bulk * 18) { g.vx += (pdx / pd) * 420 * dt * L.bulk; g.vy += (pdy / pd) * 420 * dt * L.bulk; }
        g.x += g.vx * dt; g.y += g.vy * dt;
      }
      if (pd < reach + g.r * 0.35 && !g.safe) {
        if (g.k === 'spk' && p.lunge <= 0 && p.bers <= 0) { if (hurt(s, g.x, g.y, 14)) { g.vx = -p.vx * 0.5; g.vy = -p.vy * 0.5; } }
        else eat(s, g);
      }
    }

    // Toxin globs
    for (const b of s.globs) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.r + b.r * 0.5) { b.life = 0; hurt(s, b.x - b.vx, b.y - b.vy, 12); s.ev.push({ e: 'splat', x: b.x, y: b.y }); }
      else for (const c of s.reds) if (!c.dead && Math.hypot(b.x - c.x, b.y - c.y) < c.r + b.r * 0.5) {
        b.life = 0; c.hp -= 0.4; c.sick = 0.6; s.ev.push({ e: 'splat', x: b.x, y: b.y }); if (c.hp <= 0) killRed(s, c, 'spt'); break;
      }
    }

    // Stolen traits at work. Their kills add no frenzy.
    const nT = L.thorn ? L.thorn + 1 : 0;
    while (s.thorns.length < nT) s.thorns.push({ cd: 0 });
    s.thorns.forEach((t, i) => {
      t.cd -= dt; const a = s.t * 2.7 + (i / nT) * 6.283, R = p.r + 40;
      t.x = p.x + Math.cos(a) * R; t.y = p.y + Math.sin(a) * R; t.a = a;
      if (t.cd > 0) return;
      const g = s.germs.find((o) => !o.dead && !o.safe && Math.hypot(o.x - t.x, o.y - t.y) < o.r + 12);
      if (g) { t.cd = 1.1; if (g.k === 'sup') hitBoss(s, g, 0.3); else if (g.k === 'spl') eat(s, g); else kill(s, g, 'thorn'); }
    });
    if (L.spit && p.bers <= 0) {
      p.scd -= dt;
      if (p.scd <= 0) {
        const g = nearest(s.germs, p.x, p.y, 340, (o) => !o.safe);
        if (g) {
          p.scd = [0, 1.3, 0.85, 0.5][L.spit];
          const d = Math.hypot(g.x - p.x, g.y - p.y) || 1;
          s.shots.push({ x: p.x, y: p.y, vx: ((g.x - p.x) / d) * 560, vy: ((g.y - p.y) / d) * 560, life: 0.8 });
          s.ev.push({ e: 'spit', x: p.x, y: p.y });
        }
      }
    }
    for (const b of s.shots) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      const g = s.germs.find((o) => !o.dead && !o.safe && Math.hypot(o.x - b.x, o.y - b.y) < o.r + 8);
      if (g) { b.life = 0; if (g.k === 'sup') hitBoss(s, g, 0.25); else if (g.k === 'spl') eat(s, g); else kill(s, g, 'spit'); }
    }
    while (s.clones.length < L.clone) s.clones.push({ x: p.x, y: p.y, vx: 0, vy: 0, r: 13, cd: 0.5, ph: s.clones.length * 2 });
    for (const c of s.clones) {
      c.cd -= dt;
      const g = c.cd <= 0 ? nearest(s.germs, c.x, c.y, 380, (o) => o.k !== 'sup' && !o.safe) : null;
      const hx = p.x + Math.cos(s.t + c.ph) * (p.r + 34), hy = p.y + Math.sin(s.t + c.ph) * (p.r + 34);
      const tx = g ? g.x : hx, ty = g ? g.y : hy, d = Math.hypot(tx - c.x, ty - c.y) || 1, v = g ? 235 : Math.min(300, d * 4);
      c.vx += ((tx - c.x) / d * v - c.vx) * Math.min(1, dt * 7); c.vy += ((ty - c.y) / d * v - c.vy) * Math.min(1, dt * 7);
      c.x += c.vx * dt; c.y += c.vy * dt;
      if (g && d < g.r + c.r) { c.cd = 0.9; if (g.k === 'spl') eat(s, g); else kill(s, g, 'clone'); }
    }

    s.germs = s.germs.filter((g) => !g.dead);
    s.reds = s.reds.filter((c) => !c.dead);
    s.globs = s.globs.filter((b) => b.life > 0);
    s.shots = s.shots.filter((b) => b.life > 0);
    if (!s.reds.length && !s.won) { s.over = true; s.ev.push({ e: 'lose' }); }
  }
  function bossStep(s, g, dt, pdx, pdy, pd) {
    const p = s.p;
    g.flash -= dt; g.mt -= dt; g.cd -= dt;
    if (g.mode === 'walk') {
      const k = 1 - Math.exp(-dt * 2);
      g.vx += ((pdx / pd) * KINDS.sup.spd - g.vx) * k; g.vy += ((pdy / pd) * KINDS.sup.spd - g.vy) * k;
      if (g.mt <= 0) { g.mode = 'aim'; g.mt = 0.8; g.dx = pdx / pd; g.dy = pdy / pd; s.ev.push({ e: 'aim' }); }
    } else if (g.mode === 'aim') { g.vx *= 0.9; g.vy *= 0.9; if (g.mt <= 0) { g.mode = 'charge'; g.mt = 0.75; g.vx = g.dx * 500; g.vy = g.dy * 500; } }
    else if (g.mt <= 0) { g.mode = 'walk'; g.mt = 4.2; }
    g.x += g.vx * dt; g.y += g.vy * dt;
    if (g.age > 2) { g.x = clamp(g.x, g.r, s.W - g.r); g.y = clamp(g.y, g.r, s.H - g.r); }
    if (g.mode === 'charge') for (const c of s.reds) if (Math.hypot(c.x - g.x, c.y - g.y) < g.r) killRed(s, c, 'sup');
    if (g.cd <= 0) {
      g.cd = 4;
      for (let i = 0; i < 4 && s.germs.length < MAX_GERMS; i++) {
        const a = s.rnd() * 6.28, b = spawn(s, 'coc', g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r);
        b.vx = Math.cos(a) * 260; b.vy = Math.sin(a) * 260; b.safe = 0.25;
      }
    }
    if (pd < g.r + p.r) {
      if ((p.lunge > 0 || p.bers > 0) && !(p.lunge > 0 && p.hit)) {
        if (p.bers > 0 && p.bite > 0) return;
        p.hit = true; p.bite = 0.45;
        hitBoss(s, g, 1);
        p.lunge = 0; p.inv = 0.5; p.vx = (-0 + pdx / pd) * 620; p.vy = (pdy / pd) * 620;
      } else hurt(s, g.x, g.y, 18);
    }
  }

  // A bot. Plays the title screen and the balance tests. skill 0 = grazes, 1 = plays properly.
  function bot(s, skill) {
    const p = s.p, o = { mx: 0, my: 0 };
    let best = null, bv = -1e9;
    for (const g of s.germs) {
      if (g.y < -5 || g.x < -5 || g.x > s.W + 5) continue;
      const d = Math.hypot(g.x - p.x, g.y - p.y);
      let v = -d + (g.on ? 160 * (skill ? 1.4 - g.on.hp : 0) : 0);
      if (g.k === 'spk' && skill && p.lcd > 0.3) v -= 300;
      if (g.k === 'sup') v -= skill ? (p.lcd > 0.2 ? 400 : 0) : 200;
      if (v > bv) { bv = v; best = g; }
    }
    if (best) {
      const dx = best.x - p.x, dy = best.y - p.y, d = Math.hypot(dx, dy) || 1;
      o.mx = dx / d; o.my = dy / d;
      const tough = best.k === 'spk' || best.k === 'sup';
      if (tough && skill && p.lcd > 0 && d < best.r + p.r + 70) { o.mx *= -1; o.my *= -1; }
      if (d < 200 + (tough ? best.r : 0) && (tough || d > 110 || !skill)) { o.lunge = true; o.lx = dx; o.ly = dy; }
    } else { o.mx = (s.W / 2 - p.x) / 200; o.my = (s.H * 0.4 - p.y) / 200; }
    if (skill && p.frenzy > 78) o.burst = true;
    if (skill && p.frenzy > 88) { o.mx *= -1; o.my *= -1; o.lunge = false; }
    return o;
  }

  const api = { KINDS, TRAITS, WAVES, WOUNDS, WAVE_LEN, START_REDS, MAX_REDS, create, step, resize, bot, mult, woundPos, spawn };
  if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(typeof self !== 'undefined' ? self : this);
