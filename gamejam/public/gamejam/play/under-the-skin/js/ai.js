/* The rival. It uses exactly the commands the player has: order() in one scheme, grow/pause/sever in the other.
   It sees only what is on the board and gets one command per decision interval. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  const T = U.TUNE;

  class AI {
    constructor(sim, fac = 1, params) {
      this.sim = sim; this.f = fac; this.p = params || sim.level.ai;
      this.next = this.p.every; this.rand = U.rng((sim.level.seed || 1) * 97 + fac);
    }
    tick() {
      if (this.sim.over || this.sim.t < this.next) return;
      this.next += this.p.every;
      if (this.sim.scheme === 'orders') this.thinkOrders(); else this.thinkTendrils();
    }

    own() { return this.sim.nodes.filter((n) => n.owner === this.f); }
    inbound(id) { // units already on their way: [friends, foes]
      let a = 0, b = 0;
      for (const p of this.sim.packets) if (p.path[p.path.length - 1] === id) { if (p.fac === this.f) a += p.n; else b += p.n; }
      for (const t of this.sim.tendrils) if (t.b === id && t.live && !t.paused) {
        const n = Math.min(8, Math.max(0, this.sim.nodes[t.a].units - T.reserve) + 1);
        if (t.fac === this.f) a += n; else b += n;
      }
      return [a, b];
    }
    foesNear(id) {
      return this.sim.nodes.filter((n) => n.owner >= 0 && n.owner !== this.f && n.id !== id && this.sim.dist(id, n.id) < T.range * 1.05);
    }
    /* A core has to be held for five seconds, so count the neighbours who will come to take it back. */
    rescue(n) {
      if (n.core == null || n.owner !== 1 - this.f) return 0;
      return 0.6 * this.sim.adj(n.id, n.owner).reduce((a, id) => a + (this.sim.nodes[id].owner === n.owner ? this.sim.nodes[id].units : 0), 0) + 6;
    }
    blur() { return 1 + (this.rand() - 0.5) * 2 * this.p.noise; }

    worth(n) { // how much we want an island we do not own
      const cut = this.sim.cutPreview(n.id).length;
      let v = n.owner === -1 ? 5 : 6;
      if (n.owner === 1 - this.f) v += 3 * cut;
      if (n.type) v += 2;
      if (n.core === this.f) v += 60;
      else if (n.core != null) v += 14;
      // home islands stranded on the far side of this one come back to life
      const dark = this.own().filter((m) => !m.on && this.sim.dist(m.id, n.id) < T.range).length;
      return v + dark * 2;
    }

    /* ---------- Orders ---------- */
    thinkOrders() {
      const s = this.sim, own = this.own();
      if (!own.length) return;
      const info = new Map(own.map((n) => {
        const [fr, foe] = this.inbound(n.id);
        const cut = s.cutPreview(n.id).length;
        const near = this.foesNear(n.id).reduce((m, e) => Math.max(m, e.units), 0);
        let keep = 1 + foe - fr;
        if (n.core != null) keep = Math.max(keep, 14, near * 0.8);
        else if (cut >= 1) keep = Math.max(keep, Math.min(n.units, near * 0.35 * this.p.defend));
        return [n.id, { fr, foe, cut, near, spare: Math.max(0, n.units - Math.max(1, keep)) }];
      }));
      const options = [];
      const consider = (dst, need, value, tag) => {
        const srcs = own.filter((n) => n.id !== dst && info.get(n.id).spare >= 2)
          .map((n) => ({ n, path: s.findPath(this.f, n.id, dst) })).filter((x) => x.path)
          .map((x) => ({ ...x, d: x.path.slice(1).reduce((a, id, i) => a + s.dist(x.path[i], id), 0) }))
          .sort((a, b) => a.d - b.d).slice(0, 4);
        for (const frac of T.fractions) {
          let total = 0; const pick = [];
          for (const x of srcs) {
            const k = s.share(x.n, frac);
            if (k > info.get(x.n.id).spare + 1) continue;
            pick.push(x); total += k;
            const grow = s.nodes[dst].owner === 1 - this.f && s.nodes[dst].on ? x.d / T.speed : 0;
            if (total >= need + grow) {
              options.push({ dst, frac, srcs: pick.map((q) => q.n.id), score: (value * this.blur()) / (total + 8 + x.d * 0.05), tag });
              break;
            }
          }
        }
      };
      for (const n of s.nodes) {
        if (n.eaten) continue;
        if (n.owner === this.f) {
          const i = info.get(n.id), short = i.foe - i.fr - n.units;
          if (short >= 0 && this.rand() < this.p.defend) consider(n.id, short + 2, 8 + 4 * i.cut + (n.core != null ? 60 : 0), 'defend');
          else if (i.cut >= 1 && i.near > n.units * 1.6) consider(n.id, (i.near - n.units) * 0.5, 4 + 3 * i.cut, 'guard');
          else if (i.near > n.units && !i.cut) consider(n.id, 6, 1.6, 'front');
          continue;
        }
        const [mine, others] = this.inbound(n.id);
        const def = n.owner === -1 ? n.units + others * 0.5 : n.units + others;
        const need = (def + this.rescue(n)) * this.p.margin + 2 - mine;
        if (need > 0) consider(n.id, need, this.worth(n), 'attack');
      }
      options.sort((a, b) => b.score - a.score);
      const best = options[0];
      if (best && best.score > 0.06) { s.order(this.f, best.srcs, best.dst, best.frac); this.last = best; }
    }

    /* ---------- Tendrils ---------- */
    thinkTendrils() {
      const s = this.sim, own = this.own();
      if (!own.length) return;
      const mine = s.tendrils.filter((t) => t.fac === this.f);
      const options = [];
      const add = (score, act, tag) => options.push({ score: score * this.blur(), act, tag });
      const front = (n) => Math.min(...s.nodes.filter((m) => m.owner !== this.f && !m.eaten).map((m) => s.dist(n.id, m.id)));

      for (const a of own) {
        if (a.eaten) continue;
        const outs = mine.filter((t) => t.a === a.id);
        const [fr, foe] = this.inbound(a.id);
        const pinned = foe > fr + a.units * 0.6 && a.core != null;
        for (const b of s.nodes) {
          if (b.id === a.id || s.canGrow(this.f, a.id, b.id)) continue;
          const far = s.dist(a.id, b.id) * 0.02;
          const [help, others] = this.inbound(b.id);
          if (b.owner !== this.f) {
            if (pinned && b.core !== this.f) continue;
            const push = a.units - T.reserve + help + 5;
            const need = (b.units + this.rescue(b) * 0.4 + (b.owner === -1 ? 0 : others)) * this.p.margin;
            if (push < need && b.core !== this.f) continue;
            const split = 1 + outs.filter((t) => !t.paused && s.nodes[t.b].owner !== this.f).length;
            add(this.worth(b) / (need / split + 6 + far) / split, () => s.grow(this.f, a.id, b.id), 'attack');
          } else {
            const back = s.findTendril(this.f, b.id, a.id);
            if (!b.on && a.on) add(1.4, () => s.grow(this.f, a.id, b.id), 'reconnect');
            if (back) { // flip a link only to rescue a core
              if (b.core != null && others > help + b.units) add(3, () => s.grow(this.f, a.id, b.id), 'defend');
              continue;
            }
            const cut = s.cutPreview(b.id).length;
            if (others > help + b.units * 0.6 && a.units > T.reserve + 2)
              add(this.p.defend * (0.5 + 0.35 * cut + (b.core != null ? 3 : 0)), () => s.grow(this.f, a.id, b.id), 'defend');
            // a spare road around a junction that somebody is leaning on
            for (const j of own) if (j.id !== a.id && j.id !== b.id && this.foesNear(j.id).length) {
              const lost = s.cutPreview(j.id);
              if (lost.length >= 2 && lost.includes(b.id) !== lost.includes(a.id)) { add(0.16 * lost.length * this.p.defend, () => s.grow(this.f, a.id, b.id), 'detour'); break; }
            }
            if (!outs.length && a.units > 14 && front(b) < front(a) - 30) add(0.3, () => s.grow(this.f, a.id, b.id), 'feed');
          }
        }
        // a stalled attack is a leak: pause it, or resume one that can win now
        for (const t of outs) {
          const b = s.nodes[t.b];
          if (!t.live || b.owner === this.f) { if (t.paused) add(0.3, () => s.pause(this.f, t), 'resume'); continue; }
          const [help] = this.inbound(b.id);
          const hopeless = a.units <= T.reserve + 1 && b.units > 14 && help < 6;
          if (!t.paused && hopeless) add(0.5, () => s.pause(this.f, t), 'hold');
          if (t.paused && a.units > b.units * 0.8 + 8) add(0.9, () => s.pause(this.f, t), 'resume');
        }
        if (outs.length >= T.maxOut) {
          const idle = outs.find((t) => s.nodes[t.b].owner === this.f && s.severPreview(t).length === 0);
          if (idle) add(0.2, () => s.sever(this.f, idle), 'prune');
        }
      }
      options.sort((x, y) => y.score - x.score);
      const best = options[0];
      if (best && best.score > 0.1) { best.act(); this.last = best; }
    }
  }
  U.AI = AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
