{
  const { Sim, T, TAXES, KINDS, PITCH, X0, ROAD } = TaxSim, { C, L, INK } = Art, { Container, Graphics, Text } = PIXI;
  const $ = id => document.getElementById(id), H = 720;
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchy = matchMedia('(pointer: coarse)').matches;
  let app, sim, world, ground, taxed, things, fx, words, cam = 0, lift = 0, scale = 1, offY = 0, shake = 0, time = 0, running = false;
  let V = {}, coins = [], puffs = [], floats = [], rocks = [], tut = 0, teach = true, squeezes = 0, chat = null, look = null, hintLock = 0, lastLoad = -1, lastChest = -1, coinTick = 0;
  const keys = {}, ptr = { on: false, x: 0, y: 0 }, act = { hold: false, audit: false };

  const G = (p, draw) => { const g = new Graphics(); if (draw) draw(g); p && p.addChild(g); return g; };
  const say = (s, size = 24, fill = 0xffffff) => { const t = new Text({ text: s, style: { fontFamily: 'Grenze, Georgia, serif', fontWeight: '700', fontSize: size, fill, align: 'center', stroke: { color: INK, width: 6, join: 'round' } }, resolution: 2 }); t.anchor.set(0.5); return t; };
  const float = (s, x, y, fill, size = 28, life = 1.3) => { const t = say(s, size, fill); t.position.set(x, y); words.addChild(t); floats.push({ t, life, max: life }); };
  const pick = a => a[Math.random() * a.length | 0];

  // ---------- building the world ----------
  function build() {
    world.removeChildren().forEach(c => c.destroy({ children: true }));
    coins = []; puffs = []; floats = []; rocks = []; lastLoad = lastChest = -1; V = {};
    const W = X0 + 5 * PITCH + 1500;
    V.sky = G(world, g => { [[0xf2a65a, 0, 150], [0xf7b96a, 90, 80], [0xfbd08a, 160, 90]].forEach(([c, y, h]) => g.rect(-900, y - (y ? 0 : 900), W + 1800, h + (y ? 0 : 900)).fill(c)); });
    V.far = G(world, g => { for (let i = -3; i < 30; i++) g.ellipse(i * 330, 260, 260, 60 + (i * 53 % 50 + 50) % 50).fill(i % 2 ? 0x8a4a68 : 0x7a3f60); });
    V.near = G(world, g => { for (let i = -3; i < 40; i++) g.poly([i * 210, 262, i * 210 + 26, 262 - 60 - (i * 31 % 40 + 40) % 40, i * 210 + 52, 262]).fill(0x5d3452).ellipse(i * 210 + 120, 262, 90, 22).fill(0x5d3452); });
    const tufts = (g, c, dark) => { g.rect(-900, 236, W + 1800, 1500).fill(c); for (let i = 0; i < 260; i++) { const x = i * 41 % W * 1.0 + (i * 7919 % 97), y = 262 + (i * 6151 % 460); g.moveTo(x, y).lineTo(x + 5, y - 9).moveTo(x + 7, y).lineTo(x + 14, y - 8); } g.stroke({ width: 3, color: dark, cap: 'round' }); };
    ground = G(world, g => { tufts(g, 0x69a35a, 0x4d8646); g.rect(-900, ROAD - 58, W + 1800, 84).fill(0xd6b878); });
    taxed = new Container(); world.addChild(taxed);
    G(taxed, g => { tufts(g, 0xd9934e, 0xb97434); g.rect(-900, ROAD - 58, W + 1800, 84).fill(0xf0cd8c); });
    V.mask = G(world); taxed.mask = V.mask;
    things = new Container(); things.sortableChildren = true; world.addChild(things);
    fx = new Container(); world.addChild(fx); words = new Container(); world.addChild(words);

    V.houses = sim.houses.map(h => {
      const c = new Container(); c.position.set(h.x, h.y); c.zIndex = h.y; things.addChild(c);
      const body = G(c), who = new Container(); who.position.set(38, 18); c.addChild(who);
      const man = G(who), coins = G(c); coins.position.set(-42, 14);
      const lab = say('DOG', 13, 0xffe9b0); lab.position.set(-92, -43); lab.visible = false; c.addChild(lab);
      return { h, c, body, who, man, coins, lab, key: '', n: -1, smoke: Math.random() * 2 };
    });
    V.names = sim.villages.map(v => { const c = new Container(); c.position.set(v.x0 + 62, ROAD + 72); c.zIndex = ROAD + 72; things.addChild(c); G(c, g => { g.moveTo(0, 0).lineTo(0, -40).stroke({ ...L, width: 5 }); Art.box(g, -62, -66, 124, 32, C.plank, 5); }); const t = say(v.name, 21, 0xffe9b0); t.y = -51; c.addChild(t); return c; });
    V.walls = []; for (let i = 1; i <= 5; i++) { const g = G(things); g.position.set(X0 + i * PITCH - 10, 0); g.zIndex = 690; Art.wall(g, false); V.walls.push({ g, broken: false }); }
    V.foes = []; for (let i = 0; i < 5; i++) { const g = G(things, g => Art.soldier(g, C.blue, true)); V.foes.push(g); }
    V.army = []; for (let i = 0; i < 9; i++) { const g = G(things, g => Art.soldier(g, C.red)); V.army.push({ g, ox: 58 + (i % 3) * 26, oy: -84 + i * 25, ph: Math.random() * 6 }); }
    V.general = G(things, Art.general); V.general.position.set(sim.camp.x - 96, sim.camp.y + 34);
    V.wagon = G(things); V.cata = G(things, Art.catapult); V.arm = G(things, g => { g.moveTo(0, 0).lineTo(-44, -10).stroke({ ...L, width: 6, color: C.wood }); Art.dot(g, -46, -12, 9, C.stone); });
    V.castle = G(things, Art.castle); V.castle.position.set(sim.castleX, 400); V.castle.zIndex = 400;
    V.king = G(things, g => Art.king(g, 0)); V.king.position.set(sim.castleX, 448); V.king.zIndex = 448;
    V.cart = G(things); V.p = new Container(); things.addChild(V.p); G(V.p, g => g.ellipse(0, 2, 22, 6).fill({ color: INK, alpha: 0.18 })); V.man = G(V.p, Art.taxman);
    V.rebels = new Map();
    V.ring = G(world); world.setChildIndex(V.ring, world.getChildIndex(things));
    V.face = new Container(); V.face.visible = false; words.addChild(V.face); V.faceBg = G(V.face); V.faceMan = G(V.face); V.faceMask = G(V.face, g => g.circle(0, 0, 60).fill(0xffffff)); V.faceMan.mask = V.faceMask;
    V.taken = say('', 40, C.gold); V.taken.position.set(0, -92); V.face.addChild(V.taken);
    V.prompt = say('', 21); words.addChild(V.prompt);
    V.unpaid = say('No pay, no war!', 28, 0xffffff); words.addChild(V.unpaid);
    V.point = G(world, g => g.poly([0, 0, -22, -30, -9, -30, -9, -62, 9, -62, 9, -30, 22, -30]).fill(C.gold).stroke({ ...L, width: 4 }));
    V.arrow = new Container(); world.addChild(V.arrow); G(V.arrow, g => g.poly([44, 0, 14, -22, 14, -9, -30, -9, -30, 9, 14, 9, 14, 22]).fill(C.gold).stroke({ ...L, width: 4 }));
    cam = 0;
  }

  // ---------- effects ----------
  const coinCtx = new PIXI.GraphicsContext().circle(0, 0, 8).fill(C.gold).stroke({ width: 2.5, color: 0x9a6510 }).rect(-1.5, -4, 3, 8).fill(0x9a6510);
  function flyCoin(x, y, to, d = 0.45, delay = 0) { if (coins.length > 160) return; const g = new Graphics(coinCtx); g.visible = false; fx.addChild(g); coins.push({ g, x: x + Math.random() * 20 - 10, y, to, t: -delay, d, h: 50 + Math.random() * 60 }); }
  function puff(x, y, c, r = 10, vy = -40, life = 0.8, vx = 0) { if (puffs.length > 140) return; const g = G(fx, g => g.circle(0, 0, r).fill(c)); g.position.set(x, y); puffs.push({ g, vx: vx + Math.random() * 20 - 10, vy, life, max: life }); }
  function burst(x, y, c, n = 14) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 80 + Math.random() * 160; const g = G(fx, g => g.rect(-4, -4, 8, 8).fill(c)); g.position.set(x, y); puffs.push({ g, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.7, max: 0.7, grav: 380 }); } }
  const cartAt = () => ({ x: sim.cart.x, y: sim.cart.y - 36 }), chestAt = () => ({ x: sim.camp.x, y: sim.camp.y - 62 });
  function banner(s) { const b = $('banner'); b.textContent = s; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('on'), 2400); }
  function hint(s, secs = 0) { if (secs) hintLock = secs; const t = touch(s), el = $('hint'); el.classList.toggle('off', !t); if (t && el.lastElementChild.textContent !== t) el.lastElementChild.textContent = t; }
  const touch = s => touchy ? s.replace(/old Space/g, 'old the tax button').replace(/([Pp])ress F/g, '$1ress Audit').replace('WASD or the arrow keys walk.', 'Touch where you want to walk.') : s;

  // The general talks: the game pauses, the camera looks at what he means, one line at a time.
  function talk(lines, then) { hintLock = 0; if (chat) { const f = chat.then; chat.then = () => { f && f(); talk(lines, then); }; return; } chat = { lines, i: -1, then, at: 0 }; act.hold = ptr.on = false; for (const k in keys) keys[k] = false; $('btns').hidden = true; nextLine(); }
  function nextLine() {
    if (chat.i >= 0 && time - chat.at < 0.3) return;
    chat.i++; chat.at = time;
    const l = chat.lines[chat.i];
    if (!l) { const f = chat.then; chat = null; look = null; $('talk').hidden = true; $('btns').hidden = false; if (sim.sq) sim.needRelease = true; f && f(); return; }
    look = l.at === undefined ? look : l.at; $('talkP').textContent = touch(l.say); $('talkB').textContent = l.btn || 'Next'; $('talk').hidden = false; Snd.drop(); l.do && l.do();
  }

  const SHOUT = {
    snap: ['THAT IS IT!', 'TAX THIS!', 'NOT MY TURNIPS!', 'REFUND! REFUND!'],
    good: ['Take it, then...', 'That was for winter.', 'I had plans for that.', 'Long live... whoever.', 'Is this even legal?'],
    low: ['Oh! That is all?', 'What a nice taxman.', 'Come again!'],
    calm: ['Fair enough.', 'Apology accepted.', 'A refund? From YOU?'],
    honest: ['I am an HONEST man!', 'How DARE you!', 'That is a REAL one!']
  };
  const EV = {
    offer() {
      if (teach && !sim.siege) talk([{ say: 'Coins! On your feet, lads, we have a war to win!', at: sim.camp.x }, { say: 'But this will not last. We need more from every house, so invent a new tax.', btn: 'Invent a tax' }], showDecree);
      else setTimeout(showDecree, 900);
    },
    lesson(e) {
      const k = e.h.dodge, x = e.h.x;
      if (!e.first) { hint('That one is out of reach now. This house is cheating too. Go to the door and press F.', 6); return; }
      talk([{ say: 'Hold on. Look at that house.', at: x }, { say: CHEAT[k] }, { say: 'They are hiding their ' + word(k) + ' so they do not have to pay the ' + TAXES[k].name + '.' }, { say: 'Go to their door and press F to audit them. Catch a cheat and they pay a big fine.', btn: 'Got it' }]);
    },
    wronghouse(e) { float('Not this one', e.h.x, e.h.y - 150, 0xffffff, 26); Snd.wrong(); },
    squeeze: () => { coinTick = 0; squeezes++; },
    taxed(e) {
      const x = e.king ? sim.castleX : e.h.door.x, y = e.king ? 430 : e.h.y - 60;
      if (e.perfect) { float('Perfect squeeze!' + (e.streak > 1 ? ' x' + e.streak : ''), x, y - 120, C.gold, 34); Snd.perfect(e.streak); for (let i = 0; i < 9; i++) flyCoin(x, y + 40, cartAt, 0.45, i * 0.03); burst(x, y, C.gold, 10); }
      else Snd.ok();
      float('+' + Math.round(e.got), x, y - 80, 0xffffff, 32);
      if (!e.king) float(pick(e.perfect ? SHOUT.good : SHOUT.low), x + 38, e.h.y - 78 + 20, 0xffe9b0, 20, 1.9);
      if (tut === 1 && !e.king) tut = 2;
    },
    snap(e) { float(pick(SHOUT.snap), e.h.x, e.h.y - 150, 0xff8a70, 36, 1.8); burst(e.h.x + 38, e.h.y - 40, C.red, 20); shake = 14; Snd.snap(); if (teach && !seen.snap) { seen.snap = 1; talk([{ say: 'You held on too long, and now they want their money back.', at: e.h.x }, { say: 'If they catch you, they take some coins. Outrun them, or hold Space at their door to pay a refund.', btn: 'Got it' }]); } },
    kingsnap() { banner('The king kicks you out'); shake = 20; Snd.snap(); },
    calm(e) { float(pick(SHOUT.calm), e.h.x, e.h.y - 150, 0xc8f0b0, 24, 1.8); },
    refund(e) { for (let i = 0; i < 8; i++) flyCoin(sim.cart.x, sim.cart.y - 36, () => ({ x: e.h.door.x + 38, y: e.h.door.y - 30 }), 0.4, i * 0.03); float('-' + e.c, sim.p.x, sim.p.y - 100, 0xff8a70); Snd.ok(); },
    broke(e) { float('Refund costs ' + e.c, sim.p.x, sim.p.y - 100, 0xffffff, 22); Snd.wrong(); },
    poor(e) { float('Nothing left to take', e.h.x, e.h.y - 100, 0xffffff, 22); Snd.wrong(); },
    rebel() { Snd.horn(); },
    robbed(e) { float('-' + Math.round(e.got), e.x, e.y - 100, 0xff8a70, 34); burst(e.x, e.y - 40, C.gold, 12); shake = 9; Snd.robbed(); },
    dodge(e) { if (!seen[e.h.dodge]) { seen[e.h.dodge] = 1; hint('Someone is dodging the ' + TAXES[e.h.dodge].name + '. ' + TAXES[e.h.dodge].dodge, 7); } },
    caught(e) { if (e.learned) { seen[e.kind] = 1; setTimeout(() => { if (sim.phase === 'play') hint('Ha! More will try it, so keep looking. But be sure: audit an honest house and the whole village gets angry.', 9); }, 900); } float('Caught! +' + Math.round(e.got), e.h.x, e.h.y - 170, C.gold, 40, 1.8); for (let i = 0; i < 16; i++) flyCoin(e.h.x, e.h.y - 50, cartAt, 0.5, i * 0.03); burst(e.h.x, e.h.y - 60, 0xffffff, 16); shake = 6; Snd.caught(); Snd.stamp(); },
    insulted(e) { float(pick(SHOUT.honest), e.h.x, e.h.y - 150, 0xff8a70, 28, 1.8); Snd.wrong(); if (!seen.wrong) { seen.wrong = 1; hint('They were honest. A wrong audit makes the whole village touchier for a while.', 5); } },
    deposit() { if ((EV.dt = (EV.dt || 0) + 1) % 4 === 0) { flyCoin(sim.cart.x, sim.cart.y - 36, chestAt, 0.35); Snd.drop(); } if (tut < 3) tut = 3; },
    decree(e) { banner(TAXES[e.kind].name + '!'); Snd.stamp(); shake = 8; if (sim.decrees.length === 1) { hintLock = 0; hint('We fight for as long as you pay us. When the chest runs empty, we stop.', 7); } },
    conquer(e) { banner(e.v.name + ' has fallen'); Snd.fanfare(); shake = 16; const w = V.walls[sim.siege - 1]; burst(w.g.x, 430, C.plank, 30); },
    castle() { banner('The castle has fallen'); Snd.fanfare(); shake = 22; burst(V.walls[4].g.x, 430, C.plank, 30); hint('One taxpayer left. Go and squeeze the king.', 60); },
    unpaid() { Snd.horn(); hint('The war chest is empty. The siege has stopped, and the army goes home soon.', 5); },
    paid() { hintLock = 0; }, won: () => finish(true), lost: () => finish(false)
  };
  let seen = {};
  const CHEAT = {
    window: 'All the windows are boarded up, but light is leaking out.',
    chicken: 'Those are the strangest dogs I have ever seen. They have beaks.',
    cow: 'I have never heard a bush moo before.',
    chimney: 'There is a bucket on the chimney, and smoke is still coming out.',
    beard: 'A scarf, in this weather? I can see whiskers under it.',
    breath: 'That one is turning blue.'
  };
  const word = k => ({ window: 'windows', chicken: 'chickens', cow: 'cow', chimney: 'chimney smoke', beard: 'beard', breath: 'breathing' })[k];

  // ---------- overlays ----------
  function showDecree() {
    if (sim.phase !== 'decree') return;
    $('decreeP').textContent = sim.siege ? 'New land, new law. It applies everywhere you rule, and people will try to dodge it.' : 'The king wants more. Pick what every household must pay for from now on.';
    $('cards').innerHTML = sim.options.map((o, i) => `<button data-k="${o.kind}">${Icons[o.kind]}<strong>${TAXES[o.kind].name}</strong><span>${TAXES[o.kind].value} coins per ${TAXES[o.kind].per}</span><small>${o.now} in your land${o.nextName ? `, ${o.next} in ${o.nextName}` : ''}</small></button>`).join('');
    $('decree').hidden = false; act.hold = false; for (const k in keys) keys[k] = false;
  }
  $('cards').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('decree').hidden = true; sim.choose(b.dataset.k); laws(); $('game').focus?.(); document.activeElement?.blur(); };
  function laws() { $('laws').innerHTML = sim.decrees.map(k => `<span>${Icons[k]}${TAXES[k].name}</span>`).join(''); }
  function finish(won) {
    won ? Snd.fanfare() : Snd.lose(); hint('');
    const s = sim.stats, m = sim.t / 60 | 0, sec = String(sim.t % 60 | 0).padStart(2, '0');
    setTimeout(() => {
      $('endH').textContent = won ? 'The whole realm pays tax' : 'The army went home';
      $('endP').textContent = won ? 'Even the king. Especially the king.' : 'Soldiers do not work for free. You conquered ' + sim.siege + ' of 5.';
      $('endS').innerHTML = [['Time', m + ':' + sec], ['Coins taxed', Math.round(s.taxed)], ['Best streak', s.best], ['Dodgers caught', s.caught], ['Peasants snapped', s.snaps]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      $('end').hidden = false; $('hud').hidden = $('btns').hidden = true;
    }, won ? 1600 : 700);
  }
  function begin(withTutorial) {
    teach = withTutorial; seen = {}; squeezes = 0; chat = look = null; $('talk').hidden = true;
    Snd.init(); sim = new Sim(Date.now() & 0xffffff, teach); window.sim = sim; build(); laws(); running = true; tut = teach ? 0 : 9; hintLock = 0;
    $('title').hidden = $('end').hidden = $('decree').hidden = true; $('hud').hidden = $('btns').hidden = false; document.activeElement?.blur();
    $('map').innerHTML = '<div class="line"><u></u></div>' + [...sim.villages.map(v => v.name), 'Castle'].map((n, i) => `<s style="left:${(i + 0.5) / 6 * 100}%">${n}</s>`).join('') + '<em></em>';
    if (teach) {
      V.first = sim.houses.filter(h => h.v === 0 && h.temper !== 'hothead').sort((a, b) => a.y - b.y || (a.temper === 'meek' ? -1 : 1))[0];
      cam = Math.max(0, sim.camp.x - innerWidth / scale / 2); const grumble = () => ['No pay, no war!', 'I want my wages!', 'My sword is asleep.'].forEach((s, i) => float(s, sim.camp.x + 100, 330 + i * 62, 0xffffff, 24, 3 + i * 0.4));
      talk([
        { say: 'There you are, taxman! We are ready to invade Cluckbury.', at: sim.camp.x + 60 },
        { say: 'One problem. We are out of money, and nobody here fights for free.', do: grumble },
        { say: 'Mudwick belongs to us now, so its people pay us tax. Go and collect it!', at: V.first.x, btn: 'Collect taxes' }]);
    }
  }
  $('start').onclick = () => begin(true); $('skip').onclick = $('again').onclick = () => begin(false);
  document.querySelectorAll('.gen').forEach(g => { g.innerHTML = GeneralFace; });
  $('talk').onclick = () => { if (chat) nextLine(); };
  $('mute').onclick = e => { e.target.textContent = Snd.toggle() ? 'Sound on' : 'Sound off'; e.target.blur(); };

  // ---------- input ----------
  addEventListener('keydown', e => {
    if (chat) { if (['Space', 'Enter', 'KeyF'].includes(e.code)) { e.preventDefault(); if (!e.repeat) nextLine(); } return; }
    if (!$('decree').hidden || !$('title').hidden || !$('end').hidden) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyF' && !e.repeat) act.audit = true;
    keys[e.code] = true;
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; act.hold = ptr.on = false; });
  const hold = v => e => { e.preventDefault(); act.hold = v; };
  $('bTax').addEventListener('pointerdown', hold(true)); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('bTax').addEventListener(t, hold(false));
  $('bAudit').addEventListener('pointerdown', e => { e.preventDefault(); act.audit = true; });
  $('btns').addEventListener('contextmenu', e => e.preventDefault());
  const pt = e => { ptr.x = e.clientX; ptr.y = e.clientY; };
  $('game').addEventListener('pointerdown', e => { ptr.on = true; ptr.id = e.pointerId; pt(e); });
  addEventListener('pointermove', e => { if (e.pointerId === ptr.id) pt(e); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId === ptr.id) ptr.on = false; });
  function input() {
    let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
    if (ptr.on && !mx && !my) { const dx = (ptr.x - world.x) / scale - sim.p.x, dy = (ptr.y - world.y) / scale - sim.p.y + 20, d = Math.hypot(dx, dy); if (d > 14) { mx = dx / d; my = dy / d; } }
    const a = act.audit; act.audit = false;
    return { mx, my, hold: !!keys.Space || act.hold, audit: a };
  }

  // ---------- drawing each frame ----------
  function draw(dt) {
    const s = sim, p = s.p, q = s.sq, W = innerWidth, HH = innerHeight;
    scale = Math.min(HH / H, Math.max(W / 1500, Math.min(HH / H, W / 620))); offY = HH - H * scale - Math.min(84, Math.max(0, (HH - H * scale) * 0.4)); const vw = W / scale;
    const castleEnd = X0 + 5 * PITCH + 800, want = Math.max(0, Math.min(castleEnd - vw, look !== null ? look - vw / 2 : p.x - vw * 0.46 + p.face * 60));
    lift += ((chat ? 170 : 0) - lift) * Math.min(1, dt * 6); offY -= lift * scale;
    cam += (want - cam) * Math.min(1, dt * 5); shake = Math.max(0, shake - dt * 40); const sh = calmMotion ? 0 : shake;
    world.scale.set(scale); world.position.set(-cam * scale + (Math.random() - 0.5) * sh, offY + (Math.random() - 0.5) * sh);
    V.far.x = cam * 0.7; V.near.x = cam * 0.45;

    // the invasion, painted on the ground
    const next = X0 + (s.siege + 1) * PITCH - 10, edge = s.phase === 'king' || s.phase === 'won' ? 99999 : s.marching ? Math.max(next - PITCH, s.camp.x + 60) : s.camp.x + 60 + (next - s.camp.x - 60) * s.progress;
    V.mask.clear(); const pts = [-900, 230, edge, 230]; for (let y = 230; y <= 760; y += 40) pts.push(edge + Math.sin(y * 0.05 + time) * 10, y); pts.push(edge, 1700, -900, 1700); V.mask.poly(pts).fill(0xffffff);

    Art.fakes = s.audits === 'open';
    for (const v of V.houses) {
      const h = v.h, key = h.rev + '|' + s.decrees.length + h.state + (h.dodge || '');
      if (key !== v.key) { v.key = key; Art.house(v.body, h, s.decrees); v.man.clear(); Art.peasant(v.man, h, 0, h.dodge === 'breath'); v.lab.visible = h.dodge === 'chicken'; v.lab.position.set(-92, -43); }
      const own = s.owned(h), near = Math.abs(h.x - cam - vw / 2) < vw / 2 + 260;
      v.c.visible = near; if (!near) continue;
      const upset = own && s.villages[h.v].unrest > 0.15;
      v.who.visible = h.state === 'ok'; v.man.y = -Math.abs(Math.sin(time * 3 + h.id)) * 2; v.man.x = upset ? Math.sin(time * 40 + h.id) * 1 : 0;
      const n = own && h.state === 'ok' ? Math.min(24, Math.floor((q && q.h === h ? h.purse - q.taken : h.purse) / 3)) : 0;
      if (n !== v.n) { v.n = n; v.coins.clear(); for (let i = 0; i < n; i++) v.coins.ellipse(-(i / 8 | 0) * 17, -(i % 8) * 6, 9, 5).fill(C.gold).stroke({ width: 2, color: 0x9a6510 }); }
      v.c.alpha = h.y > 500 && p.y < h.y - 6 && p.y > h.y - 125 && Math.abs(p.x - h.x) < 100 ? 0.55 : 1;
      if (h.items.chimney && (v.smoke -= dt) < 0) { v.smoke = 0.45; puff(h.x + 48, h.y - 162, { color: 0xfff4e6, alpha: 0.75 }, 7, -36, 1.4, 10); }
      if (h.dodge && Math.random() < dt * 0.35) { const x = h.x + (h.dodge === 'cow' ? 122 : h.dodge === 'chicken' ? -116 : 38), y = h.y - 72; const w = { cow: 'moo', chicken: 'woof?', beard: 'Itchy...', breath: 'mmmph', window: '', chimney: '' }[h.dodge]; if (w) float(w, x, y, 0xffffff, 18, 1.4); }
    }
    V.walls.forEach((w, i) => { const b = s.siege > i; if (b !== w.broken) { w.broken = b; Art.wall(w.g, b); } w.g.zIndex = 520; if (i === s.siege) w.g.x = X0 + (i + 1) * PITCH - 10 + (!s.unpaid && s.started && !s.marching ? Math.sin(time * 30) * 1.5 * s.progress : 0); });

    // army
    const fighting = s.started && !s.unpaid && !s.marching && s.phase === 'play', done = s.phase === 'king' || s.phase === 'won';
    V.army.forEach((a, i) => { const k = fighting ? Math.max(0, Math.sin(time * 5 + a.ph)) : 0; a.g.position.set(s.camp.x + a.ox + k * 16, s.camp.y + a.oy + 10); a.g.zIndex = a.g.y; const idle = s.unpaid || !s.started; a.g.rotation = idle ? -1.35 : s.marching || done ? Math.sin(time * 12 + i) * 0.07 : k * 0.18; if (idle) a.g.y += 4; });
    V.foes.forEach((f, i) => { f.visible = s.siege < 5; f.position.set(X0 + (s.siege + 1) * PITCH + 34 + (i % 2) * 24, 408 + i * 36 - (fighting ? Math.abs(Math.sin(time * 6 + i)) * 8 : 0)); f.zIndex = f.y; });
    V.general.position.set(s.camp.x - 96, s.camp.y + 34 - (chat || s.unpaid ? Math.abs(Math.sin(time * 7)) * 7 : 0)); V.general.zIndex = V.general.y;
    V.wagon.position.set(s.camp.x, s.camp.y); V.wagon.zIndex = s.camp.y; V.cata.position.set(s.camp.x - 20, 610); V.cata.zIndex = 610; V.arm.position.set(s.camp.x - 20, 566); V.arm.zIndex = 611;
    V.throw = (V.throw || 0) + (fighting ? dt : 0); V.arm.rotation = fighting && V.throw > 1.7 ? 1.7 : V.throw * 0.1;
    if (V.throw > 2) { V.throw = 0; const g = G(fx, g => Art.dot(g, 0, 0, 10, C.stone)); rocks.push({ g, x: s.camp.x - 30, y: 540, tx: X0 + (s.siege + 1) * PITCH - 6, ty: 420 + Math.random() * 120, t: 0 }); }
    const ch = Math.ceil(s.chest / 7); if (ch !== lastChest) { lastChest = ch; Art.wagon(V.wagon, s.chest); }
    const ld = p.load / 6 | 0; if (ld !== lastLoad) { lastLoad = ld; Art.cart(V.cart, p.load); }
    V.unpaid.visible = !!s.unpaid && s.phase === 'play'; V.unpaid.position.set(s.camp.x + 70, s.camp.y - 170 + Math.sin(time * 6) * 4);

    // you
    V.p.position.set(p.x, p.y); V.p.zIndex = p.y; V.man.scale.x = p.face; V.man.y = p.moving ? -Math.abs(Math.sin(time * 14)) * 7 : 0; V.man.rotation = p.moving ? Math.sin(time * 14) * 0.05 : 0; V.p.alpha = p.hurt > 0 && Math.sin(time * 40) > 0 ? 0.4 : 1;
    V.cart.position.set(s.cart.x, s.cart.y); V.cart.zIndex = s.cart.y - 1;

    // rebels
    for (const [r, g] of V.rebels) if (!s.rebels.includes(r)) { g.destroy(); V.rebels.delete(r); }
    for (const r of s.rebels) { let g = V.rebels.get(r); if (!g) { g = G(things, g => { Art.peasant(g, r.h, 3); Art.fork(g); }); V.rebels.set(r, g); } g.position.set(r.x, r.y - Math.abs(Math.sin(time * 13 + r.h.id)) * 8); g.zIndex = r.y; g.scale.x = r.dir || 1; }

    // squeezing: read the face
    V.face.visible = !!q;
    if (q) {
      const mood = q.t >= q.shake ? 3 : q.t > q.shake * 0.72 ? 2 : q.t > q.shake * 0.35 ? 1 : 0, x = q.king ? s.castleX : q.h.x + 38, y = q.king ? 280 : q.h.y - 158;
      const j = mood > 2 ? 9 : mood > 1 ? 2 : 0; V.face.position.set(x + (Math.random() - 0.5) * j, Math.max(125 - offY / scale, y) + (Math.random() - 0.5) * j);
      Art.face(V.faceBg, q.h, mood); V.faceMan.clear();
      if (q.king) { Art.king(V.faceMan, mood); V.faceMan.scale.set(1.3); V.faceMan.y = 90; } else { Art.peasant(V.faceMan, q.h, mood); V.faceMan.scale.set(2.5); V.faceMan.y = 100; }
      V.taken.text = teach && mood > 2 && squeezes <= 3 ? 'LET GO!' : '+' + Math.floor(q.taken); V.taken.scale.set(1 + q.f * 0.5);
      coinTick -= dt; if (coinTick <= 0) { coinTick = Math.max(0.035, 0.16 - q.f * 0.2); flyCoin(q.king ? s.castleX : q.h.x - 40, q.king ? 430 : q.h.y, cartAt, 0.4); Snd.coin(q.f); if (mood > 2) Snd.rattle(q.f); }
    }
    if (s.rf) { V.prompt.text = 'Refunding...'; }

    // prompt at the nearest door
    const h = s.nearHouse(), kn = s.nearKing(); V.ring.clear();
    if (h && !q) { V.ring.ellipse(h.door.x, h.door.y + 4, 46 + Math.sin(time * 6) * 2, 15).stroke({ width: 4, color: h.state === 'rebel' ? C.red : 0xffffff }); }
    V.prompt.visible = !!(h || kn) && !q && s.phase !== 'won';
    if (V.prompt.visible) {
      const touch = touchy;
      if (!s.rf) V.prompt.text = kn ? (touch ? 'Hold Tax: squeeze the king' : 'Hold Space: squeeze the king') : h.state === 'rebel' ? 'Hold ' + (touch ? 'Tax' : 'Space') + ': refund ' + s.refundCost(h) : (touch ? 'Hold Tax' : 'Hold Space') + ' (has ' + Math.floor(h.purse) + ')' + (s.audits !== 'locked' && s.decrees.length ? (touch ? '\nor Audit' : '\nF: audit') : '');
      V.prompt.position.set(kn ? s.castleX : h.door.x, kn ? 500 : h.door.y + 36);
    }
    // arrow: where to go when it matters
    const goal = s.phase !== 'play' ? null : s.audits === 'teach' ? s.lesson : tut < 2 && V.first ? V.first : null;
    V.point.visible = !!goal && !q; if (goal) V.point.position.set(goal.x, goal.y - 150 - Math.abs(Math.sin(time * 4)) * 14);
    let target = null; if (goal && Math.abs(goal.x - cam - vw / 2) > vw / 2 - 30) target = goal.x; else if (s.phase === 'king') target = s.castleX; else if ((p.load > 45 || tut === 2 && p.load >= 25 || s.unpaid && p.load > 5) && s.camp.x > cam + vw - 40) target = s.camp.x;
    const left = target !== null && target < cam; V.arrow.visible = !chat && target !== null && (left || target > cam + vw - 40); V.arrow.scale.x = left ? -1 : 1; if (V.arrow.visible) V.arrow.position.set(cam + (left ? 70 : vw - 70) + Math.sin(time * 7) * 8, ROAD - 10);
    world.setChildIndex(V.arrow, world.children.length - 1);

    // particles
    const step = (arr, f) => { for (let i = arr.length - 1; i >= 0; i--) if (f(arr[i])) arr.splice(i, 1); };
    step(coins, c => { c.t += dt; if (c.t < 0) return; c.g.visible = true; const k = Math.min(1, c.t / c.d), to = c.to(); c.g.position.set(c.x + (to.x - c.x) * k, c.y + (to.y - c.y) * k - Math.sin(k * 3.14) * c.h); c.g.scale.x = Math.cos(c.t * 16); if (k >= 1) { c.g.destroy(); return true; } });
    step(puffs, o => { o.life -= dt; o.vy += (o.grav || 0) * dt; o.g.x += o.vx * dt; o.g.y += o.vy * dt; o.g.alpha = Math.max(0, o.life / o.max); if (!o.grav) o.g.scale.set(1 + (1 - o.life / o.max) * 1.4); if (o.life <= 0) { o.g.destroy(); return true; } });
    step(floats, o => { o.life -= dt; o.t.y -= 34 * dt; o.t.alpha = Math.min(1, o.life * 3); if (o.life <= 0) { o.t.destroy(); return true; } });
    step(rocks, r => { r.t += dt * 1.1; r.g.position.set(r.x + (r.tx - r.x) * r.t, r.y + (r.ty - r.y) * r.t - Math.sin(r.t * 3.14) * 190); r.g.rotation += dt * 9; if (r.t >= 1) { burst(r.tx, r.ty, C.plank, 7); if (Math.abs(p.x - r.tx) < 900) Snd.boom(); r.g.destroy(); return true; } });
    if (running) hud(q);
  }
  function hud(q) {
    const s = sim, king = s.phase === 'king' || s.phase === 'won', w = T.wages[Math.min(4, s.siege)];
    $('loadN').textContent = Math.floor(s.p.load); $('loadT').textContent = s.p.load > 80 ? 'Cart is heavy' : 'In your cart';
    $('chest').classList.toggle('bad', !!s.unpaid && s.phase === 'play');
    if (king) { $('chestN').textContent = Math.floor(s.king.taken + (q ? q.taken : 0)) + ' / ' + s.king.need; $('chestT').textContent = 'Taken from the king'; $('chestBar').style.width = Math.min(100, s.king.taken / s.king.need * 100) + '%'; }
    else { $('chestN').textContent = Math.floor(s.chest); $('chestT').textContent = s.unpaid ? 'Army leaves in ' + Math.ceil(s.patience) + 's' : s.started ? 'Army paid for ' + Math.ceil(s.chest / w) + 's' : 'War chest'; $('chestBar').style.width = (s.unpaid ? s.patience / T.patience : Math.min(1, s.chest / w / 45)) * 100 + '%'; }
    const pos = (king ? 6 : s.siege + 1 + s.progress * 0.9) / 6 * 100; $('map').querySelector('u').style.width = pos + '%'; $('map').querySelector('em').style.left = Math.min(98, pos) + '%';
    // teaching, one line at a time
    $('hint').style.opacity = q || chat ? 0 : ''; $('bAudit').style.visibility = s.audits === 'locked' ? 'hidden' : '';
    if (hintLock > 0) return;
    if (tut === 0 && s.nearHouse()) tut = 1;
    const near = s.nearHouse(), dodger = near && near.dodge;
    hint(s.phase !== 'play' ? '' : tut === 0 ? 'WASD or the arrow keys walk. Go to the door under the arrow.' : tut === 1 ? 'Hold Space to tax. Coins pour faster the longer you hold. Let go when they start shaking!' : tut === 2 ? (s.p.load < 25 ? 'Good! Tax more houses until you have 25 coins. You have ' + Math.floor(s.p.load) + '. Red hats get angry fastest.' : 'That will do. Bring the coins to our war chest!') : s.audits === 'teach' ? (dodger ? 'This is the one. Press F to audit!' : 'Find the house under the arrow and press F at the door.') : '');
  }

  async function boot() {
    app = new PIXI.Application();
    await app.init({ resizeTo: window, antialias: true, background: 0xf2a65a, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, preference: 'webgl' });
    $('game').appendChild(app.canvas); world = new Container(); app.stage.addChild(world);
    await Promise.race([Promise.all(['700 20px Grenze', '500 20px Grenze'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    sim = new Sim(4); build();
    app.ticker.add(t => {
      const dt = Math.min(0.05, t.deltaMS / 1000); time += dt; if (!chat) hintLock -= dt;
      if (running && !chat) { sim.step(dt, input()); const ev = sim.ev; sim.ev = []; for (const e of ev) EV[e.type] && EV[e.type](e); }
      draw(dt); if (!running) hint('');
    });
  }
  boot().catch(e => { hint('The game could not start: ' + e.message); });
}
