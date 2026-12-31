// Last White Cell: input, screens and the loop.
{
  const $ = (id) => document.getElementById(id);
  const store = { get(k) { try { return localStorage.getItem('lwc-' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('lwc-' + k, v); } catch (e) {} } };
  const stage = $('stage'), cv = $('game');
  let mode = 'title', s, touch = matchMedia('(pointer: coarse)').matches, best = +store.get('best') || 0;
  const held = new Set(), mouse = { x: 0, y: 0, live: false, down: false };
  const stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  let wantLunge = 0, wantBurst = 0, lungeAt = null, usingKeys = false, acc = 0, lastT = 0, clock = 0, endAt = 0, slow = 0;

  const ICON = { snd: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>', pause: '<path d="M8 5v14M16 5v14"/>' };
  const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  $('pause').innerHTML = svg(ICON.pause);
  function setSound(v) { Sound.set(v); $('mute').innerHTML = svg(v ? ICON.snd : ICON.mute); $('mute').setAttribute('aria-label', v ? 'Sound on' : 'Sound off'); store.set('sound', v ? '1' : '0'); }
  setSound(store.get('sound') !== '0');

  const ORDER = [['bulk', 'coc'], ['tail', 'zoo'], ['thorn', 'spk'], ['clone', 'bud'], ['spit', 'spt']];
  $('traits').innerHTML = ORDER.map(([t]) => `<div id="t-${t}"><canvas></canvas><b>${Sim.TRAITS[t].name}</b><span><i><u></u></i><i><u></u></i><i><u></u></i></span></div>`).join('');
  for (const [t, k] of ORDER) Draw.icon($('t-' + t).querySelector('canvas'), k);

  function setTouch(v) {
    touch = v; document.body.classList.toggle('touch', v);
    $('touch').hidden = !(v && mode === 'play');
    $('keys').innerHTML = (v ? [['Drag', 'to move, anywhere on screen'], ['Lunge', 'to eat spiky germs safely'], ['Burst', 'to blow off your frenzy']]
      : [['Mouse', 'to move, or use WASD'], ['Click', 'to lunge and eat spiky germs (or Shift)'], ['Space', 'to burst and blow off your frenzy']]).map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  }
  const aspect = () => Math.max(1, stage.clientWidth) / Math.max(1, stage.clientHeight);
  function fit() { if (!s) return; Sim.resize(s, aspect()); Draw.fit(s, stage.clientWidth, stage.clientHeight); }
  const ro = new ResizeObserver(fit); ro.observe(stage);

  function fresh() { s = Sim.create(aspect(), (Math.random() * 1e9) | 0); Draw.clear(); fit(); }
  // The title screen shows a bot already deep into a run.
  function demo() { do { s = Sim.create(aspect(), (Math.random() * 1e9) | 0); while (s.t < 58 && !s.over) { Sim.step(s, 1 / 60, Sim.bot(s, 1)); s.ev.length = 0; } } while (s.over); Draw.clear(); fit(); }
  function show(m) {
    mode = m;
    $('title').hidden = m !== 'title'; $('end').hidden = m !== 'end'; $('paused').hidden = m !== 'pause';
    $('touch').hidden = !(touch && m === 'play'); $('pause').style.visibility = m === 'play' ? '' : 'hidden';
    document.body.classList.toggle('playing', m === 'play');
    if (m !== 'play') { $('hint').className = ''; held.clear(); mouse.down = false; stick.id = null; }
  }
  function play() {
    Sound.start(); fresh(); show('play'); seen.clear(); hintT = 0; wantLunge = wantBurst = 0; slow = 0; mouse.live = false; $('banner').className = '';
    if (document.activeElement) document.activeElement.blur();
    say('First cut', 'Eat the green ones');
  }
  function pause() { if (mode === 'play') { show('pause'); $('resume').focus(); } }
  function resume() { Sound.start(); show('play'); $('resume').blur(); lastT = 0; }
  function finish() {
    const won = s.won, isBest = s.score > best;
    if (isBest) { best = s.score; store.set('best', best); }
    $('endh').textContent = won ? 'The wound is closed' : s.endless ? 'The body gave out' : 'The body is lost';
    $('endp').textContent = won ? `The superbug is dead and ${s.reds.length} red ${s.reds.length === 1 ? 'cell' : 'cells'} made it.` + (s.friendly ? ` You ate ${s.friendly} of them yourself.` : ' You never ate a single one.')
      : s.friendly > 5 ? `Germs did some of it. You ate ${s.friendly} red cells yourself. Burst before the ring fills.`
        : s.friendly ? `The germs got the last red cell. You ate ${s.friendly} yourself.` : 'The germs got the last red cell. Eat the ones that are latched on first.';
    $('stats').innerHTML = [['Score', s.score.toLocaleString()], [isBest ? 'New best' : 'Best', best.toLocaleString()], ['Wave reached', s.wave + 1], ['Germs eaten', s.eaten]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('more').hidden = !won; show('end'); endAt = performance.now();
  }
  function keepGoing() { if (performance.now() - endAt < 600) return; s.won = false; s.endless = true; s.queue = []; s.waveT = 99; Sound.start(); show('play'); lastT = 0; say('Endless', 'The wound tears open again'); }

  let bannerT = 0, hintT = 0; const seen = new Set();
  function say(a, b, len) { $('banner').textContent = a; if (b) { const e = document.createElement('small'); e.textContent = b; $('banner').append(e); } $('banner').className = 'on'; bannerT = len || 2.2; }
  function hint(id, text, len) { if (seen.has(id)) return; seen.add(id); $('hint').textContent = text; $('hint').className = 'on'; hintT = len || 5; }

  function ui(dt) {
    const n = s.reds.length, p = s.p, m = Sim.mult(s);
    set('nred', n); $('redbar').style.width = Math.min(100, (n / Sim.MAX_REDS) * 100) + '%'; $('reds').classList.toggle('low', n <= 6);
    set('score', s.score.toLocaleString()); set('mult', 'x' + m); $('mult').className = m > 1 ? 'hot' : '';
    set('wave', s.endless || s.wave > 5 ? `Wave ${s.wave + 1}` : `Wave ${s.wave + 1} of 6`);
    for (const [t] of ORDER) {
      const el = $('t-' + t), L = s.lv[t], need = Sim.TRAITS[t].need; el.classList.toggle('has', L > 0);
      el.querySelectorAll('u').forEach((u, i) => { const lo = i ? need[i - 1] : 0; u.style.width = Math.max(0, Math.min(1, (s.eats[t] - lo) / (need[i] - lo))) * 100 + '%'; });
    }
    $('tburst').className = p.bers > 0 || p.frenzy < 25 ? 'off' : p.frenzy > 65 ? 'now' : '';
    if (bannerT > 0 && (bannerT -= dt) <= 0) $('banner').className = '';
    if (hintT > 0 && (hintT -= dt) <= 0) $('hint').className = '';
    if (mode !== 'play') return;
    if (s.t > 0.4 && s.eaten === 0) hint('move', touch ? 'Drag anywhere to move. Touch germs to eat them.' : 'Move the mouse. Touch germs to eat them.', 6);
    if (s.t > 9) hint('lunge', touch ? 'Tap Lunge to pounce.' : 'Click to pounce.', 4);
    if (p.frenzy > 60 && p.bers <= 0) hint('burst', touch ? 'Your ring is filling up. Tap Burst to blast germs and calm down.' : 'Your ring is filling up. Press Space to blast germs and calm down.', 6);
    if (hintT <= 0) {
      if (s.germs.some((g) => g.k === 'spk')) hint('spk', 'Purple spiky ones sting. Lunge into them.');
      else if (s.germs.some((g) => g.k === 'spl')) hint('spl', 'Blue clumps split in three. Eat the pieces.');
      else if (s.germs.some((g) => g.k === 'spt')) hint('spt', 'Teal ones spit from afar. Chase them down.');
    }
  }
  const cache = {}; function set(id, v) { v = String(v); if (cache[id] !== v) { cache[id] = v; $(id).textContent = v; } }

  function react() {
    for (const e of s.ev) {
      if (e.e === 'trait') { const T = Sim.TRAITS[e.t], el = $('t-' + e.t); say(`${T.name} ${e.L > 1 ? 'level ' + e.L : 'stolen'}`, T.does[e.L - 1], 1.8); el.classList.remove('got'); void el.offsetWidth; el.classList.add('got'); }
      else if (e.e === 'wave') say(`Wave ${e.n}`, e.n === 3 || e.n === 5 ? 'Another wound opens' : e.add ? `${e.add} fresh red cells arrive` : '');
      else if (e.e === 'berserk') say('Berserk', 'You are eating the body. Steer away from red cells!', 3);
      else if (e.e === 'bosscome') say('Superbug', 'Lunge into it, and dodge when it turns red', 3.2);
      else if (e.e === 'win' || e.e === 'lose') slow = 1.3;
    }
  }

  function input() {
    const p = s.p, o = { mx: 0, my: 0 }, k = (a, b) => held.has(a) || held.has(b);
    const kx = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0), ky = (k('KeyS', 'ArrowDown') ? 1 : 0) - (k('KeyW', 'ArrowUp') ? 1 : 0);
    if (kx || ky) { const d = Math.hypot(kx, ky); o.mx = kx / d; o.my = ky / d; }
    else if (stick.id !== null) { o.mx = (stick.x - stick.x0) / 42; o.my = (stick.y - stick.y0) / 42; }
    else if (mouse.live && !usingKeys) { const q = Draw.scale(), dx = mouse.x / q - p.x, dy = mouse.y / q - p.y, d = Math.hypot(dx, dy); if (d > 6) { const v = Math.min(1, d / 70); o.mx = (dx / d) * v; o.my = (dy / d) * v; } }
    if (wantLunge > 0) {
      o.lunge = true;
      if (lungeAt) { const q = Draw.scale(); o.lx = lungeAt.x / q - p.x; o.ly = lungeAt.y / q - p.y; } else if (o.mx || o.my) { o.lx = o.mx; o.ly = o.my; }
    }
    if (wantBurst > 0) o.burst = true;
    return o;
  }
  const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  // Remember presses briefly, so a click just before the cooldown ends still counts.
  const lunge = (at) => { wantLunge = 0.18; lungeAt = at || null; }, burst = () => { wantBurst = 0.15; };

  cv.addEventListener('pointerdown', (e) => {
    if (mode !== 'play') return;
    e.preventDefault(); const q = local(e);
    if (e.pointerType === 'mouse') { if (touch) setTouch(false); mouse.x = q.x; mouse.y = q.y; mouse.live = true; if (e.button === 2) burst(); else if (e.button === 0) lunge(q); return; }
    if (!touch) setTouch(true);
    if (stick.id === null) { stick.id = e.pointerId; stick.x0 = stick.x = q.x; stick.y0 = stick.y = q.y; try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
  });
  cv.addEventListener('pointermove', (e) => {
    const q = local(e);
    if (e.pointerType === 'mouse') { if (Math.hypot(q.x - mouse.x, q.y - mouse.y) > 3) usingKeys = false; mouse.x = q.x; mouse.y = q.y; mouse.live = true; return; }
    if (e.pointerId !== stick.id) return;
    stick.x = q.x; stick.y = q.y;
    const dx = stick.x - stick.x0, dy = stick.y - stick.y0, d = Math.hypot(dx, dy);
    if (d > 56) { stick.x0 = stick.x - (dx / d) * 56; stick.y0 = stick.y - (dy / d) * 56; }
  });
  const lift = (e) => { if (e.pointerId === stick.id) stick.id = null; };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  addEventListener('contextmenu', (e) => { if (mode === 'play') e.preventDefault(); });
  $('tlunge').addEventListener('pointerdown', (e) => { e.preventDefault(); lunge(); });
  $('tburst').addEventListener('pointerdown', (e) => { e.preventDefault(); burst(); });
  $('touch').addEventListener('click', (e) => { if (e.detail === 0) (e.target.id === 'tlunge' ? lunge : burst)(); });

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const c = e.code;
    if (c === 'KeyM' && !e.repeat) { setSound(!Sound.on()); return; }
    if ((c === 'KeyP' || c === 'Escape') && !e.repeat) { if (mode === 'play') pause(); else if (mode === 'pause') resume(); return; }
    if (mode !== 'play') return;
    if (/^(Key[WASD]|Arrow)/.test(c)) { held.add(c); usingKeys = true; e.preventDefault(); }
    else if (c === 'Space') { e.preventDefault(); if (!e.repeat) burst(); }
    else if (/^Shift/.test(c) || c === 'KeyJ') { if (!e.repeat) lunge(); }
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => { held.clear(); pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  $('play').onclick = play; $('again').onclick = () => { if (performance.now() - endAt > 600) play(); }; $('more').onclick = keepGoing;
  $('resume').onclick = resume; $('pause').onclick = pause; $('mute').onclick = () => { Sound.start(); setSound(!Sound.on()); $('mute').blur(); };

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
    if (mode === 'pause') return;
    clock += dt; acc = Math.min(0.1, acc + dt);
    const live = mode === 'play';
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      if (mode === 'title') { Sim.step(s, 1 / 60, Sim.bot(s, 1)); if (s.over || s.won || s.t > 105) demo(); }
      else if (live) Sim.step(s, 1 / 60, input());
      if (live) {
        if (s.p.lunge > 0.2) wantLunge = 0; if (s.p.bcd > 1.15) wantBurst = 0;
        wantLunge -= 1 / 60; wantBurst -= 1 / 60;
        react(); Sound.events(s.ev, s.t);
      }
      Draw.events(s); s.ev.length = 0;
    }
    if (live) { Sound.heart(dt, s.p.bers > 0 ? 1 : s.p.frenzy / 100); if (slow > 0 && (slow -= dt) <= 0) finish(); }
    const i = live && !touch && !usingKeys && mouse.live ? input() : null, d = i ? Math.hypot(i.mx, i.my) : 0;
    Draw.frame(s, clock, dt, d > 0.2 ? [i.mx / d, i.my / d] : null);
    ui(dt);
  }
  Draw.init(cv); setTouch(touch); demo(); show('title');
  requestAnimationFrame(loop);
}
