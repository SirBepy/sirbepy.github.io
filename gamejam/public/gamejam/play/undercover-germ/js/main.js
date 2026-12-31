// Page: input, camera, drawing order, sound and menus.
{
  const $ = id => document.getElementById(id), cv = $('view'), c = cv.getContext('2d'), { NAMES, C } = Sim, T = Math.PI * 2;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, D = 1, Z = 1, g = null, map = null, mode = 'title', now = 0, last = 0, acc = 0, cam = { x: 0, y: 0 }, shake = 0, endT = 0, flow = null;
  let bubbles = [], bits = [], rings = [], specks = [], tip = '', tipT = 0, stolenOnce = false, tries = 0;
  const save = (() => { try { return JSON.parse(localStorage.getItem('undercover-germ') || '{}'); } catch { return {}; } })();
  save.done ||= [];
  const store = () => { try { localStorage.setItem('undercover-germ', JSON.stringify(save)); } catch { } };

  // ---- sound ----
  let ac = null, muted = !!save.muted, beat = 0;
  const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => { }); } catch { } };
  function tone(f, to, len, type = 'sine', vol = .12, wait = 0) {
    if (!ac || muted || ac.state !== 'running') return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  const label = () => $('mute').textContent = muted ? 'Sound off' : 'Sound on';
  const mute = () => { muted = save.muted = !muted; store(); label(); };

  // ---- input ----
  const keys = new Set(); let press = { steal: false, dash: false }, ptr = null;
  const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM') return void (e.repeat || mute());
    if (mode !== 'play') { if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) $('cgo').click(); return; }
    if (MOVE[e.code] || ['Space', 'KeyE', 'ShiftLeft', 'ShiftRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return; keys.add(e.code);
    if (e.code === 'Space' || e.code === 'KeyE') press.steal = true;
    if (e.code.startsWith('Shift')) press.dash = true;
    if (e.code === 'KeyR') start(g.index);
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  const letGo = () => { keys.clear(); ptr = null; press = { steal: false, dash: false }; };
  addEventListener('blur', () => { letGo(); if (mode === 'play') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const touchy = e => { if (e.pointerType === 'touch') document.body.classList.add('touch'); };
  addEventListener('pointerdown', touchy, true);
  cv.addEventListener('pointerdown', e => { wake(); if (mode !== 'play' || ptr) return; if (e.button === 2) { press.steal = true; return; } cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch { } ptr = { id: e.pointerId, touch: e.pointerType === 'touch', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => { if (ptr && e.pointerId === ptr.id) { ptr.x = e.clientX; ptr.y = e.clientY; } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (ptr && e.pointerId === ptr.id) ptr = null; });
  for (const n of ['steal', 'dash']) $(n).addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'play') press[n] = true; });
  function input() {
    let x = 0, y = 0; for (const k of keys) if (MOVE[k]) { x += MOVE[k][0]; y += MOVE[k][1]; }
    if (!x && !y && ptr) {
      const dx = ptr.touch ? ptr.x - ptr.x0 : ptr.x - ((g.p.x - cam.x) * Z + W / 2), dy = ptr.touch ? ptr.y - ptr.y0 : ptr.y - ((g.p.y - cam.y) * Z + H / 2), l = Math.hypot(dx, dy), full = ptr.touch ? 44 : 40;
      if (l > 9) { const s = Math.min(1, l / full) / l; x = dx * s; y = dy * s; }
    }
    const i = { x, y, ...press }; press = { steal: false, dash: false }; return i;
  }

  // ---- levels and menus ----
  function load(i) {
    g = Sim.create(i, 1 + (Math.random() * 1e6 | 0)); if (!map || map.i !== i) { map = Art.vessel(g); map.i = i; flow = Sim.field(g.m, g.exit.x, g.exit.y); }
    cam = { x: g.p.x, y: g.p.y }; bubbles = []; bits = []; rings = []; endT = 0; acc = 0; shake = 0; tipT = 0;
    specks = []; for (let k = 0; k < 400 && specks.length < 90; k++) { const x = Math.random() * g.L.w, y = Math.random() * g.L.h; if (g.m.sdf(x, y) > 6) specks.push({ x, y, s: 2 + Math.random() * 4, v: 14 + Math.random() * 16, a: Math.random() * 6 }); }
    $('coats').innerHTML = g.kinds.map(k => `<div class="coat" id="k-${k}"><canvas width="80" height="80"></canvas><b>${NAMES[k][0].toUpperCase() + NAMES[k].slice(1)}</b><div class="bar"><i></i></div><span>Wanted</span></div>`).join('');
    for (const k of g.kinds) { const x = $('k-' + k).querySelector('canvas').getContext('2d'); x.translate(40, 40); Art.coat(x, k, k === 'nerve' ? 21 : 26, 0); }
  }
  function start(i, fresh) {
    if (fresh) tries = 0; load(i); letGo(); mode = 'play'; save.at = i; store();
    $('title').hidden = $('card').hidden = true; $('hud').hidden = false; cv.focus({ preventScroll: true });
    if (!tries) say(`${g.L.name}. ${g.L.intro}`, i ? 5 : 2.4);
  }
  function card(h, p, a, fa, b, fb) { $('card').hidden = false; $('ch').textContent = h; $('cp').textContent = p; $('cgo').textContent = a; $('cgo').onclick = fa; $('cb').textContent = b; $('cb').onclick = fb; $('cgo').focus({ preventScroll: true }); }
  const resume = () => { $('card').hidden = true; mode = 'play'; letGo(); cv.focus({ preventScroll: true }); };
  function pause() { mode = 'pause'; card('Paused', `${g.L.name}, level ${g.index + 1} of ${LEVELS.length}\nR restarts the level, M switches the sound.`, 'Keep sneaking', resume, 'Main menu', title); }
  function title() {
    mode = 'title'; load(0); $('title').hidden = false; $('card').hidden = $('hud').hidden = true;
    $('levels').innerHTML = LEVELS.map((L, i) => `<button class="lv${save.done.includes(i) ? ' done' : ''}" data-i="${i}">${i + 1}. ${L.name.slice(4)[0].toUpperCase() + L.name.slice(5)}</button>`).join('');
    $('play').textContent = save.at ? 'Carry on' : 'Sneak in';
  }
  $('levels').onclick = e => { const b = e.target.closest('button'); if (b) { wake(); start(+b.dataset.i, true); } };
  $('play').onclick = () => { wake(); start(save.at || 0, true); };
  $('pause').onclick = () => { if (mode === 'play') pause(); }; $('mute').onclick = () => { wake(); mute(); cv.focus({ preventScroll: true }); };
  function won() {
    const i = g.index, end = i === LEVELS.length - 1; if (!save.done.includes(i)) save.done.push(i); save.at = end ? 0 : i + 1; store(); mode = 'card';
    const rank = !g.alarms ? 'Nobody suspected a thing.' : g.alarms < 3 ? 'A few of them will be writing reports.' : 'That was not very undercover.';
    const p = `${rank}\n${Math.round(g.time)} seconds, ${g.thefts} coats stolen, ${g.alarms} ${g.alarms === 1 ? 'alarm' : 'alarms'}.`;
    if (end) card('You took the heart', p, 'Play again', () => start(0, true), 'Main menu', title);
    else card(`Out of ${g.L.name.toLowerCase()}`, p, 'Next level', () => start(i + 1, true), 'Play it again', () => start(i, true));
  }

  // ---- things happening ----
  const pick = a => a[Math.random() * a.length | 0];
  const talk = (o, text, t = 1.7, hot) => { bubbles = bubbles.filter(b => b.o !== o); bubbles.push({ o, text, t, hot }); };
  const say = (s, t = 3.5) => { tip = s; tipT = t; };
  const burst = (x, y, col, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * T, v = 60 + Math.random() * 170; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .5 + Math.random() * .3, col, r: 2 + Math.random() * 4 }); } };
  const LINES = {
    greet: { red: ['Carry on, red cell.', 'Oxygen on time today?', 'Morning.'], platelet: ['Stay sharp, platelet.', 'Any leaks today?', 'Morning.'], nerve: ['You look tense.', 'Got a message for me?', 'Morning.'], fat: ['Big day?', 'Keeping warm?', 'Morning.'] },
    suspect: ['Have we met?', 'Are those legs?', 'Hold on a second…', 'Bit green, are you?'], alarm: ['Germ!', 'Stop right there!', 'Get it!'],
    fooled: ['Oh. As you were.', 'Not you. Sorry.', 'Where did it go?'], lost: ['It was right here…', 'Lost it.', 'Hm.'], witness: ['Where is your coat?', 'Someone robbed you?'], heard: ['What was that?', 'Who screamed?'],
    steal: ['My coat!', 'Hey!', 'I am naked!', 'Rude!'], ate: ['It is just a coat!', 'Empty!'],
  };
  function event(e) {
    const t = e.type;
    if (t === 'steal') { stolenOnce = true; burst(e.x, e.y, Art.FILL[e.coat][0], 16); rings.push({ x: e.x, y: e.y, t: 0, r: C.scream }); talk(e.c, pick(LINES.steal)); tone(260, 780, .12, 'triangle', .2); tone(900, 420, .22, 'square', .04, .07); shake = 5; }
    else if (t === 'dash') { burst(e.x, e.y, '#fff', 7); tone(500, 140, .16, 'sawtooth', .05); }
    else if (t === 'learned') { say(`They know your ${NAMES[e.coat]} coat now. Get out of sight and steal another kind.`, 4.5); tone(330, 330, .12, 'square', .06); tone(247, 247, .25, 'square', .06, .13); }
    else if (t === 'forgot') { say(`They can only remember ${g.slots === 1 ? 'one coat' : 'two coats'}. The ${NAMES[e.coat]} is safe again.`, 4.5); }
    else if (t === 'blocked') { if (tipT < .5) say(`This valve only opens for a ${NAMES[e.coat]}.`, 1.6); }
    else if (t === 'alarm') { talk(e.p, pick(LINES.alarm), 1.4, true); tone(520, 1040, .16, 'square', .08); tone(520, 1040, .16, 'square', .08, .18); shake = 8; say('Run. Break their line of sight, then change coat.', 3); }
    else if (t === 'caught') { shake = 14; endT = 1.5; tries++; const p = g.p; burst(p.x, p.y, '#5fc33b', 30); talk(e.p, pick(['Gotcha.', 'Tasty.', 'Case closed.']), 2); tone(300, 45, .5, 'sawtooth', .14); say(p.coat ? 'Caught. They knew that coat.' : 'Caught without a coat.', 1.5); }
    else if (t === 'won') { endT = .9; burst(g.p.x, g.p.y, '#5fc33b', 40); [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .15, i * .09)); }
    else if (t === 'notice') tone(700, 900, .08, 'square', .05);
    else if (t === 'greet') talk(e.p, pick(LINES.greet[e.coat]));
    else if (t === 'regrow') burst(e.x, e.y, '#fff', 5);
    else if (LINES[t]) { talk(e.p, pick(LINES[t]), 1.9); if (t === 'witness') say(`A white cell found your victim and is wary of ${NAMES[e.coat]} coats.`, 3); }
  }

  // ---- drawing ----
  function resize() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; Z = Math.min(1.7, Math.max(.62, Math.min(W / 820, H / 560))); if (W < 560) Z = Math.max(Z, .8); }
  addEventListener('resize', resize); resize();
  function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  const at = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
  function cone(q) {
    const hot = q.state === 'chase', pts = []; for (let i = 0; i <= 40; i++) { const a = q.face - C.half + i / 40 * C.half * 2; let d = 8; while (d < C.range) { const x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; if (g.m.sdf(x, y) < 1 || g.m.valves.some(v => Sim.inValve(v, x, y, 6))) { do d--; while (d > 8 && g.m.sdf(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d) < 0); break; } d += 7; } pts.push([q.x + Math.cos(a) * d, q.y + Math.sin(a) * d]); }
    c.beginPath(); c.moveTo(q.x, q.y); for (const p of pts) c.lineTo(...p); c.closePath();
    c.fillStyle = hot ? '#e0203a66' : q.alert > 0 || q.state === 'look' || q.state === 'search' || q.state === 'eat' ? '#ff9a1f66' : q.sees ? '#4a6be077' : '#5f86f04a'; c.fill();
    c.strokeStyle = hot ? '#e0203a' : '#3f5fd088'; c.lineWidth = 1.5; c.stroke();
    if (q.alert > 0 && !hot) { c.beginPath(); c.arc(q.x, q.y, 34, -T / 4, -T / 4 + T * Math.min(1, q.alert)); c.lineWidth = 6; c.strokeStyle = '#e0203a'; c.stroke(); }
  }
  function valve(v) {
    at(v.x, v.y, () => {
      c.rotate(Math.atan2(v.ny, v.nx)); const len = (v.w - 6) * (1 - v.open * .72), ok = g.p.coat === v.coat;
      for (const s of [-1, 1]) { const y0 = s * (v.w - 2), y1 = s * (v.w - 2 - len); for (const [lw, col] of [[24, Art.INK], [17, Art.FILL[v.coat][0]]]) { c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(v.open * 16, (y0 + y1) / 2, v.open * 22, y1); c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); } }
      c.rotate(-Math.atan2(v.ny, v.nx)); if (v.open < .5) { Art.dot(c, 0, 0, 25, Art.INK); Art.dot(c, 0, 0, 22, ok ? '#d9ffc4' : '#fff3e2'); Art.coat(c, v.coat, v.coat === 'nerve' ? 10 : 12, 0); }
    });
  }
  function bubble(b) {
    const o = b.o, y = o.y - 46; c.font = '800 14px Nunito, sans-serif'; const w = c.measureText(b.text).width + 20;
    c.globalAlpha = Math.min(1, b.t * 5); c.fillStyle = b.hot ? '#d42a45' : '#fff'; c.strokeStyle = Art.INK; c.lineWidth = 2;
    c.beginPath(); c.moveTo(o.x - 6, y + 2); c.lineTo(o.x, y + 13); c.lineTo(o.x + 6, y + 2); c.fill(); c.stroke(); rr(o.x - w / 2, y - 24, w, 27, 10); c.stroke(); c.fill();
    c.fillStyle = b.hot ? '#fff' : Art.INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.text, o.x, y - 10); c.globalAlpha = 1;
  }
  function world(dt) {
    const p = g.p, hunted = g.patrols.some(q => q.state === 'chase'), vw = W / Z / 2, vh = H / Z / 2;
    const want = (v, size, half) => size + 160 < half * 2 ? size / 2 : Math.max(half - 80, Math.min(size + 80 - half, v));
    const k = 1 - Math.exp(-dt * 7), tx = want(p.x + p.vx * .25, g.L.w, vw), ty = want(p.y + p.vy * .25, g.L.h, vh); if (g.time < .05 && !g.shot) { cam.x = tx; cam.y = ty; g.shot = 1; } cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    shake = Math.max(0, shake - dt * 28); const s = calm ? 0 : shake;
    c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#5a0c2c'; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-cam.x + Math.sin(now * 71) * s, -cam.y + Math.cos(now * 83) * s);
    c.drawImage(map, -map.pad, -map.pad);
    c.fillStyle = '#ffffff99'; for (const q of specks) {
      const t = Sim.downhill(g.m, flow, q.x, q.y); if (t && Math.hypot(q.x - g.exit.x, q.y - g.exit.y) > 40) { const a = Math.atan2(t[1] - q.y, t[0] - q.x); q.a += Sim.adiff(a, q.a) * Math.min(1, dt * 2); q.x += Math.cos(q.a) * q.v * dt; q.y += Math.sin(q.a) * q.v * dt; }
      if (g.m.sdf(q.x, q.y) < 4 || Math.hypot(q.x - g.exit.x, q.y - g.exit.y) <= 40) { for (let n = 0; n < 40; n++) { q.x = Math.random() * g.L.w; q.y = Math.random() * g.L.h; if (g.m.sdf(q.x, q.y) > 10) break; } }
      c.beginPath(); c.arc(q.x, q.y, q.s, 0, T); c.fill();
    }
    const end = g.index === LEVELS.length - 1;
    at(g.exit.x, g.exit.y, () => { if (end) Art.heart(c, 58, now); else { for (let i = 3; i > 0; i--) { c.beginPath(); c.arc(0, 0, i * 16 + Math.sin(now * 3 + i) * 2, 0, T); c.fillStyle = ['', '#5a0c2c', '#ad294c', '#ff8f86'][i]; c.fill(); } } });
    for (const q of g.patrols) cone(q);
    for (const v of g.m.valves) valve(v);
    for (const r of rings) { c.beginPath(); c.arc(r.x, r.y, r.r * (1 - (1 - r.t) ** 3), 0, T); c.lineWidth = 3; c.strokeStyle = `rgba(212,42,69,${.8 * (1 - r.t)})`; c.stroke(); r.t += dt * 1.6; } rings = rings.filter(r => r.t < 1);
    const shadow = (x, y, r) => { c.beginPath(); c.ellipse(x + 4, y + r * .8, r * .95, r * .5, 0, 0, T); c.fillStyle = '#b0503a55'; c.fill(); };
    for (const h of g.husks) at(h.x, h.y, () => { c.globalAlpha = Math.min(1, h.t) * .9; c.rotate(.5); c.scale(1.05, .8); Art.coat(c, h.coat, 15, 0); c.globalAlpha = 1; });
    for (const o of g.cells) { shadow(o.x, o.y, o.r); if (o === p.target && g.status === 'play') { c.beginPath(); c.arc(o.x, o.y, o.r + 11 + Math.sin(now * 8) * 2, 0, T); c.lineWidth = 4; c.strokeStyle = '#2f8a1f'; c.stroke(); } at(o.x, o.y, () => Art.cell(c, o.coat, o.r, now + o.hx + o.r, o.bare ? Math.atan2(p.y - o.y, p.x - o.x) : o.a, o.bare)); }
    if (g.status !== 'caught') { shadow(p.x, p.y, 14); if (g.crowd) { c.beginPath(); c.arc(p.x, p.y, 25, 0, T); c.setLineDash([5, 6]); c.lineDashOffset = -now * 14; c.lineWidth = 2.5; c.strokeStyle = '#2f8a1f'; c.stroke(); c.setLineDash([]); } at(p.x, p.y, () => { const sp = Math.hypot(p.vx, p.vy); if (p.dash) { const a = Math.atan2(p.vy, p.vx); c.rotate(a); c.scale(1.35, .75); c.rotate(-a); } Art.germ(c, p.coat, C.r + 1, now * (sp > 20 ? 1 : .3), Math.atan2(p.dy, p.dx), hunted); }); }
    for (const q of g.patrols) { shadow(q.x, q.y, 22); const e = g.by === q && g.status === 'caught' ? 1 + .3 * Math.abs(Math.sin(now * 9)) : 1; at(q.x, q.y, () => { c.scale(e, 2 - e); Art.cop(c, C.pr + 1, now + q.phase, q.sees ? Math.atan2(p.y - q.y, p.x - q.x) : q.face, q.state === 'chase' ? 'angry' : q.state !== 'walk' || q.alert > 0 || (q.sees && p.coat && g.known[p.coat] > .55) ? 'wary' : 'calm'); }); }
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; if (b.t > 0) Art.dot(c, b.x, b.y, b.r * Math.min(1, b.t * 3), b.col); } bits = bits.filter(b => b.t > 0);
    for (const b of bubbles) { b.t -= dt; if (b.t > 0) bubble(b); } bubbles = bubbles.filter(b => b.t > 0);
    // over the shoulder: which way is the exit
    c.setTransform(D, 0, 0, D, 0, 0); const ex = (g.exit.x - cam.x) * Z + W / 2, ey = (g.exit.y - cam.y) * Z + H / 2;
    if (ex < 0 || ey < 0 || ex > W || ey > H) { const t = Math.min((W / 2 - 34) / Math.abs(ex - W / 2 || 1), (H / 2 - 34) / Math.abs(ey - H / 2 || 1)); at(W / 2 + (ex - W / 2) * t, H / 2 + (ey - H / 2) * t, () => { Art.dot(c, 0, 0, 24, Art.INK); c.save(); c.rotate(Math.atan2(ey - H / 2, ex - W / 2)); c.beginPath(); c.moveTo(31, 0); c.lineTo(20, -11); c.lineTo(20, 11); c.fillStyle = Art.INK; c.fill(); c.restore(); Art.heart(c, 13, now); }); }
    if (hunted) { const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.hypot(W, H) * .55); v.addColorStop(0, '#e0203a00'); v.addColorStop(1, '#e0203a88'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
    if (ptr && ptr.touch) { c.beginPath(); c.arc(ptr.x0, ptr.y0, 44, 0, T); c.lineWidth = 4; c.strokeStyle = '#3a0a2277'; c.stroke(); const l = Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0) || 1, m = Math.min(44, l); Art.dot(c, ptr.x0 + (ptr.x - ptr.x0) / l * m, ptr.y0 + (ptr.y - ptr.y0) / l * m, 20, '#3a0a2299'); }
  }
  function poster() { // title picture
    c.setTransform(D, 0, 0, D, 0, 0); const t = now, narrow = W < 700, box = Math.max(170, $('title').firstElementChild.getBoundingClientRect().top - 16);
    const u = Math.min(W / (W < 700 ? 6 : 8), box / 4);
    c.fillStyle = '#8a1a3e'; c.fillRect(0, 0, W, H);
    const wave = (y, amp, col, sp) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y + Math.sin(x / u * .8 + sp) * amp); c.lineTo(W, H); c.fillStyle = col; c.fill(); };
    const top = Math.min(H * .07, box * .12), bot = box - box * .13;
    c.fillStyle = '#ad294c'; c.fillRect(0, 0, W, top + u * .2); wave(top - u * .1, u * .12, '#ff8f86', 1); wave(top + u * .12, u * .12, '#ffdcb9', 1);
    for (let i = 0; i < 16; i++) { const x = ((i * 237 + t * (12 + i % 4 * 6)) % (W + 80)) - 40; Art.dot(c, x, top + u * .6 + (i * 97 % 100) / 100 * (bot - top - u * .8), 3 + i % 4 * 2, '#ffffffaa'); }
    const cx = W * (narrow ? .74 : .72), gx = W * (narrow ? .24 : .36), y = (top + bot) / 2 + u * .25;
    c.beginPath(); c.moveTo(cx, y); c.lineTo(-20, y - u * 1.7); c.lineTo(-20, y + u * 1.7); c.closePath(); c.fillStyle = '#5f86f044'; c.fill();
    at(W * .52, y - u * .85, () => Art.cell(c, 'platelet', u * .36, t, 2.6)); at(W * (narrow ? .06 : .13), y + u * .5, () => Art.cell(c, 'red', u * .5, t + 2, .3)); at(W * .93, y - u * .75, () => Art.cell(c, 'nerve', u * .34, t, 3));
    at(gx, y + Math.sin(t * 2) * u * .04, () => Art.germ(c, 'red', u * .82, t * .4, -.2 + Math.sin(t) * .5)); at(cx, y, () => Art.cop(c, u * 1.12, t * .7, Math.PI, Math.sin(t * .5) > .2 ? 'wary' : 'calm'));
    wave(bot, u * .14, '#ff8f86', t * .15); wave(bot + u * .2, u * .14, '#ad294c', t * .15); wave(bot + u * .36, u * .08, '#7d1236', t * .15 + 1);
  }
  function hud() {
    for (const k of g.kinds) { const e = $('k-' + k); e.classList.toggle('on', g.p.coat === k); e.classList.toggle('wanted', g.wanted.includes(k)); e.querySelector('i').style.width = g.known[k] * 100 + '%'; }
    let s = tipT > 0 ? tip : ''; const act = document.body.classList.contains('touch') ? 'Tap Steal' : 'Press Space';
    if (!s && !stolenOnce && g.time > .5) s = g.p.target ? `${act} to take this coat.` : 'You are naked. Get next to a cell to steal its coat.';
    else if (!s && g.p.target && !g.p.coat) s = `${act} to take this coat.`;
    else if (!s && g.crowd && g.watched) s = 'Blending in with your own kind. They learn much slower.';
    if ($('tip').textContent !== s && s) $('tip').textContent = s; $('tip').style.opacity = s ? 1 : 0;
  }
  function frame(ms) {
    requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, Math.max(0, t - last)); last = t; now += dt;
    $('pads').hidden = mode !== 'play';
    if (mode === 'title') { $('tip').style.opacity = 0; return poster(); }
    const live = mode === 'play';
    if (live) {
      tipT -= dt; acc += dt;
      while (acc >= 1 / 60) { acc -= 1 / 60; Sim.step(g, input(), 1 / 60); const ev = g.events.splice(0); for (const e of ev) event(e); if (g.status !== 'play') { acc = 0; break; } }
      if (endT > 0 && g.status !== 'play' && (endT -= dt) <= 0) { if (g.status === 'won') won(); else start(g.index); }
      beat -= dt; if (beat < 0) { const h = g.patrols.some(q => q.state === 'chase'); beat = h ? .42 : g.watched ? .75 : 1.15; tone(70, 42, .14, 'sine', .22); tone(60, 38, .14, 'sine', .15, .16); }
    }
    world(live ? dt : 0); hud();
  }
  if (matchMedia('(pointer: coarse)').matches) { document.body.classList.add('touch'); $('keys').textContent = 'Drag anywhere to move. Tap Steal next to a cell to take its coat, Dash for a burst of speed.'; }
  label(); globalThis.GAME = { get g() { return g; }, get mode() { return mode; }, start, input };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ level: mode === 'title' ? -1 : g.index }));
  const boot = d => { title(); if (d && d.level >= 0 && LEVELS[d.level]) { start(d.level, true); pause(); } requestAnimationFrame(frame); };
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
