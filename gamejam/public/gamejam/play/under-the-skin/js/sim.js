/* The rules. No drawing and no browser calls, so the same file runs in Node for the tests.
   Factions: 0 defenders (player), 1 jellies, 2 the Lunch Bunch, -1 nobody. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  const T = U.TUNE;
  const BOX = -1; // path marker for the lunchbox itself

  function rng(seed) { // mulberry32: same seed, same match
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    const k = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
    return Math.hypot(px - ax - k * dx, py - ay - k * dy);
  }

  class Sim {
    constructor({ level = 0, scheme = 'orders', seed, mutations = [] } = {}) {
      this.level = U.LEVELS[level];
      this.map = U.MAPS[this.level.map];
      this.scheme = scheme;
      this.muts = new Set(this.level.clean ? [] : mutations);
      this.rand = rng(seed ?? this.level.seed);
      this.t = 0; this.ticks = 0; this.beats = 0; this.uid = 1;
      this.events = []; this.packets = []; this.tendrils = [];
      this.hold = [0, 0]; this.over = null; this.lastRoute = null;
      this.stats = [0, 1].map(() => ({ cuts: 0, islandsCut: 0, bestCut: null, captures: 0, sent: 0, commands: 0 }));
      this.cores = [];
      this.nodes = this.map.nodes.map(([name, x, y, owner, units, o = {}], id) => {
        const n = { id, name, x, y, bx: x, by: y, owner, units, type: o.type || null, core: o.core ?? null,
          m: o.m || null, on: false, eaten: 0, rest: 0, r: o.core != null ? 44 : 33, half: 0 };
        if (n.core != null) this.cores[n.core] = n;
        return n;
      });
      this.links = this.scheme === 'orders' ? this.map.links.map(([a, b]) => this.mkLink(a, b, null)) : [];
      this.roads = this.map.links; // the Lunch Bunch always walks the printed roads
      if (this.links.length && this.muts.has('springy')) this.addSpringy();
      if (this.muts.has('pockets')) for (const n of this.nodes) if (n.owner === 0) n.units += T.pocketBonus;
      this.gust = this.level.sneeze ? { next: T.sneezeFirst, count: 0 } : null;
      this.mob = this.level.mob ? { next: T.mobFirst, size: T.mobSize } : null;
      if (scheme === 'tendrils') for (const [a, b] of this.map.start) // one grown link each, so both schemes open connected
        this.tendrils.push({ id: this.uid++, fac: this.nodes[a].owner, a, b, g: 0, live: true, paused: false, acc: 0, base: this.dist(a, b), stretch: 1 });
      this.refresh(false);
    }

    /* ---------- geometry ---------- */
    pos(id) { return id === BOX ? { x: this.map.box[0], y: this.map.box[1] } : this.nodes[id]; }
    dist(a, b) { const p = this.pos(a), q = this.pos(b); return Math.hypot(p.x - q.x, p.y - q.y); }
    range(f) { return T.range * (f === 0 && this.muts.has('springy') ? T.springy : 1); }
    cap(n) { return (n.type === 'pouch' ? T.pouchCap : T.cap) + (n.owner === 0 && this.muts.has('pockets') ? T.pocketCap : 0); }
    mkLink(a, b, fac) { return { a, b, fac, base: this.dist(a, b), snapped: false, stretch: 1 }; }

    blocker(a, b) { // what stands between two islands, if anything
      const p = this.pos(a), q = this.pos(b);
      for (const [kind, x, y, r] of this.map.rocks)
        if (segDist(x, y, p.x, p.y, q.x, q.y) < r + 6) return 'the ' + kind;
      for (const n of this.nodes)
        if (n.id !== a && n.id !== b && segDist(n.x, n.y, p.x, p.y, q.x, q.y) < n.r * 0.8) return n.name;
      return null;
    }

    addSpringy() {
      for (let a = 0; a < this.nodes.length; a++) for (let b = a + 1; b < this.nodes.length; b++) {
        if (this.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) continue;
        if (this.dist(a, b) <= T.range && !this.blocker(a, b)) this.links.push(this.mkLink(a, b, 0));
      }
    }

    /* ---------- networks ---------- */
    usable(l, f) {
      return !l.snapped && (l.fac == null || l.fac === f) && !this.nodes[l.a].eaten && !this.nodes[l.b].eaten;
    }

    /* Neighbours of an island for travel (Orders) or supply (both schemes). */
    adj(id, f) {
      const out = [];
      for (const l of this.links) if (this.usable(l, f)) {
        if (l.a === id) out.push(l.b); else if (l.b === id) out.push(l.a);
      }
      for (const t of this.tendrils) if (t.live && t.fac === f) {
        if (t.a === id) out.push(t.b); else if (t.b === id) out.push(t.a);
      }
      return out;
    }

    /* Islands of faction f that reach their own core. `without` pretends one island fell;
       `skip` pretends one tendril was severed. */
    connected(f, without = null, skip = null) {
      const seen = new Set(), core = this.cores[f];
      if (!core || core.owner !== f || core.id === without) return seen;
      const held = skip ? this.tendrils : null;
      if (skip) this.tendrils = held.filter((t) => t !== skip);
      const q = [core.id]; seen.add(core.id);
      while (q.length) for (const n of this.adj(q.pop(), f))
        if (!seen.has(n) && n !== without && this.nodes[n].owner === f) { seen.add(n); q.push(n); }
      if (skip) this.tendrils = held;
      return seen;
    }

    /* Which islands stop producing if this one changes hands? */
    cutPreview(id) {
      const f = this.nodes[id].owner;
      if (f !== 0 && f !== 1) return [];
      const after = this.connected(f, id);
      return [...this.connected(f)].filter((n) => n !== id && !after.has(n));
    }
    severPreview(t) {
      const after = this.connected(t.fac, null, t);
      return [...this.connected(t.fac)].filter((n) => !after.has(n));
    }

    refresh(announce = true, cause = null) {
      const now = [this.connected(0), this.connected(1)];
      const lost = [[], []], back = [[], []];
      for (const n of this.nodes) {
        const on = (n.owner === 0 || n.owner === 1) && now[n.owner].has(n.id);
        if (announce && n.owner >= 0 && n.owner < 2 && n.was === n.owner) {
          if (n.on && !on) lost[n.owner].push(n.id);
          if (!n.on && on) back[n.owner].push(n.id);
        }
        n.on = on; n.was = n.owner;
      }
      for (const f of [0, 1]) {
        if (lost[f].length) {
          const by = cause && cause.find((c) => c.from === f);
          this.emit('cut', { fac: f, ids: lost[f], at: by ? by.id : null, to: by ? by.to : null });
          if (by && by.to === 1 - f) {
            const s = this.stats[1 - f];
            s.cuts++; s.islandsCut += lost[f].length;
            if (!s.bestCut || lost[f].length > s.bestCut.n) s.bestCut = { n: lost[f].length, id: by.id, t: this.t };
          }
        }
        if (back[f].length) this.emit('reconnect', { fac: f, ids: back[f] });
      }
      this.score = [now[0].size, now[1].size];
    }

    emit(type, data) { this.events.push({ type, t: this.t, ...data }); }

    /* ---------- Orders ---------- */
    findPath(f, src, dst) { // shortest road through friendly islands; only the last stop may be hostile
      const best = new Map([[src, 0]]), prev = new Map(), open = new Set([src]);
      while (open.size) {
        let u = null;
        for (const n of open) if (u === null || best.get(n) < best.get(u)) u = n;
        open.delete(u);
        if (u === dst) { const p = [u]; while (prev.has(p[0])) p.unshift(prev.get(p[0])); return p; }
        if (u !== src && this.nodes[u].owner !== f) continue;
        for (const v of this.adj(u, f)) {
          const d = best.get(u) + this.dist(u, v);
          if (d < (best.get(v) ?? Infinity)) { best.set(v, d); prev.set(v, u); open.add(v); }
        }
      }
      return null;
    }

    share(n, frac) { return n.units < 1 ? 0 : Math.max(1, Math.floor(n.units * frac)); }

    planOrder(f, srcs, dst, frac) {
      const routes = [];
      for (const s of new Set(srcs)) {
        const n = this.nodes[s];
        if (s === dst || n.owner !== f || n.eaten) continue;
        const path = this.findPath(f, s, dst);
        if (path) routes.push({ src: s, path, n: this.share(n, frac) });
      }
      return { dst, routes, total: routes.reduce((a, r) => a + r.n, 0) };
    }

    /* What will probably be inside the target when the last squad of a plan lands. */
    forecast(plan) {
      const n = this.nodes[plan.dst], v = T.speed * (this.muts.has('quick') ? T.quick : 1);
      const eta = Math.max(...plan.routes.map((r) => r.path.slice(1).reduce((s, id, i) => s + this.dist(r.path[i], id) / (v * (this.nodes[r.path[i]].type === 'fast' ? T.fastMul : 1)), 0)));
      let u = n.on ? Math.max(n.units, Math.min(this.cap(n), n.units + Math.ceil(eta))) : n.units;
      if (n.owner >= 0) for (const p of this.packets) if (p.fac === n.owner && p.path[p.path.length - 1] === n.id) u += p.n;
      return u;
    }

    order(f, srcs, dst, frac) {
      if (this.scheme !== 'orders' || this.over || !this.nodes[dst] || this.nodes[dst].eaten) return null;
      const plan = this.planOrder(f, srcs, dst, frac);
      plan.routes = plan.routes.filter((r) => r.n > 0);
      if (!plan.routes.length) return null;
      for (const r of plan.routes) {
        this.nodes[r.src].units -= r.n;
        this.launch(f, r.n, r.path);
      }
      this.stats[f].sent += plan.total; this.stats[f].commands++;
      if (f === 0) this.lastRoute = { srcs: plan.routes.map((r) => r.src), dst, frac };
      this.emit('order', { fac: f, dst, routes: plan.routes });
      return plan;
    }

    launch(f, n, path, extra) {
      const p = { id: this.uid++, fac: f, n, path, i: 0, p: 0, back: false, fast: path[0] >= 0 && this.nodes[path[0]].type === 'fast', ...extra };
      this.packets.push(p);
      return p;
    }

    /* ---------- Tendrils ---------- */
    outCount(id) { return this.tendrils.filter((t) => t.a === id).length; }
    findTendril(f, a, b) { return this.tendrils.find((t) => t.fac === f && t.a === a && t.b === b); }

    canGrow(f, a, b) { // null when allowed, otherwise the reason in plain words
      const A = this.nodes[a], B = this.nodes[b];
      if (a === b || A.owner !== f) return 'Start from your own island';
      if (A.eaten || B.eaten) return 'That island is still recovering';
      if (this.findTendril(f, a, b)) return 'Already linked';
      if (this.dist(a, b) > this.range(f)) return 'Too far to reach';
      const w = this.blocker(a, b);
      if (w) return 'Blocked by ' + w;
      if (!this.findTendril(f, b, a) && this.outCount(a) >= T.maxOut) return `${T.maxOut} links is the limit here`;
      return null;
    }

    grow(f, a, b) {
      if (this.scheme !== 'tendrils' || this.over) return 'Not now';
      const why = this.canGrow(f, a, b);
      if (why) return why;
      const rev = this.findTendril(f, b, a);
      if (rev && this.nodes[b].owner === f) { // same link, other direction
        rev.a = a; rev.b = b; rev.acc = 0; rev.paused = false;
      } else {
        this.tendrils.push({ id: this.uid++, fac: f, a, b, g: 0, live: false, paused: false, acc: 0, base: this.dist(a, b), stretch: 1 });
      }
      this.stats[f].commands++;
      this.emit('grow', { fac: f, a, b });
      this.refresh();
      return null;
    }
    pause(f, t) { if (t.fac === f && this.tendrils.includes(t)) { t.paused = !t.paused; this.stats[f].commands++; this.emit('pause', { fac: f, a: t.a, b: t.b, on: t.paused }); } }
    sever(f, t) {
      if (t.fac !== f || !this.tendrils.includes(t)) return;
      this.tendrils = this.tendrils.filter((x) => x !== t);
      this.stats[f].commands++;
      this.emit('sever', { fac: f, a: t.a, b: t.b });
      this.refresh();
    }

    /* ---------- The snack ---------- */
    snackPlan(id) {
      const n = this.nodes[id];
      if (!this.level.snack) return { why: 'No snacks here' };
      if (n.owner !== 0 || n.core != null) return { why: 'Pick an island you captured, not a core' };
      if (this.nodes.some((m) => m.eaten)) return { why: 'Still digesting the last one' };
      let to = null;
      for (const m of this.nodes) if (m.id !== id && m.owner === 0 && (to === null || this.dist(id, m.id) < this.dist(id, to))) to = m.id;
      if (to === null) return { why: 'Nobody is left to send help to' };
      const units = n.units + T.snackBonus + (this.muts.has('appetite') ? T.snackBigBonus : 0);
      return { to, units, cut: this.cutPreview(id) };
    }
    snack(id) {
      const p = this.snackPlan(id);
      if (p.why || this.over) return p;
      const n = this.nodes[id];
      this.nodes[p.to].units += p.units;
      n.owner = -1; n.units = 0; n.eaten = T.snackRecover * (this.muts.has('appetite') ? 0.5 : 1);
      this.tendrils = this.tendrils.filter((t) => t.a !== id && t.b !== id);
      this.stats[0].commands++;
      this.emit('snack', { id, to: p.to, units: p.units });
      this.refresh();
      return p;
    }

    /* ---------- One tick ---------- */
    step() {
      if (this.over) return;
      const dt = T.step;
      this.ticks++; this.t = this.ticks * dt;
      this.drift();
      this.eatenTick(dt);
      this.gustTick();
      this.beatTick();
      this.flowTick(dt);
      this.mobTick(dt);
      const arrivals = this.moveTick(dt);
      this.resolve(arrivals);
      this.holdTick(dt);
    }

    drift() {
      if (!this.level.moving) return;
      for (const n of this.nodes) if (n.m) {
        const [ax, ay, per, ph] = n.m, w = (this.t * 2 * Math.PI) / per;
        n.x = n.bx + ax * (Math.sin(w + ph) - Math.sin(ph));
        n.y = n.by + ay * (Math.sin(w * 2 + ph) - Math.sin(ph)) * 0.8;
      }
      let changed = false;
      const slack = (f) => (f === 0 && this.muts.has('springy') ? T.springy : 1);
      for (const l of this.links) {
        const both = this.nodes[l.a].owner === 0 && this.nodes[l.b].owner === 0;
        l.stretch = this.dist(l.a, l.b) / l.base / slack(both ? 0 : 1);
        if (!l.snapped && l.stretch > T.stretchSnap) { l.snapped = true; changed = true; this.snapBack(l.a, l.b, null); this.emit('snap', { a: l.a, b: l.b }); }
        else if (l.snapped && l.stretch < T.stretchHeal) { l.snapped = false; changed = true; this.emit('heal', { a: l.a, b: l.b }); }
      }
      for (const t of [...this.tendrils]) if (t.live) {
        t.stretch = this.dist(t.a, t.b) / t.base / slack(t.fac);
        if (t.stretch > T.stretchSnap) {
          this.tendrils = this.tendrils.filter((x) => x !== t); changed = true;
          this.snapBack(t.a, t.b, t.fac); this.emit('snap', { a: t.a, b: t.b, fac: t.fac });
        }
      }
      if (changed) this.refresh();
    }

    turnBack(p) { if (!p.back && !p.mob) { p.back = true; p.p = 1 - p.p; p.path = [p.path[p.i + 1], p.path[p.i]]; p.i = 0; } }
    snapBack(a, b, fac) {
      for (const p of this.packets) {
        const u = p.path[p.i], v = p.path[p.i + 1];
        if ((fac === null || p.fac === fac) && ((u === a && v === b) || (u === b && v === a))) this.turnBack(p);
      }
    }

    eatenTick(dt) {
      let healed = false;
      for (const n of this.nodes) if (n.eaten) {
        n.eaten = Math.max(0, n.eaten - dt);
        if (!n.eaten) { healed = true; this.emit('recover', { id: n.id }); }
      }
      if (healed) this.refresh();
    }

    gustTick() {
      const s = this.gust;
      if (!s) return;
      if (s.next - this.t <= T.sneezeWarn && !s.warned) { s.warned = true; this.emit('tickle', {}); }
      if (this.t >= s.next) {
        let n = 0;
        for (const p of this.packets) if (!p.back) { this.turnBack(p); n += p.n; }
        s.next += T.sneezeEvery; s.count++; s.warned = false;
        this.emit('sneeze', { units: n });
      }
    }

    beatTick() {
      const b = Math.floor(this.t / T.beat + 1e-9);
      if (b === this.beats) return;
      this.beats = b;
      for (const n of this.nodes) {
        if (n.owner !== 0 && n.owner !== 1) continue;
        let add = 0;
        if (n.on) add = n.owner === 0 && n.core != null && this.muts.has('double') ? 2 : 1;
        else if (n.owner === 0 && this.muts.has('stubborn')) add = b % 2 ? 0 : 1;
        const cap = this.cap(n);
        if (add && n.units < cap) { n.units = Math.min(cap, n.units + add); n.pulse = this.t; }
      }
    }

    flowTick(dt) {
      let joined = false;
      const k = this.tendrils.length;
      for (let j = 0; j < k; j++) { // rotate who goes first, so one link never starves its siblings
        const t = this.tendrils[(j + this.ticks) % k], A = this.nodes[t.a], B = this.nodes[t.b];
        const len = this.dist(t.a, t.b);
        if (!t.live) {
          t.g += T.growSpeed * dt;
          if (t.g >= len) { t.live = true; t.base = len; joined = true; this.emit('attach', { fac: t.fac, a: t.a, b: t.b }); }
          continue;
        }
        if (t.paused) continue;
        t.acc = Math.min(1.5, t.acc + T.flow * dt);
        if (t.acc >= 1 && A.units > T.reserve && !(B.owner === t.fac && B.units >= this.cap(B))) {
          t.acc -= 1; A.units--; this.stats[t.fac].sent++;
          this.launch(t.fac, 1, [t.a, t.b], { stream: true });
        }
      }
      if (joined) this.refresh();
    }

    /* ---------- The Lunch Bunch ---------- */
    mobTick() {
      const m = this.mob;
      if (!m) return;
      for (const n of this.nodes) if (n.owner === 2 && this.t >= n.rest) { // rested, wander home
        this.launchMob(n.id, n.units); n.owner = -1; n.units = 0;
        this.emit('mobLeaves', { id: n.id });
      }
      if (this.t >= m.next) { m.next += T.mobEvery; this.launchMob(BOX, m.size); m.size += T.mobGrow; }
    }
    mobPath(from, leader) {
      const near = (id) => this.map.links.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));
      const start = from === BOX
        ? this.nodes.filter((n) => !n.eaten && this.dist(BOX, n.id) < 260).sort((a, b) => this.dist(BOX, a.id) - this.dist(BOX, b.id) || a.id - b.id).map((n) => [BOX, n.id])
        : near(from).map((n) => [from, n]);
      const seen = new Set([from]), q = start;
      while (q.length) {
        const p = q.shift(), e = p[p.length - 1];
        if (seen.has(e) || this.nodes[e].eaten) continue;
        seen.add(e);
        if (this.nodes[e].owner === leader && this.nodes[e].core == null) return p;
        for (const v of near(e)) if (!seen.has(v)) q.push([...p, v]);
      }
      return null;
    }
    launchMob(from, n) {
      const [a, b] = this.score;
      const leader = a === b ? (this.rand() < 0.5 ? 0 : 1) : a > b ? 0 : 1;
      const path = n > 0 && (this.mobPath(from, leader) || this.mobPath(from, 1 - leader));
      if (!path) return;
      this.launch(2, n, path, { mob: true });
      this.emit('mob', { fac: leader, dst: path[path.length - 1], n });
    }

    /* ---------- Travel, arrivals, victory ---------- */
    moveTick(dt) {
      const arrivals = new Map(), keep = [];
      const arrive = (id, f, n) => {
        if (!arrivals.has(id)) arrivals.set(id, [0, 0, 0]);
        arrivals.get(id)[f] += n;
      };
      for (const p of this.packets) {
        const a = p.path[p.i], b = p.path[p.i + 1];
        let v = p.mob ? T.mobSpeed : T.speed;
        if (p.back) v *= T.backMul;
        else if (p.fast) v *= T.fastMul;
        if (p.fac === 0 && this.muts.has('quick')) v *= T.quick;
        p.p += (v * dt) / Math.max(1, this.dist(a, b));
        if (p.p < 1) { keep.push(p); continue; }
        const N = this.nodes[b], last = p.i + 2 >= p.path.length;
        if (N.eaten) { // nothing to land on: head for the core
          const c = this.cores[p.fac];
          if (c && c.owner === p.fac) arrive(c.id, p.fac, p.n);
          continue;
        }
        if (!last && (p.mob || N.owner === p.fac)) {
          const dst = p.path[p.path.length - 1];
          const ok = p.mob || this.adj(b, p.fac).includes(p.path[p.i + 2]);
          const path = ok ? null : this.findPath(p.fac, b, dst); // the road changed: look for another
          if (ok || path) {
            if (path) { p.path = path; p.i = 0; } else p.i++;
            p.p = 0; p.fast = N.type === 'fast' && !p.mob;
            keep.push(p); continue;
          }
        }
        let n = p.n;
        if (p.mob && N.owner === 0 && this.muts.has('crumbs')) n = Math.ceil(n / 2);
        arrive(b, p.fac, n);
      }
      this.packets = keep;
      return arrivals;
    }

    /* Everything that lands on an island in one tick is settled together, so list order never matters.
       Friends reinforce first. Attackers then trade one for one with the garrison.
       Two attacking sides share the garrison's hits, then trade with each other. A tie keeps the old owner at 0. */
    resolve(arrivals) {
      const caps = [];
      for (const [id, arr] of arrivals) {
        const n = this.nodes[id];
        let def = n.units + (n.owner >= 0 ? arr[n.owner] : 0);
        const foes = [0, 1, 2].filter((f) => f !== n.owner && arr[f] > 0);
        if (n.owner >= 0 && arr[n.owner] && !foes.length) this.emit('reinforce', { id, n: arr[n.owner], fac: n.owner });
        if (!foes.length) { n.units = def; continue; }
        const atk = foes.reduce((s, f) => s + arr[f], 0);
        this.emit('hit', { id, n: Math.min(def, atk), fac: foes[0] });
        if (atk <= def) { n.units = def - atk; continue; }
        const left = foes.map((f) => [f, arr[f] - (def * arr[f]) / atk]).sort((a, b) => b[1] - a[1]);
        const win = Math.round(left[0][1] - left.slice(1).reduce((s, l) => s + l[1], 0));
        if (win <= 0) { n.units = 0; continue; }
        const from = n.owner, f = left[0][0];
        n.owner = f; n.units = win + (f === 0 && this.muts.has('pockets') ? T.pocketBonus : 0);
        n.rest = this.t + T.mobRest;
        if (f < 2) this.stats[f].captures++;
        caps.push({ id, from, to: f });
        this.emit('capture', { id, from, to: f, n: n.units });
      }
      if (caps.length) {
        this.tendrils = this.tendrils.filter((t) => this.nodes[t.a].owner === t.fac);
        this.refresh(true, caps);
      }
    }

    holdNeed(f) { return f === 1 && this.muts.has('bouncy') ? T.coreHoldLong : T.holdTime; }
    holdTick(dt) {
      for (const f of [0, 1]) this.hold[f] = this.cores[1 - f].owner === f ? this.hold[f] + dt : 0;
      const won = [0, 1].filter((f) => this.hold[f] >= this.holdNeed(f) - 1e-6);
      if (won.length) return this.finish(won.length === 2 ? -1 : won[0], 'core');
      if (this.t >= T.matchTime - 1e-6) {
        const [a, b] = this.score;
        this.finish(a === b ? -1 : a > b ? 0 : 1, 'time');
      }
    }
    finish(winner, how) { this.over = { winner, how, t: this.t, score: [...this.score] }; this.emit('over', this.over); }
  }

  U.Sim = Sim; U.BOX = BOX; U.segDist = segDist; U.rng = rng;
})(typeof globalThis !== 'undefined' ? globalThis : this);
