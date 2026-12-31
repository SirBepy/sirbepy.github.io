// Game rules only. No drawing here, so this file can be ported to Roblox (Luau) almost line for line.
(function (root) {
  // ---- Knobs worth playing with ----
  const T = {
    speed: 335, heavySlow: 0.42, heavyAt: 130,     // the fuller the cart, the slower you walk
    rebelSpeed: 232,
    growth: 0.085,                                  // how fast a house earns its money back
    baseCap: 14,                                    // what a house can hold before any decrees
    squeezeA: 0.126, squeezeB: 0.126,               // squeeze speed: share taken = A*t + B*t*t
    shakeWindow: 0.5,                               // seconds between "shaking" and "snapped"
    wages: [1.7, 3.8, 5.8, 8, 10.5],                  // coins per second for each siege
    siege: [20, 30, 36, 42, 46],                    // paid seconds needed to win each siege
    patience: 25,                                   // unpaid seconds before the army goes home
    kingGold: 520
  };
  const TAXES = {
    window:  { name: 'Window Tax',    per: 'window',  value: 3,  dodge: 'They board up the windows, but the light leaks out.' },
    chicken: { name: 'Chicken Tax',   per: 'chicken', value: 3,  dodge: 'Suddenly everyone owns very small dogs.' },
    cow:     { name: 'Cow Tax',       per: 'cow',     value: 11, dodge: 'Look for bushes that moo.' },
    chimney: { name: 'Hearth Tax',    per: 'chimney', value: 8,  dodge: 'A bucket on the chimney does not stop the smoke.' },
    beard:   { name: 'Beard Tax',     per: 'beard',   value: 10, dodge: 'Scarves come into fashion. Check for whiskers.' },
    breath:  { name: 'Breathing Tax', per: 'person',  value: 8,  dodge: 'Some of them will simply hold it.' }
  };
  const KINDS = Object.keys(TAXES);
  const VILLAGES = [
    { name: 'Mudwick',   bias: null },
    { name: 'Cluckbury', bias: 'chicken' },
    { name: 'Paneford',  bias: 'window' },
    { name: 'Great Moo', bias: 'cow' },
    { name: 'Whiskerby', bias: 'beard' }
  ];
  const PITCH = 1160, X0 = 260, ROAD = 480;
  const TEMPER = { meek: 0.80, plain: 0.66, hothead: 0.50 };

  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  class Sim {
    constructor(seed, teach) {
      this.audits = teach ? 'locked' : 'open';   // locked | teach | open: auditing appears with the first cheat
      this.lesson = null; this.lessonIn = 11;
      this.r = rng(seed || 1);
      this.ev = [];
      this.t = 0;
      this.phase = 'play';              // play | decree | king | won | lost
      this.started = false;             // wages start after the first delivery
      this.decrees = [];
      this.options = [];
      this.villages = VILLAGES.map((v, i) => ({ ...v, i, x0: X0 + i * PITCH, unrest: 0, owned: i === 0 }));
      this.castleX = X0 + 5 * PITCH + 330;
      this.houses = [];
      this.villages.forEach(v => this.buildVillage(v));
      this.rebels = [];
      this.p = { x: X0 + 60, y: ROAD, load: 0, face: 1, moving: false, hurt: 0 };
      this.cart = { x: this.p.x - 60, y: this.p.y };
      this.siege = 0;                   // which siege we are on; it targets village siege+1
      this.progress = 0;
      this.camp = { x: this.campX(0), y: ROAD };
      this.marching = false;
      this.chest = 0;
      this.patience = T.patience;
      this.sq = null;                   // current squeeze
      this.auditCd = 0;
      this.streak = 0;
      this.king = { taken: 0, need: T.kingGold };
      this.stats = { taxed: 0, perfect: 0, best: 0, snaps: 0, caught: 0, refunds: 0 };
      this.dodgeClock = 0;
    }
    campX(s) { return X0 + (s + 1) * PITCH - 150; }
    buildVillage(v) {
      const r = this.r, tempers = ['meek', 'plain', 'plain', 'plain', 'hothead', v.i ? 'hothead' : 'meek'];
      for (let i = tempers.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [tempers[i], tempers[j]] = [tempers[j], tempers[i]]; }
      for (let k = 0; k < 6; k++) {
        const up = k < 3, b = v.bias, x = v.x0 + 150 + (k % 3) * 310 + (up ? 0 : 60), y = up ? 372 : 632;
        const items = {
          window: b === 'window' ? 3 + (r() * 2 | 0) : 1 + (r() * 2 | 0),
          chicken: b === 'chicken' ? 3 + (r() * 3 | 0) : (r() < 0.45 ? 1 + (r() * 2 | 0) : 0),
          cow: b === 'cow' ? 1 : (r() < 0.25 ? 1 : 0),
          chimney: r() < 0.55 ? 1 : 0,
          beard: b === 'beard' ? 1 : (r() < 0.4 ? 1 : 0),
          breath: 1
        };
        if (v.i === 0) { items.window = 2 + (k % 2); items.chicken = k % 2 ? 2 : 0; items.beard = k % 3 === 0 ? 1 : 0; }
        // Innocent lookalikes, so that audits need a proper look
        const decoy = {};
        if (!items.chicken && r() < 0.5) decoy.chicken = 1;
        if (!items.cow && r() < 0.35) decoy.cow = 1;
        if (!items.chimney && r() < 0.5) decoy.chimney = 1;
        if (!items.beard && r() < 0.35) decoy.beard = 1;
        if (items.window < 4 && r() < 0.35) decoy.window = 1;
        const h = { id: this.houses.length, v: v.i, x, y, door: { x, y: y + 22 }, items, decoy, temper: tempers[k], state: 'ok', dodge: null, hoard: 0, honestUntil: 0, purse: 0, need: 0, spawn: 0, rev: 0 };
        h.purse = this.cap(h) * 0.9;
        this.houses.push(h);
      }
    }
    cap(h) { let c = T.baseCap; for (const d of this.decrees) if (h.dodge !== d) c += h.items[d] * TAXES[d].value; return c; }
    owned(h) { return this.villages[h.v].owned; }
    emit(type, o) { this.ev.push(Object.assign({ type }, o)); }

    nearHouse() {
      let best = null, bd = 82;
      for (const h of this.houses) if (this.owned(h)) { const d = dist(this.p, h.door); if (d < bd) { bd = d; best = h; } }
      return best;
    }
    nearKing() { return this.phase === 'king' && dist(this.p, { x: this.castleX, y: ROAD }) < 130; }

    offerDecree() {
      const left = KINDS.filter(k => !this.decrees.includes(k) && (k !== 'breath' || this.decrees.length >= 2));
      if (!left.length) return;
      const next = this.villages[this.siege + 1], opts = [];
      if (!this.decrees.length) for (let i = left.length - 1; i >= 0; i--) if (!this.houses.some(h => this.owned(h) && h.items[left[i]])) left.splice(i, 1);
      if (next && next.bias && left.includes(next.bias)) opts.push(next.bias);
      const pool = left.filter(k => !opts.includes(k));
      while (opts.length < 3 && pool.length) opts.push(pool.splice(this.r() * pool.length | 0, 1)[0]);
      this.options = opts.sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b)).map(k => ({
        kind: k,
        now: this.houses.filter(h => this.owned(h)).reduce((s, h) => s + h.items[k], 0),
        next: next ? this.houses.filter(h => h.v === next.i).reduce((s, h) => s + h.items[k], 0) : 0,
        nextName: next ? next.name : null
      }));
      this.phase = 'decree';
      this.emit('offer', {});
    }
    choose(kind) {
      if (this.phase !== 'decree') return;
      this.decrees.push(kind);
      this.phase = 'play';
      for (const h of this.houses) if (this.owned(h) && h.state === 'ok') { h.purse += h.items[kind] * TAXES[kind].value * 0.6; h.honestUntil = Math.max(h.honestUntil, this.t + 9); }
      this.emit('decree', { kind });
    }
    startDodge(h) {
      if (this.audits !== 'open') return;
      const ks = this.decrees.filter(k => h.items[k] > 0);
      if (!ks.length || h.dodge) return;
      if (this.houses.filter(o => o.v === h.v && o.dodge).length >= 3) return;
      h.dodge = ks[this.r() * ks.length | 0]; h.hoard = 0; h.rev++;
      h.purse = Math.min(h.purse, this.cap(h));
      if (this.owned(h)) this.emit('dodge', { h });
    }

    // The first cheat is staged: one obvious house, close by, and nobody else cheats until it is caught.
    teachAudit(dt) {
      if (this.audits === 'open' || !this.decrees.length || this.phase !== 'play') return;
      if (this.audits === 'locked' && ((this.lessonIn -= dt) > 0 || this.sq || this.rf || this.marching || this.rebels.length)) return;
      if (this.audits === 'teach' && this.lesson.dodge) return;
      const k = this.decrees[0], p = this.p;
      const c = this.houses.filter(h => this.owned(h) && h.state === 'ok' && h.items[k] && h !== this.lesson).sort((a, b) => dist(a.door, p) - dist(b.door, p));
      if (!c.length) return;
      const first = this.audits === 'locked', h = c.find(h => dist(h.door, p) > 130) || c[0];
      h.dodge = k; h.hoard = h.items[k] * TAXES[k].value * 1.6; h.purse = Math.min(h.purse, this.cap(h)); h.rev++;
      this.lesson = h; this.audits = 'teach';
      this.emit('lesson', { h, first });
    }

    startSqueeze(h, king) {
      const u = king ? 0 : this.villages[h.v].unrest;
      const base = king ? 0.5 + this.r() * 0.4 : TEMPER[h.temper] + (this.r() - 0.5) * 0.12 - u * 0.2;
      const thr = clamp(base, 0.32, 0.92), A = T.squeezeA, B = T.squeezeB;
      const snap = (-A + Math.sqrt(A * A + 4 * B * thr)) / (2 * B);
      const win = this.started ? T.shakeWindow : 0.8;   // gentler until the first delivery
      this.sq = { h, king, t: 0, f: 0, thr, snap, win, shake: snap - win, pot: king ? 210 : h.purse, taken: 0 };
      this.emit('squeeze', { h, king });
    }
    endSqueeze() {
      const q = this.sq; this.sq = null;
      if (q.taken < 0.5) return;
      let got = q.taken, perfect = q.t >= q.shake;
      if (perfect) {
        const close = (q.t - q.shake) / q.win;
        this.streak++; this.stats.perfect++; this.stats.best = Math.max(this.stats.best, this.streak);
        got *= 1.2 + 0.2 * close + 0.1 * Math.min(5, this.streak - 1);
      } else if (q.t > 0.5) this.streak = 0;
      if (q.king) { this.king.taken += got; }
      else q.h.purse = Math.max(0, q.h.purse - q.taken);
      this.p.load += got; this.stats.taxed += got;
      this.emit('taxed', { h: q.h, king: q.king, got, perfect, streak: this.streak });
      if (q.king && this.king.taken >= this.king.need) { this.phase = 'won'; this.emit('won', {}); }
    }
    snap() {
      const q = this.sq; this.sq = null; this.streak = 0; this.stats.snaps++;
      if (q.king) { this.king.taken = Math.max(0, this.king.taken - 60); this.p.x -= 150; this.p.hurt = 1; this.emit('kingsnap', {}); return; }
      this.revolt(q.h);
      const v = this.villages[q.h.v]; v.unrest = Math.min(1, v.unrest + 0.4);
    }
    revolt(h) { h.state = 'rebel'; h.need = 2; h.spawn = 0.35; h.dodge = null; h.rev++; this.emit('snap', { h }); }
    calm(h) {
      h.state = 'ok'; h.purse = this.cap(h) * 0.3; h.honestUntil = this.t + 25; h.rev++;
      for (const r of this.rebels) if (r.h === h) r.go = 'home';
      this.emit('calm', { h });
    }
    refundCost(h) { return Math.ceil(T.baseCap * 0.3 + this.cap(h) * 0.3); }
    audit() {
      const h = this.nearHouse();
      if (this.audits === 'locked' || this.auditCd > 0 || !h || h.state !== 'ok' || this.sq) return;
      this.auditCd = 0.9;
      if (h.dodge) {
        const kind = h.dodge, got = h.items[kind] * TAXES[kind].value * 1.4 + h.hoard + 5;
        h.dodge = null; h.hoard = 0; h.honestUntil = this.t + 45; h.rev++;
        this.p.load += got; this.stats.taxed += got; this.stats.caught++;
        const learned = this.audits === 'teach'; if (learned) { this.audits = 'open'; this.lesson = null; for (const o of this.houses) o.rev++; }
        this.emit('caught', { h, kind, got, learned });
      } else if (this.audits === 'teach') this.emit('wronghouse', { h });
      else {
        const v = this.villages[h.v]; v.unrest = Math.min(1, v.unrest + 0.3);
        this.emit('insulted', { h });
      }
    }

    // input: { mx, my, hold, audit }
    step(dt, input) {
      if (this.phase === 'decree' || this.phase === 'won' || this.phase === 'lost') return;
      this.t += dt;
      const p = this.p;
      this.auditCd -= dt; p.hurt = Math.max(0, p.hurt - dt);

      // --- hold to tax, or to refund a rebel ---
      if (this.sq) {
        const q = this.sq;
        if (!input.hold) this.endSqueeze();
        else {
          q.t += dt;
          q.f = T.squeezeA * q.t + T.squeezeB * q.t * q.t;
          q.taken = q.f * q.pot;
          if (q.t >= q.snap) this.snap();
        }
        this.needRelease = true;
      } else if (this.rf) {
        const h = this.rf.h;
        if (!input.hold || h.state !== 'rebel') this.rf = null;
        else if ((this.rf.t += dt) > 0.8) {
          const c = this.refundCost(h);
          if (p.load >= c) { p.load -= c; this.stats.refunds++; this.emit('refund', { h, c }); this.calm(h); }
          this.rf = null;
        }
        this.needRelease = true;
      } else if (input.hold && !this.needRelease) {
        const h = this.nearHouse();
        if (this.nearKing()) this.startSqueeze(null, true);
        else if (h && h.state === 'ok') { if (h.purse >= 3) this.startSqueeze(h); else { this.emit('poor', { h }); this.needRelease = true; } }
        else if (h && h.state === 'rebel') { if (p.load >= this.refundCost(h)) this.rf = { h, t: 0 }; else { this.emit('broke', { h, c: this.refundCost(h) }); this.needRelease = true; } }
      }
      if (!input.hold) this.needRelease = false;
      if (input.audit) this.audit();
      if (this.phase === 'won') return;

      // --- walking ---
      let mx = input.mx || 0, my = input.my || 0; const m = Math.hypot(mx, my);
      p.moving = m > 0.05 && !this.sq && !this.rf;
      if (p.moving) {
        if (m > 1) { mx /= m; my /= m; }
        const s = T.speed * (1 - T.heavySlow * Math.min(1, p.load / T.heavyAt));
        p.x += mx * s * dt; p.y += my * s * dt * 0.85;
        if (Math.abs(mx) > 0.1) p.face = Math.sign(mx);
      }
      p.x = clamp(p.x, 40, this.phase === 'king' ? this.castleX - 60 : this.camp.x + 70); p.y = clamp(p.y, 388, 676);
      const cd = dist(p, this.cart);
      if (cd > 58) { const k = (cd - 58) / cd; this.cart.x += (p.x - this.cart.x) * k; this.cart.y += (p.y - this.cart.y) * k; }

      // --- unloading into the war chest ---
      if (p.load > 0 && Math.hypot(p.x - this.camp.x, (p.y - this.camp.y) * 0.8) < 105 && !this.sq && this.phase === 'play') {
        const d = Math.min(p.load, Math.max(70, p.load * 2) * dt);
        p.load -= d; this.chest += d; this.emit('deposit', { d });
        if (p.load < 0.01) { p.load = 0; if (!this.started) { this.started = true; this.offerDecree(); return; } }
      }

      // --- houses earn, sulk, cheat and riot ---
      for (const v of this.villages) v.unrest = Math.max(0, v.unrest - dt * 0.022);
      for (const h of this.houses) {
        if (!this.owned(h)) continue;
        if (h.state === 'ok') {
          const c = this.cap(h);
          if (!(this.sq && this.sq.h === h)) { const q = h.purse / c; h.purse += q < 1 ? T.growth * c * (0.15 + q) * (1 - q) * dt : -h.purse * 0.02 * dt; }
          if (h.dodge) { const full = h.items[h.dodge] * TAXES[h.dodge].value * 1.6; h.hoard = Math.min(full, h.hoard + full * 0.03 * dt); }
        } else {
          h.spawn -= dt;
          const out = this.rebels.filter(r => r.h === h).length;
          if (h.spawn <= 0 && out < h.need) { h.spawn = 5; this.rebels.push({ h, x: h.door.x, y: h.door.y, go: 'chase', t: 0, got: 0 }); this.emit('rebel', { h }); }
        }
      }
      this.dodgeClock += dt;
      if (this.dodgeClock > 2.5) {
        this.dodgeClock = 0;
        for (const h of this.houses) if (this.owned(h) && h.state === 'ok' && !(this.sq && this.sq.h === h) && this.t > h.honestUntil && this.r() < 0.07) this.startDodge(h);
      }

      this.teachAudit(dt);

      // --- rebels want a refund ---
      for (const r of this.rebels) {
        r.t += dt;
        let tx, ty, target;
        if (r.go === 'home') { tx = r.h.door.x; ty = r.h.door.y; }
        else if (this.phase === 'king') { r.go = 'home'; tx = r.h.door.x; ty = r.h.door.y; }
        else if (p.load > 3 && dist(r, p) < 620) { tx = p.x; ty = p.y; target = 'p'; }
        else { tx = this.camp.x - 20; ty = this.camp.y; target = 'c'; }
        const d = Math.hypot(tx - r.x, ty - r.y) || 1, s = T.rebelSpeed * (r.go === 'home' ? 1.25 : 1) * dt;
        r.dir = Math.sign(tx - r.x) || 1;
        if (d > s) { r.x += (tx - r.x) / d * s; r.y += (ty - r.y) / d * s; }
        if (r.go === 'home') { if (d < 14) { r.dead = true; if (r.got > 0 && r.h.state === 'rebel' && --r.h.need <= 0) this.calm(r.h); } }
        else if (target === 'p' && d < 36 && p.hurt <= 0) {
          r.got = Math.min(p.load, Math.max(6, p.load * 0.25)); p.load -= r.got; p.hurt = 1.1; r.go = 'home';
          if (this.sq) { this.sq = null; this.needRelease = true; }
          this.emit('robbed', { got: r.got, x: p.x, y: p.y });
        } else if (target === 'c' && d < 40) {
          r.got = Math.max(1, Math.min(this.chest, 8 + this.siege * 4)); this.chest = Math.max(0, this.chest - r.got); r.go = 'home';
          this.emit('robbed', { got: r.got, x: this.camp.x, y: this.camp.y, chest: true });
        }
      }
      this.rebels = this.rebels.filter(r => !r.dead);

      // --- the invasion runs on wages ---
      if (this.phase !== 'play' || !this.started) return;
      if (this.marching) {
        const goal = this.campX(this.siege); this.camp.x += 210 * dt;
        if (this.camp.x >= goal) { this.camp.x = goal; this.marching = false; }
        return;
      }
      const w = T.wages[this.siege];
      if (this.chest > 0) {
        this.chest = Math.max(0, this.chest - w * dt);
        this.patience = Math.min(T.patience, this.patience + dt * 1.5);
        this.progress += dt / T.siege[this.siege];
        if (this.unpaid) { this.unpaid = false; this.emit('paid', {}); }
        if (this.progress >= 1) this.conquer();
      } else {
        if (!this.unpaid) { this.unpaid = true; this.emit('unpaid', {}); }
        this.patience -= dt;
        if (this.patience <= 0) { this.phase = 'lost'; this.emit('lost', {}); }
      }
    }
    conquer() {
      this.progress = 0; this.siege++;
      const v = this.villages[this.siege];
      if (!v) { this.phase = 'king'; this.sq = null; this.emit('castle', {}); return; }
      v.owned = true;
      const hs = this.houses.filter(h => h.v === v.i);
      for (const h of hs) { if (this.r() < 0.3) this.startDodge(h); h.purse = this.cap(h) * 0.95; h.honestUntil = this.t + 12; h.rev++; }
      this.marching = true;
      this.emit('conquer', { v });
      this.offerDecree();
    }
  }
  root.TaxSim = { Sim, T, TAXES, KINDS, VILLAGES, PITCH, X0, ROAD };
})(typeof window !== 'undefined' ? window : globalThis);
