// Game rules only: no drawing and no sound. game.js reads `events` each frame.
const LEARN = 5, WIN_WAVE = 8, MAX_HP = 5, CLEAN = 3;
class Sim {
  constructor(shapes = typeof Shapes !== 'undefined' ? Shapes : null, rnd = Math.random) {
    Object.assign(this, { S: shapes, rnd, t: 0, wave: 0, score: 0, hp: MAX_HP, germs: [], queue: [], events: [], casts: 0, kills: 0, bestHit: 0, mutations: 0, gap: 0, over: false, won: false, id: 0, lastA: 0, drawn: {}, seen: ['flat', 'tall', 'vee', 'circle', 'caret'] });
    this.strains = this.seen.map((shape, i) => ({ i, shape, res: 0, gen: 0, on: i < 3, due: 0 }));
  }
  emit(type, d) { this.events.push({ type, ...d }); }
  active() { return this.strains.filter(s => s.on); }
  front(g) { return this.strains[g.chain[0]]; }
  startWave(n) {
    this.wave = n; this.gap = 0; this.queue = [];
    if (n >= 2) this.enable(3);
    if (n >= 4) this.enable(4);
    const q = this.queue, on = this.active().map(s => s.i), pick = () => on[Math.floor(this.rnd() * on.length)];
    let t = .3;
    const add = (chain, extra) => q.push({ t, chain, ...extra });
    if (n === 1) for (const [at, s] of [[.2, 0], [1.8, 0], [4.6, 1], [5.3, 1], [8.2, 2], [9, 2], [9.8, 2]]) { t = at; add([s]); }
    if (n === 1) t = 12.5;
    if (n % 4 === 0) add(Array.from({ length: Math.min(5 + n / 2, 14) }, pick), { boss: true });
    const count = n === 1 ? 7 : Math.min(9 + n * 3, 48), pace = Math.max(.62, 1.42 - n * .09);
    let last = -1;
    for (let k = 0; k < count;) {
      let s = pick(); if (s === last) s = pick(); last = s; // same strain arrives in little groups
      for (let m = 1 + Math.floor(this.rnd() * 3); m-- && k < count; k++) {
        const chain = [s], r = this.rnd();
        if (n >= 3 && r < Math.min(.12 + n * .035, .5)) chain.push(pick());
        if (n >= 6 && r < Math.min(n * .02, .25)) chain.push(pick());
        add(chain); t += pace * (.3 + this.rnd() * .35);
      }
      t += pace * 1.25;
    }
    this.emit('wave', { n });
  }
  // A strain that joins late must not clash with shapes already in play.
  enable(i) {
    const s = this.strains[i]; if (s.on) return;
    const others = this.active().map(o => o.shape);
    if (others.includes(s.shape) || others.some(o => this.S.clashes(o, s.shape))) s.shape = this.newShape(s, 1);
    s.on = true;
  }
  newShape(s, tier) {
    const others = this.strains.filter(o => o !== s && o.on).map(o => o.shape);
    const ok = Object.keys(this.S.list).filter(k => k !== s.shape && !others.includes(k) && !others.some(o => this.S.clashes(o, k)));
    const cost = k => (this.seen.includes(k) ? 1.5 : 0) + Math.abs(this.S.list[k].tier - tier) * 2 + this.rnd();
    const k = ok.sort((a, b) => a.length - b.length).map(k => [cost(k), k]).sort((a, b) => a[0] - b[0])[0][1];
    this.seen.push(k); return k;
  }
  spawn(o) {
    let a = 0, far = -1; // widest gap from germs that are still near the rim
    for (let i = 0; i < 9; i++) {
      const c = this.rnd() * Math.PI * 2;
      const d = Math.min(3, ...this.germs.filter(g => g.p < .5).map(g => Math.abs(Math.atan2(Math.sin(g.a - c), Math.cos(g.a - c)))));
      if (d > far) { far = d; a = c; }
    }
    const lead = this.strains[o.chain[0]];
    const time = o.boss ? 30 : Math.max(6.6, 12.4 - this.wave * .6) * (1 + (o.chain.length - 1) * .22) / (1 + Math.min(lead.gen, 6) * .07);
    this.germs.push({ id: ++this.id, a, p: 0, kick: 0, time, body: o.chain[0], chain: o.chain.slice(), boss: !!o.boss, born: this.t, seed: this.rnd() * 9, flash: -9 });
  }
  cast(shape) {
    this.casts++;
    const hit = this.germs.filter(g => this.front(g).shape === shape);
    if (!hit.length) { this.emit('miss', { shape, retired: this.seen.includes(shape) && !this.active().some(s => s.shape === shape) }); return 0; }
    const s = this.front(hit[0]), n = hit.length, clean = n >= CLEAN;
    this.drawn[shape] = (this.drawn[shape] || 0) + 1;
    this.bestHit = Math.max(this.bestHit, n);
    const pts = 10 * n * n; this.score += pts;
    const marks = hit.map(g => {
      g.chain.shift(); g.flash = this.t;
      const dead = !g.chain.length;
      if (dead) this.kills++; else g.kick += g.boss ? .1 : .14;
      return { g, dead };
    });
    this.germs = this.germs.filter(g => g.chain.length);
    if (!clean && !s.due) s.res++;
    this.emit('hit', { shape, strain: s.i, marks, n, clean, pts });
    if (s.res >= LEARN && !s.due) s.due = this.t + .4;
    return n;
  }
  mutate(s) {
    const from = s.shape; s.gen++; s.res = 0; s.due = 0; this.mutations++;
    s.shape = this.newShape(s, Math.min(1 + s.gen, 3));
    this.emit('mutate', { strain: s.i, from, to: s.shape });
  }
  step(dt) {
    if (this.over) return;
    this.t += dt;
    const due = this.strains.find(s => s.due && this.t >= s.due);
    if (due) this.mutate(due);
    if (this.gap > 0) { if ((this.gap -= dt) <= 0) this.startWave(this.wave + 1); return; }
    for (const o of this.queue) o.t -= dt;
    // Nothing on the dish? Bring the next one in rather than make the player wait.
    if (!this.germs.length && this.queue.length && this.queue[0].t > .5) { const skip = this.queue[0].t - .5; for (const o of this.queue) o.t -= skip; }
    while (this.queue.length && this.queue[0].t <= 0) this.spawn(this.queue.shift());
    for (const g of this.germs) {
      const k = Math.min(g.kick, dt * .6); g.kick -= k;
      g.p = Math.max(0, g.p + dt / g.time - k);
    }
    for (const g of this.germs.filter(g => g.p >= 1)) {
      this.germs.splice(this.germs.indexOf(g), 1);
      this.hp = Math.max(0, this.hp - (g.boss ? 2 : 1));
      this.emit('hurt', { g });
      if (!this.hp) { this.over = true; this.emit('lose'); return; }
    }
    if (!this.germs.length && !this.queue.length) {
      const healed = this.hp < MAX_HP; if (healed) this.hp++;
      this.score += this.wave * 50; this.gap = 2.4;
      this.emit('clear', { n: this.wave, healed });
      if (this.wave === WIN_WAVE && !this.won) { this.won = true; this.emit('win'); }
    }
  }
  save() { const { wave, score, hp, strains, casts, kills, bestHit, mutations, won, drawn, seen } = this; return { wave, score, hp, strains, casts, kills, bestHit, mutations, won, drawn, seen }; }
  static load(d) { const s = new Sim(); Object.assign(s, JSON.parse(JSON.stringify(d))); s.strains.forEach(x => x.due = 0); s.startWave(Math.max(1, s.wave)); return s; }
}
if (typeof module !== 'undefined') module.exports = { Sim, LEARN, WIN_WAVE };
