// Game rules only: no drawing, no page access. Runs in the browser and in node tests.
(function (root) {
  const TYPES = {
    red: { label: 'Red cell', body: 'red' },
    platelet: { label: 'Platelet', body: 'platelet' },
    white: { label: 'White cell', body: 'white' },
    courier: { label: 'Vaccine courier', body: 'spiky' },
  };
  const ACC = ['tophat', 'moustache', 'glasses', 'bow'];
  const ACC_LABEL = { tophat: 'a top hat', moustache: 'a moustache', glasses: 'glasses', bow: 'a bow tie' };
  const ACCEPTS = { A: ['A', 'O'], B: ['B', 'O'] };
  const MAX_AGE = { red: 120, platelet: 10 };

  const NAMES = {
    red: ['Hema Globin', 'Rusty Flow', 'Scarlet Drift', 'Otto Oxygen', 'Ruby Round', 'Donut Dan', 'Vera Vein', 'Art Ery', 'Rosie Rush', 'Colin Corpuscle'],
    platelet: ['Scabby Abby', 'Patch Plug', 'Sticky Vicky', 'Clotilda', 'Crusty Gus', 'Wee Scabbert'],
    white: ['Lou Kocyte', 'Phil Phage', 'Sgt. Engulf', 'Nom Nom Nora', 'Auntie Body', 'Big Gulp Greg'],
    courier: ['Jab Jabberson', 'Shelly Shell', 'Booster Bob', 'Dee Activated'],
  };
  const LINES = {
    red: ['Oxygen delivery. Heavy stuff.', 'Heart to toes, all day long.', 'Been round this body 900 times.', 'Can we hurry? A toe is waiting.', 'I carry air for a living.'],
    platelet: ['Someone got a paper cut?', 'I plug holes. Any holes?', 'Small, sticky and proud of it.', 'Point me at a scab.'],
    white: ['Same team, boss.', 'I ate a germ for lunch.', 'Off to bite something.', 'Nice hat. We should all have hats.'],
    courier: ['I only look scary.', 'Here to teach a class.', 'Delivery from the clinic.', 'Hollow inside. In a good way.'],
    shifty: ['I am a normal cell. I do cell things.', 'Is it hot in here?', 'My cousin works here. Probably.', 'Why? What did you hear?', 'Just visiting the, um, liver.', 'No need to look so closely.', 'Ha ha. Papers. Classic.', 'I was born here. In the blood place.'],
  };

  const SHIFTS = [
    { title: 'Dave scraped his knee', patient: 'Dave', blood: 'A', count: 12, drain: 1.3,
      rules: ['photo', 'tail'], fresh: ['photo', 'tail'], lead: '' },
    { title: 'Dave needs a transfusion', patient: 'Dave', blood: 'A', count: 14, drain: 1.4,
      rules: ['photo', 'tail', 'flags', 'blood'], fresh: ['flags', 'blood'],
      lead: 'Donated blood is pouring in, and not all of it suits Dave. Red cells wear flags: a yellow triangle for A, a blue square for B, both for AB, none for O.',
      demo: { body: 'red', flags: 'B', mood: 'happy' } },
    { title: 'Everyone in the office is coughing', patient: 'Dave', blood: 'A', count: 15, drain: 1.4,
      rules: ['photo', 'tail', 'flags', 'blood', 'inside'], fresh: ['inside'],
      lead: 'Viruses are hiding inside perfectly good cells, so you now have a scanner. A real red cell has no nucleus, so a red cell with a purple blob inside is a fake.',
      demo: { body: 'red', flags: 'A', inside: 'virus', mood: 'worried' }, demoScan: true },
    { title: 'New body: Margaret, 84', patient: 'Margaret', blood: 'B', count: 16, drain: 1.4,
      rules: ['photo', 'tail', 'flags', 'blood', 'inside', 'age'], fresh: ['blood', 'age'],
      lead: 'You have been transferred. Margaret is type B, and her spleen, which normally retires old cells, is having a rest. Check the ages.',
      demo: { body: 'platelet', beard: true, mood: 'sleepy' } },
    { title: 'Margaret gets her vaccine', patient: 'Margaret', blood: 'B', count: 18, drain: 1.4,
      rules: ['photo', 'tail', 'flags', 'blood', 'inside', 'age', 'courier'], fresh: ['courier'],
      lead: 'Vaccine couriers look exactly like germs, because that is how they train the immune system. The real ones are empty shells, so scan them.',
      demo: { body: 'spiky', mood: 'happy' }, demoScan: true },
    { title: 'Night shift', patient: 'Gus', blood: 'A', count: Infinity, drain: 1.5, endless: true,
      rules: ['photo', 'tail', 'flags', 'blood', 'inside', 'age', 'courier', 'wanted'], fresh: ['wanted'],
      lead: 'Gus is at a music festival and has not washed his hands since Friday. The queue never ends, and the wanted poster changes every eight visitors.',
      demo: { body: 'white', acc: 'tophat', mood: 'evil' } },
  ];

  function ruleText(id, ctx) {
    const s = ctx.shift;
    return {
      photo: 'The cell must match its photo',
      tail: 'No tails',
      flags: 'Flags must match the card',
      blood: `Red cells: only type ${ACCEPTS[s.blood].join(' or ')}`,
      inside: 'Scan: no germs, no nucleus in red cells',
      age: 'Oldest allowed: red 120 days, platelet 10 days',
      courier: 'Vaccine couriers may enter if they scan empty',
      wanted: `Wanted: anyone with ${ACC_LABEL[ctx.wanted] || 'the poster look'}`,
    }[id];
  }

  // Every reason this visitor must be turned away. Empty list means let it in.
  function violations(c, ctx) {
    const on = id => ctx.shift.rules.includes(id), out = [];
    if (on('photo') && c.body !== c.card.photo) out.push('photo');
    if (on('tail') && c.tail) out.push('tail');
    if (c.card.type === 'red') {
      if (on('flags') && c.flags !== c.card.blood) out.push('flags');
      if (on('blood') && !ACCEPTS[ctx.shift.blood].includes(c.card.blood)) out.push('blood');
    }
    if (on('inside')) {
      if (c.inside === 'virus' || c.inside === 'barry') out.push('inside');
      else if (c.card.type === 'red' && c.inside === 'nucleus') out.push('nucleus');
    }
    if (on('age') && c.card.age > (MAX_AGE[c.card.type] || Infinity)) out.push('age');
    if (on('wanted') && c.acc && c.acc === ctx.wanted) out.push('wanted');
    return out;
  }

  function reason(id, c, ctx) {
    const patient = ctx.shift.patient;
    return {
      photo: 'it did not match its photo',
      tail: 'it had a tail',
      flags: `its flags said ${c.flags}, its card said ${c.card.blood}`,
      blood: `${patient} cannot take type ${c.card.blood}`,
      inside: 'a germ was hiding inside',
      nucleus: 'real red cells have no nucleus',
      age: `${c.card.age} days is too old`,
      wanted: 'it was on the wanted poster',
    }[id];
  }

  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function healthy(ctx, R, type) {
    const pick = a => a[Math.floor(R() * a.length)], int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (!type) {
      const r = R(), couriers = ctx.shift.rules.includes('courier');
      type = couriers && r > 0.8 ? 'courier' : r < 0.5 ? 'red' : r < 0.67 ? 'platelet' : 'white';
    }
    const blood = type === 'red' ? pick(ACCEPTS[ctx.shift.blood]) : '';
    const accs = ACC.filter(a => a !== ctx.wanted);
    return {
      body: TYPES[type].body, tail: 0, flags: ctx.shift.rules.includes('flags') ? blood : '',
      inside: type === 'white' ? 'lobes' : '', acc: R() < 0.4 ? pick(accs) : '', tint: '', hue: R(),
      card: { name: pick(NAMES[type]), type, photo: TYPES[type].body, blood,
        age: type === 'red' ? int(3, 117) : type === 'platelet' ? int(1, 9) : type === 'white' ? int(1, 14) : int(1, 3) },
      line: R() < 0.15 ? pick(LINES.shifty) : pick(LINES[type]),
    };
  }

  // Start from a healthy cell and plant exactly one problem.
  function invader(ctx, R, kind) {
    const pick = a => a[Math.floor(R() * a.length)], int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (!kind) {
      const w = { photo: 3, tail: 2, flags: 2, blood: 2, inside: 2, nucleus: 1.5, age: 2, wanted: 2.5 };
      const list = [];
      for (const id of ctx.shift.rules) {
        if (w[id]) list.push([id, w[id] * (ctx.shift.fresh.includes(id) && ctx.shift.rules.length > 2 ? 1.8 : 1)]);
        if (id === 'inside') list.push(['nucleus', w.nucleus]);
      }
      let r = R() * list.reduce((s, x) => s + x[1], 0);
      kind = list[list.length - 1][0];
      for (const [id, n] of list) { if ((r -= n) < 0) { kind = id; break; } }
    }
    const type = { flags: 'red', blood: 'red', nucleus: 'red', age: R() < 0.6 ? 'red' : 'platelet' }[kind]
      || (kind === 'photo' ? pick(['red', 'red', 'platelet', 'white']) : kind === 'inside' && ctx.shift.rules.includes('courier') && R() < 0.5 ? 'courier' : undefined);
    const c = healthy(ctx, R, type), bad = ACCEPTS[ctx.shift.blood];
    if (kind === 'photo') {
      c.body = pick(['rod', 'spiky', ...['red', 'platelet', 'white'].filter(b => b !== c.body)]);
      if (c.body === 'rod' && R() < 0.5) c.tint = 'red';
    }
    if (kind === 'tail') c.tail = R() < 0.5 ? -1 : 1;
    if (kind === 'flags') c.flags = pick(['A', 'B', 'AB', 'O'].filter(b => b !== c.card.blood));
    if (kind === 'blood') c.card.blood = c.flags = pick(['A', 'B', 'AB'].filter(b => !bad.includes(b)));
    if (kind === 'inside') c.inside = 'virus';
    if (kind === 'nucleus') c.inside = 'nucleus';
    if (kind === 'age') c.card.age = c.card.type === 'red' ? int(130, 400) : int(13, 60);
    if (kind === 'wanted') c.acc = ctx.wanted;
    if (R() < 0.5) c.line = pick(LINES.shifty);
    return c;
  }

  const barry = o => Object.assign({ body: 'rod', tail: 0, flags: '', inside: '', acc: 'moustache', tint: '', hue: 0.5, barry: true }, o);

  // Hand-written visitors. at = position in the queue, negative counts from the end.
  function scripted(n, ctx, R) {
    const h = (t, o) => Object.assign(healthy(ctx, R, t), { acc: '' }, o);
    return [
      { 0: h('red', { line: 'Morning! Oxygen delivery for the knee.', hint: 'Photo matches, no tail. Let it in.' }),
        1: barry({ line: 'Hello. I am one blood.', tail: 1, hint: 'That is not a red cell. Reject it!', card: { name: 'Barry C. Illus', type: 'red', photo: 'red', blood: 'A', age: 20 } }) },
      { 0: h('red', { flags: 'B', line: 'Donated this morning!', hint: 'A blue square means type B. Dave only takes A or O.', card: { name: 'Bea Positive', type: 'red', photo: 'red', blood: 'B', age: 31 } }),
        1: h('red', { flags: 'O', line: 'No flags. I get on with everyone.', hint: 'No flags means type O, and the card agrees. Let it in.', card: { name: 'Olive Oh', type: 'red', photo: 'red', blood: 'O', age: 44 } }),
        2: barry({ tint: 'red', flags: 'A', line: 'I am painted. I mean, red. I am red.', card: { name: 'Larry (not Barry)', type: 'red', photo: 'red', blood: 'A', age: 20 } }) },
      { 0: h('white', { inside: 'barry', line: 'Do not scan my tummy.', hint: 'Press Scan to look inside.', barry: true, scanHint: 'It is Barry! Reject.', card: { name: 'Mr. Normal', type: 'white', photo: 'white', blood: '', age: 5 } }),
        1: h('red', { hint: 'Scan this one too.', scanHint: 'Empty, as a red cell should be. Check the flags, then let it in.' }) },
      { 0: h('red', { line: 'I remember when this was all marrow.', beard: true, hint: 'Look at the age. Red cells stop at 120 days.', card: { name: 'Old Hema Globin', type: 'red', photo: 'red', blood: 'B', age: 311 }, flags: 'B' }),
        3: barry({ beard: true, acc: '', line: 'I am simply a very old blood.', card: { name: 'Grandpa Barry', type: 'red', photo: 'red', blood: 'B', age: 4000 } }) },
      { 0: h('courier', { hint: 'Looks like a germ, but it says courier. Scan it.', scanHint: 'Empty shell. A real courier, so let it in.' }),
        1: h('courier', { inside: 'virus', line: 'Vaccine. Yes. That is me.', hint: 'Another courier? Scan it.', scanHint: 'Full of germs. Reject it!' }),
        '-1': barry({ acc: 'bow', line: 'I got a real job. Please, scan me.', card: { name: 'Barry C. Illus', type: 'courier', photo: 'rod', blood: '', age: 1 } }) },
      {},
    ][n];
  }

  const HIT = { invader: 30, wrongReject: 26, feed: 12, stop: 4 };

  class Game {
    constructor(n, seed) {
      this.n = n; this.shift = SHIFTS[n]; this.R = mulberry(seed ?? (Math.random() * 1e9) | 0);
      this.oxygen = 100; this.health = 100; this.score = 0; this.streak = 0; this.best = 0; this.index = 0;
      this.stats = { fed: 0, stopped: 0, sick: 0, starved: 0 }; this.over = ''; this.barry = '';
      this.posters = []; this.run = 0; this.last = null; this.time = 0; this.queue = [];
      this.script = scripted(n, this.ctx(0), this.R);
      this.fill();
    }
    poster(i) {
      if (!this.shift.endless) return '';
      const k = Math.floor(i / 8);
      while (this.posters.length <= k) {
        const opts = ACC.filter(a => a !== this.posters[this.posters.length - 1]);
        this.posters.push(opts[Math.floor(this.R() * opts.length)]);
      }
      return this.posters[k];
    }
    ctx(i = this.index) { return { shift: this.shift, wanted: this.poster(i) }; }
    make(i) {
      const s = this.script[i] || this.script[i - this.shift.count];
      let c;
      if (s) c = s;
      else {
        let ok = this.R() < 0.54;
        if (this.run >= 3 && ok === this.last) ok = !ok;
        c = ok ? healthy(this.ctx(i), this.R) : invader(this.ctx(i), this.R);
      }
      const good = !violations(c, this.ctx(i)).length;
      this.run = good === this.last ? this.run + 1 : 1; this.last = good;
      return c;
    }
    fill() { while (this.queue.length < 5 && this.index + this.queue.length < this.shift.count) this.queue.push(this.make(this.index + this.queue.length)); }
    get cell() { return this.queue[0]; }
    get drain() { return this.shift.drain + (this.shift.endless ? Math.min(2, this.index * 0.025) : 0); }
    tick(dt) {
      if (this.over || !this.cell) return;
      this.time += dt;
      if (this.cell.hint) return;            // the clock waits during coaching
      this.oxygen = Math.max(0, this.oxygen - this.drain * dt);
      if (!this.oxygen) this.over = 'starved';
    }
    // letIn: true or false. Returns what happened.
    decide(letIn) {
      if (this.over || !this.cell) return null;
      const c = this.cell, ctx = this.ctx(), why = violations(c, ctx), good = !why.length, right = good === letIn;
      const text = why.map(id => reason(id, c, ctx));
      let points = 0;
      if (right) {
        this.streak++; this.best = Math.max(this.best, this.streak);
        points = 100 + Math.min(this.streak - 1, 10) * 10; this.score += points;
        this.oxygen = Math.min(100, this.oxygen + (good ? HIT.feed : HIT.stop));
        if (this.shift.endless) this.health = Math.min(100, this.health + 1);
        this.stats[good ? 'fed' : 'stopped']++;
      } else {
        this.streak = 0;
        if (letIn) { this.health = Math.max(0, this.health - HIT.invader); this.stats.sick++; }
        else { this.oxygen = Math.max(0, this.oxygen - HIT.wrongReject); this.stats.starved++; }
      }
      if (c.barry && c.card.type === 'courier') this.barry = letIn ? 'in' : 'out';
      if (!this.health) this.over = 'sick';
      else if (!this.oxygen) this.over = 'starved';
      const before = ctx.wanted;
      this.queue.shift(); this.index++; this.fill();
      if (!this.over && !this.cell) this.over = 'done';
      return { cell: c, letIn, good, right, why, text, points, newPoster: this.ctx().wanted !== before };
    }
  }

  const api = { TYPES, SHIFTS, ACC, ACC_LABEL, ACCEPTS, MAX_AGE, HIT, Game, violations, ruleText, reason, healthy, invader, mulberry };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rules = api;
})(this);
