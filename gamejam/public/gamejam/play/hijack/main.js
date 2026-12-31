// Input, menus, hints and the main loop.
{
  const $ = id => document.getElementById(id), hud = $('hud'), card = $('card');
  let S, mode = 'title', stage = 0, attempt = 0, total = 0, taken = 0, t = 0, acc = 0, last = 0, hint = '', tick = 0, overT = 0, demoRest = 0, shown = {};
  const keys = new Set(), aim = { x: 1, y: 0 }, mouse = { x: 0, y: 0, on: false, down: false }, stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
  let wantBurst = 0, touch = matchMedia('(pointer: coarse)').matches, tfire = false;

  const HELP = () => touch
    ? [['Left thumb', 'Move and aim'], ['Use', "The cell's ability"], ['Burst', 'Blow up and leap on']]
    : [['WASD', 'Move'], ['Mouse, click', "Aim, use the cell's ability"], ['Space', 'Burst out and leap at the cursor']];
  const TIPS = {
    red: 'Red blood cell. Click to ram. Ram a white cell and you can steal it.', platelet: 'Platelet. Click to throw a sticky clot.',
    muscle: 'Muscle cell. Click to flex and blast everything back.', nerve: 'Nerve cell. Click for chain lightning.', white: 'White blood cell. They think you are one of them. Click to eat them.',
  };
  function show(h, text, btn, help) {
    $('title').textContent = h; $('text').textContent = text; $('go').textContent = btn; $('keys').hidden = !help;
    if (help) $('keys').replaceChildren(...HELP().map(([a, b]) => { const li = document.createElement('li'), k = document.createElement('b'); k.textContent = a; li.append(k, b); return li; }));
    card.hidden = false; hud.hidden = true; $('pause').hidden = true; $('touch').hidden = true;
  }
  function load(n) { stage = n; S = Sim.create(n, 1 + Math.floor(Math.random() * 1e6)); Draw.stage(S); }
  function begin(n) {
    load(n); mode = 'play'; overT = 0; wantBurst = 0; mouse.down = tfire = false; resume();
    say(n === 0 && !attempt ? 'Get inside that cell. Out here you die.' : ['', 'The lung breathes, and everything drifts with it.', 'Every heartbeat throws you outward.'][n] || '', 3);
  }
  function resume() { mode = 'play'; card.hidden = true; hud.hidden = false; $('pause').hidden = false; $('touch').hidden = !touch; document.body.classList.toggle('touch', touch); $('go').blur(); last = performance.now(); acc = 0; }
  function pause() { if (mode !== 'play' || S.over) return; mode = 'pause'; keys.clear(); mouse.down = tfire = false; stick.id = null; stick.dx = stick.dy = 0; show('Paused', 'The immune system is waiting politely.', 'Keep going', true); }
  let hintT = 0; function say(s, d) { hint = s; hintT = d; $('hint').textContent = s; }
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function go() {
    Sound.start();
    if (mode === 'title') { attempt = total = taken = 0; shown = {}; begin(0); }
    else if (mode === 'pause') resume();
    else if (mode === 'dead') { attempt++; begin(stage); }
    else if (mode === 'clear') { attempt = 0; begin(stage + 1); }
    else if (mode === 'won') { attempt = total = taken = 0; begin(0); }
  }
  function finish() {
    total += S.t; taken += S.taken;
    if (S.over === 'dead') { mode = 'dead'; show('You dried up', `You reached ${Math.floor(S.meter)}% of ${S.def.name.toLowerCase()} and wore ${S.taken} ${S.taken === 1 ? 'cell' : 'cells'}. ${S.bursts < 3 ? 'Leap toward another cell before you burst.' : 'Burst near other cells: the blast infects them too.'}`, 'Try again', false); }
    else if (stage < 2) { mode = 'clear'; show(`${S.def.name} is yours`, `${S.taken} cells worn in ${clock(S.t)}, with a best chain of ${S.best}. Next: ${Sim.STAGES[stage + 1].name.toLowerCase()}, with new cells to wear and a tougher welcome.`, 'Go deeper', false); }
    else {
      let best = 0; try { best = +localStorage.getItem('hijack-best') || 0; if (!best || total < best) localStorage.setItem('hijack-best', total); } catch {}
      mode = 'won'; show('Total infection', `The whole body is yours. It took ${clock(total)} and ${taken} cells.${best ? total < best ? ' That is your new best time.' : ` Your best time is ${clock(best)}.` : ''}`, 'Infect someone else', false);
    }
  }

  function input() {
    let mx = 0, my = 0; const k = c => keys.has(c);
    if (k('KeyA') || k('ArrowLeft')) mx--; if (k('KeyD') || k('ArrowRight')) mx++; if (k('KeyW') || k('ArrowUp')) my--; if (k('KeyS') || k('ArrowDown')) my++;
    if (stick.id !== null) { mx = stick.dx; my = stick.dy; }
    if (mouse.on) { const v = Draw.view; aim.x = v.cx + (mouse.x - innerWidth / 2) / v.zoom - S.p.x; aim.y = v.cy + (mouse.y - innerHeight / 2) / v.zoom - S.p.y; }
    else if (Math.hypot(mx, my) > .2) { aim.x = mx; aim.y = my; }
    return { mx, my, ax: aim.x, ay: aim.y, fire: mouse.down || tfire || k('KeyE') || k('KeyJ'), burst: wantBurst > 0 };
  }

  function hints(e) {
    if (e.t === 'enter' && !shown[e.k]) { shown[e.k] = 1; say(TIPS[e.k].replace('Click', touch ? 'Tap Use' : 'Click'), 4.5); }
    if (e.t === 'exit') say(S.def.beat ? 'The heart is open. Get in there!' : 'A vessel is open. Follow the arrow!', 6);
    if (e.t === 'stick' && !shown.stick) { shown.stick = 1; say('Antibodies cling and drain your host. Shake them off or burst.', 4); }
    if (e.t === 'burst' && e.r < .5 && shown.early !== 2) { shown.early = (shown.early || 0) + 1; say('Riper cells make bigger bursts. Wait for the ring to fill.', 3.5); }
    if (e.t === 'burst' && e.forced && !shown.forced) { shown.forced = 1; say('Overripe! Burst just before the ring closes.', 3.5); }
    if (e.t === 'aim' && !shown.aim) { shown.aim = 1; say('Killer T cell: step off the red line.', 3); }
  }

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    const live = mode === 'play', demo = mode === 'title'; if (mode !== 'pause') t += dt;
    if (live || demo) {
      acc += dt; let n = 0;
      while (acc >= 1 / 60 && n++ < 6) {
        acc -= 1 / 60;
        if (!S.over) { Sim.step(S, 1 / 60, demo ? Sim.bot(S, .9) : input()); if (wantBurst > 0) wantBurst = S.ev.some(e => e.t === 'burst') ? 0 : wantBurst - 1 / 60; }
        for (const e of S.ev) { Draw.event(e, S); if (live) { Sound.ev(e); hints(e); } } S.ev.length = 0;
      }
      if (acc > .2) acc = 0;
      if (demo && S.over && (demoRest += dt) > 1.5) { demoRest = 0; load((stage + 1) % 3); }
      if (live && S.over && (overT += dt) > .8) finish();
    }
    Draw.frame(S, mode === 'pause' ? 0 : dt, t, live);
    if (live) {
      const p = S.p, pc = Math.floor(S.meter); $('fill').style.transform = `scaleX(${S.meter / 100})`; $('place').textContent = S.def.name; $('pct').textContent = S.exit ? 'Way in open' : pc + '% infected';
      $('chain').textContent = S.chain > 1 ? `Chain ${S.chain}, x${Sim.mult(S)}` : '';
      if (hintT > 0 && (hintT -= dt) <= 0) say('', 0);
      if (p.host && p.host.ripe > .75 && hintT <= 0 && S.bursts < 2 && !stage) say(touch ? 'Ripe! Tap Burst to leap on.' : 'Ripe! Press Space to burst and leap at the cursor.', 1.5);
      if (!p.host && !S.over) { tick -= dt; if (tick <= 0) { tick = .22 + .4 * p.life / S.LIFE; Sound.ev({ t: 'tick' }); } }
    }
  }

  const block = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM' && !e.repeat) return void mute();
    if (mode === 'play') {
      if (block.has(e.code)) e.preventDefault(); if (e.repeat) return;
      if (e.code === 'Escape' || e.code === 'KeyP') return pause();
      keys.add(e.code); if (e.code === 'Space') wantBurst = .18;
    } else if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP'))) && !(e.target.closest && e.target.closest('#tools'))) { e.preventDefault(); go(); }
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (block.has(e.code) && !(e.target.closest && e.target.closest('#tools'))) e.preventDefault(); });
  const view = $('view');
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; }
    else if (e.pointerId === stick.id) { let dx = (e.clientX - stick.x) / 52, dy = (e.clientY - stick.y) / 52; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } stick.dx = dx; stick.dy = dy; }
  });
  view.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 0) mouse.down = true; else if (e.button === 2) wantBurst = .18; return; }
    e.preventDefault(); useTouch(); if (stick.id === null) Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
  });
  const up = e => { if (e.pointerType === 'mouse') { if (e.button === 0) mouse.down = false; } else if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function useTouch() { mouse.on = false; if (touch) return; touch = true; if (mode === 'play') resume(); }
  $('tfire').addEventListener('pointerdown', e => { e.preventDefault(); tfire = true; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('tfire').addEventListener(n, () => { tfire = false; });
  $('tburst').addEventListener('pointerdown', e => { e.preventDefault(); wantBurst = .18; });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', pause); document.addEventListener('visibilitychange', () => document.hidden && pause());
  function mute() { $('mute').textContent = Sound.toggle() ? 'Sound off' : 'Sound on'; }
  $('mute').addEventListener('click', () => { mute(); $('mute').blur(); }); $('pause').addEventListener('click', pause);
  $('go').addEventListener('click', e => { if (e.pointerType === 'touch') touch = true; go(); });

  function start(d) { // d: what an open page keeps when a new version is published
    load(d && d.stage || 0); show('Hijack', $('text').textContent, d && d.stage ? 'Continue in ' + S.def.name.toLowerCase() : 'Infect someone', true);
    if (d && d.stage) { const n = d.stage; stage = n - 1; total = d.total; taken = d.taken; mode = 'clear'; }
    requestAnimationFrame(frame);
  }
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ stage: mode === 'clear' ? stage + 1 : mode === 'title' || mode === 'won' ? 0 : stage, total, taken }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
  window.__hijack = { get S() { return S; }, get mode() { return mode; }, begin }; // used by the browser test
}
