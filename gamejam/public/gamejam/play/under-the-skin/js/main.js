/* Screens, input and narration. */
(function () {
  const U = globalThis.UTS, T = U.TUNE, $ = (id) => document.getElementById(id);
  const S = U.sound, KEY = 'under-the-skin-1';
  const save = { scheme: 'orders', muts: [], log: [], won: [], sound: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private window: play on */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
  S.on = save.sound;

  const R = new U.Renderer($('board'));
  let sim = null, ai = null, level = 0, paused = false, screen = 'home', frac = 1;
  let drag = null, hover = null, sel = new Set(), picked = null, snacking = false, mouse = { x: 0, y: 0 };
  let acc = 0, last = 0, seen = 0, mood = 'idle', moodEnd = 0, sayEnd = 0, sayRank = 0, clock = 0, rested = 0, cutsSeen = [];
  const name = (id) => sim.nodes[id].name;
  const list = (ids) => ids.map(name).join(ids.length === 2 ? ' and ' : ', ');
  const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

  /* ---------- narration ---------- */
  function say(text, face, rank = 1, dur = 2.6) {
    if (clock < sayEnd && rank < sayRank) return;
    $('say').textContent = text; sayEnd = clock + dur; sayRank = rank;
    if (face) { mood = face; moodEnd = clock + Math.min(dur, 1.8); }
  }
  const tell = {
    order(e) { R.add('route', e.fac ? 1.7 : 0.7, { fac: e.fac, dst: e.dst, paths: e.routes.map((r) => r.path) }); if (!e.fac) S.play('send'); },
    grow(e) { if (e.fac) R.add('route', 1.2, { fac: 1, dst: e.b, paths: [[e.a, e.b]] }); else S.play('send'); },
    capture(e) {
      R.add('burst', 0.9, { id: e.id, fac: e.to });
      if (sim.nodes[e.id].core != null && e.to < 2) {
        if (e.to === 0 && e.from === 1) { S.play('got'); return say('We are in the Jelly Core! Hold it!', 'happy', 5); }
        if (e.to === 1 && e.from === 0) { S.play('lost'); return say('They are in Home Base! Take it back!', 'gasp', 5); }
        return say(e.to ? 'They have their core back.' : 'Home Base is ours again!', e.to ? 'worried' : 'happy', 5);
      }
      if (e.to === 0) { S.play('got'); say(`${name(e.id)} is ours!`, 'happy', 1); }
      else if (e.from === 0) { S.play('lost'); say(`Ouch, we lost ${name(e.id)}.`, 'ouch', 2); }
      if (e.to === 2) say(`The Lunch Bunch sat down on ${name(e.id)}.`, 'gasp', 2);
    },
    hit(e) { if (e.n > 1) R.add('text', 0.9, { id: e.id, text: '-' + e.n, bg: '#ffd7df' }); },
    reinforce(e) { if (e.n > 1) R.add('text', 0.8, { id: e.id, text: '+' + e.n }); },
    cut(e) {
      for (const id of e.ids) R.add('text', 1.8, { id, text: 'cut off' });
      if (e.at != null) { R.add('text', 2, { id: e.at, text: 'Snip!', size: 24, bg: '#fff' }); if (e.to !== e.fac && e.to < 2) cutsSeen.push({ ...e }); }
      S.play('snip');
      const what = count(e.ids.length, 'island');
      if (e.fac) say(`Snip! ${what} went quiet: ${list(e.ids)}.`, 'win', 4, 3.4);
      else say(`${list(e.ids)} ${e.ids.length === 1 ? 'is' : 'are'} cut off and not producing.`, 'gasp', 4, 3.4);
    },
    reconnect(e) { for (const id of e.ids) R.add('text', 1.2, { id, text: 'back on' }); if (!e.fac) { S.play('back'); say(`${list(e.ids)} ${e.ids.length === 1 ? 'is' : 'are'} back on.`, 'happy', 3); } },
    snap(e) { S.play('snap'); say(`The link from ${name(e.a)} to ${name(e.b)} snapped.`, 'gasp', 2); },
    tickle() { S.play('tickle'); say('Ah… ah…', 'tickle', 6, 5); },
    sneeze(e) { S.play('choo'); R.add('gust', 1.1, {}); say(e.units ? `CHOO! ${count(e.units, 'traveller')} blown back.` : 'CHOO! Nobody was travelling.', 'choo', 7, 2.4); },
    mob(e) { say(`The Lunch Bunch (${e.n}) is off to bother ${name(e.dst)}.`, e.fac ? 'happy' : 'worried', 3); },
    snack(e) { S.play('munch'); R.add('text', 1.6, { id: e.to, text: '+' + e.units, size: 22 }); say(`Yum. ${e.units} fresh defenders at ${name(e.to)}.`, 'munch', 5); },
    recover(e) { say(`${name(e.id)} has grown back.`, null, 1); },
    over() { finish(); },
  };

  /* ---------- match ---------- */
  function start(i = level, scheme = save.scheme) {
    level = i; save.scheme = scheme; store();
    sim = new U.Sim({ level, scheme, mutations: save.muts });
    ai = new U.AI(sim, 1);
    screen = 'play'; paused = false; seen = 0; acc = 0; cutsSeen = []; R.fx = []; sayEnd = 0; mood = 'idle';
    clear(); snacking = false;
    for (const id of ['home', 'sheet', 'paused', 'link']) $(id).hidden = true;
    const orders = scheme === 'orders';
    $('share').hidden = $('again').hidden = !orders; $('snack').hidden = !sim.level.snack;
    say(level === 0 ? (orders ? 'Drag from a yellow island to a neighbour!' : 'Pull a tendril from a yellow island!') : sim.level.line, 'happy', 1, 6);
    R.fit(sim); hud(); U.game = { get sim() { return sim; }, get ai() { return ai; }, R };
  }
  function clear() { drag = null; sel.clear(); picked = null; $('link').hidden = true; }

  function finish() {
    const o = sim.over, w = o.winner; screen = 'result'; clear();
    S.play(w === 0 ? 'win' : 'lose');
    const st = sim.stats, rec = { level, scheme: sim.scheme, winner: w, how: o.how, t: Math.round(o.t), score: o.score, cuts: st[0].cuts, islandsCut: st[0].islandsCut, suffered: st[1].cuts, commands: st[0].commands, muts: [...sim.muts], words: '' };
    const c = [...cutsSeen].sort((a, b) => b.ids.length - a.ids.length)[0];
    if (c) rec.cut = { by: c.fac ? 'defenders' : 'jellies', at: name(c.at), lost: c.ids.map(name), t: Math.round(c.t) };
    save.log.push(rec); if (save.log.length > 60) save.log.shift();
    if (w === 0 && !save.won.includes(level)) save.won.push(level);
    store();
    mood = w === 0 ? 'win' : w === 1 ? 'lose' : 'draw'; moodEnd = Infinity;
    setTimeout(() => screen === 'result' && sheet(rec), 900);
  }

  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function sheet(rec) {
    $('sheet').hidden = false; $('sheet').scrollTop = 0;
    $('verdict').textContent = rec.winner === 0 ? 'Pip feels great!' : rec.winner === 1 ? 'The jellies win' : 'A draw';
    $('why').textContent = rec.how === 'core'
      ? (rec.winner === 0 ? `You held the Jelly Core for ${T.holdTime} seconds, at ${mmss(rec.t)}.` : rec.winner === 1 ? `They held Home Base long enough, at ${mmss(rec.t)}.` : 'Both cores fell at the same moment.')
      : `Time ran out. Connected islands: you ${rec.score[0]}, jellies ${rec.score[1]}.`;
    // compare the two control schemes on this level
    const rows = ['orders', 'tendrils'].map((s) => [s, save.log.filter((r) => r.level === level && r.scheme === s)]);
    const avg = (a, k) => (a.length ? Math.round((a.reduce((q, r) => q + r[k], 0) / a.length) * 10) / 10 : '–');
    const tb = document.createElement('table');
    tb.innerHTML = '<thead><tr><th></th><th>Matches</th><th>Won</th><th>Avg length</th><th>Your cuts</th></tr></thead>';
    const body = tb.createTBody();
    for (const [s, a] of rows) { const tr = body.insertRow(); for (const v of [U.SCHEMES[s].name, a.length, a.filter((r) => r.winner === 0).length, a.length ? mmss(avg(a, 't')) : '–', avg(a, 'cuts')]) tr.insertCell().textContent = v; }
    $('compare').replaceChildren(tb);
    // mutations
    const box = $('mutate'); box.replaceChildren();
    const offer = sim.level.offer;
    if (rec.winner === 0) {
      const p = document.createElement('p'); p.textContent = level === 0 ? 'Pick a mutation. It works from The sneeze onward.' : 'Pick a mutation to keep'; box.append(p);
      for (const m of offer) {
        const b = document.createElement('button'), h = document.createElement('b'); b.type = 'button'; b.dataset.m = m;
        h.textContent = U.MUTATIONS[m].name; b.append(h, U.MUTATIONS[m].line); b.setAttribute('aria-pressed', save.muts.includes(m));
        b.onclick = () => { save.muts = save.muts.filter((x) => !offer.includes(x)).concat(m); store(); S.play('pick'); for (const q of box.querySelectorAll('button')) q.setAttribute('aria-pressed', q.dataset.m === m); };
        box.append(b);
      }
    }
    // nudge towards the scheme that has not been tried on this board
    const other = rec.scheme === 'orders' ? 'tendrils' : 'orders';
    const fresh = !save.log.some((r) => r.level === level && r.scheme === other);
    schemes('scheme2', fresh ? other : rec.scheme, rematchLabel); rematchLabel();
    const tried = save.log.filter((r) => r.level === level).length;
    $('next').hidden = level >= U.LEVELS.length - 1 || !(rec.winner === 0 || tried >= 2);
    if (level < U.LEVELS.length - 1) $('next').textContent = `Next: ${U.LEVELS[level + 1].name}`;
    $('ask').hidden = !rec.cut; $('copied').textContent = '';
    if (rec.cut) {
      $('question').textContent = `In your own words: what happened when the ${rec.cut.by} took ${rec.cut.at} at ${mmss(rec.cut.t)}?`;
      $('words').value = ''; $('words').oninput = () => { rec.words = $('words').value; store(); };
    }
    $('rematch').focus({ preventScroll: true });
  }
  const chosen = (id) => $(id).querySelector('input:checked').value;
  function rematchLabel() { $('rematch').textContent = `Rematch with ${U.SCHEMES[chosen('scheme2')].name}`; }

  function schemes(id, value, onchange) {
    const f = $(id); for (const l of f.querySelectorAll('label')) l.remove();
    for (const k in U.SCHEMES) {
      const l = document.createElement('label'), i = document.createElement('input'), b = document.createElement('b');
      i.type = 'radio'; i.name = id; i.id = id + '-' + k; i.value = k; i.checked = k === value; b.textContent = U.SCHEMES[k].name;
      i.onchange = () => { S.play('pick'); onchange && onchange(k); }; l.append(i, b, U.SCHEMES[k].line); f.append(l);
    }
  }

  function home() {
    screen = 'home'; sim = null; clear();
    $('home').hidden = false; $('sheet').hidden = $('paused').hidden = true;
    schemes('scheme1', save.scheme, (k) => { save.scheme = k; store(); });
    const box = $('levels'); box.replaceChildren();
    U.LEVELS.forEach((l, i) => {
      const b = document.createElement('button'), h = document.createElement('b'); h.textContent = l.name + (save.won.includes(i) ? ' (won)' : '');
      b.append(h, l.line); b.setAttribute('aria-pressed', i === level);
      b.onclick = () => { level = i; for (const q of box.children) q.setAttribute('aria-pressed', q === b); $('play').textContent = 'Play ' + l.name; S.wake(); S.play('pick'); };
      box.append(b);
    });
    $('play').textContent = 'Play ' + U.LEVELS[level].name;
    $('mutlist').textContent = save.muts.length ? 'Your mutations: ' + save.muts.map((m) => U.MUTATIONS[m].name).join(', ') + '. First contact ignores them.' : '';
    $('forget').hidden = !save.muts.length;
  }

  function setPause(on) {
    if (screen !== 'play') return;
    paused = on; $('paused').hidden = !on;
    if (on) {
      clear();
      $('phelp').textContent = sim.scheme === 'orders'
        ? 'Drag across your islands and let go on a target. Or tap islands to select them, then tap a target. Keys: 1, 2, 3 set the share, A selects all, R repeats, Esc clears.'
        : `Drag from your island to a nearby one. Or tap one, then the other. Tap a link to pause or cut it. Each island grows up to ${T.maxOut} links.`;
      $('resume').focus();
    }
  }

  /* ---------- input ---------- */
  const at = (e) => { const b = $('board').getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const node = () => R.hit(sim, mouse.x, mouse.y);
  const live = () => screen === 'play' && !paused;

  $('board').addEventListener('pointerdown', (e) => {
    if (!live() || e.button) return;
    S.wake(); mouse = at(e); $('link').hidden = true;
    const n = node(); hover = n;
    if (snacking) { if (n) eat(n.id); return; }
    if (!n) {
      const t = sim.scheme === 'tendrils' && R.hitTendril(sim, mouse.x, mouse.y, 0);
      if (t) { openLink(t); picked = null; } else { sel.clear(); picked = null; }
      return;
    }
    try { $('board').setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    drag = { from: n.id, x: mouse.x, y: mouse.y, moved: false, mine: n.owner === 0, had: sel.has(n.id), touch: e.pointerType === 'touch' };
    if (sim.scheme === 'orders' && drag.mine && !drag.had) { sel.add(n.id); S.play('pick'); }
  });
  addEventListener('pointermove', (e) => {
    if (!live()) return;
    mouse = at(e);
    if (e.target !== $('board') && !drag) { hover = null; return; }
    const was = hover; hover = node(); if (hover !== was) rested = clock;
    if (!drag) return;
    if (Math.hypot(mouse.x - drag.x, mouse.y - drag.y) > 12) drag.moved = true;
    if (drag.moved && drag.mine && sim.scheme === 'orders' && hover && hover.owner === 0 && !sel.has(hover.id)) { sel.add(hover.id); S.play('pick'); }
  });
  addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!live()) return;
    mouse = at(e); const n = node(); hover = d.touch ? null : n; rested = clock + 0.8;
    if (sim.scheme === 'orders') {
      if (!d.moved) {
        if (d.mine) { if (d.had) sel.delete(d.from); return; }
        if (n && sel.size) send(n.id);
        return;
      }
      if (n && d.mine && (sel.size > 1 || !sel.has(n.id))) send(n.id);
      else if (n && !d.mine && sel.size && n.id === d.from) send(n.id);
      else if (!n) sel.clear();
    } else if (!d.moved) {
      if (picked != null && picked !== d.from) { grow(picked, d.from); picked = null; }
      else picked = d.mine && picked !== d.from ? d.from : null;
    } else if (d.mine && n && n.id !== d.from) grow(d.from, n.id);
  });
  addEventListener('pointercancel', () => { drag = null; sel.clear(); });
  $('board').addEventListener('contextmenu', (e) => e.preventDefault());

  function send(dst) {
    const done = sim.order(0, [...sel].filter((i) => i !== dst), dst, T.fractions[frac]);
    if (!done) { S.play('nope'); say(`No road to ${name(dst)}. Roads run through your own islands.`, null, 2); }
    sel.clear();
  }
  function grow(a, b) { const why = sim.grow(0, a, b); if (why) { S.play('nope'); say(why + '.', null, 2); } }
  function eat(id) { const p = sim.snack(id); snacking = false; if (p.why) { S.play('nope'); say(p.why + '.', null, 6); } }

  let open = null;
  function openLink(t) {
    open = t; const a = R.end(sim, t, 0), b = R.end(sim, t, 1), el = $('link');
    el.hidden = false; $('hold').textContent = t.paused ? 'Resume flow' : 'Pause flow';
    const w = el.offsetWidth / 2 + 6;
    el.style.left = Math.max(w, Math.min(R.W - w, (a.x + b.x) / 2)) + 'px'; el.style.top = Math.max(66, (a.y + b.y) / 2) + 'px';
  }
  $('hold').onclick = () => { sim.pause(0, open); $('link').hidden = true; S.play('pick'); };
  $('cut').onclick = () => { sim.sever(0, open); $('link').hidden = true; S.play('snip'); };
  // match buttons act on press, not release, so quick taps between drags never get lost; keyboard presses still count
  const press = (el, fn) => {
    el.addEventListener('pointerdown', (e) => { if (!e.button && !el.disabled) fn(); });
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
  };
  for (const b of $('share').querySelectorAll('button')) press(b, () => { frac = +b.dataset.f; });
  const again = () => { if (live() && sim.lastRoute) { const l = sim.lastRoute; if (!sim.order(0, l.srcs, l.dst, l.frac)) S.play('nope'); } };
  press($('again'), again);
  press($('snack'), () => { snacking = !snacking; clear(); });
  $('forget').onclick = () => { save.muts = []; store(); home(); };
  $('pause').onclick = () => setPause(true); $('resume').onclick = () => setPause(false);
  $('restart').onclick = () => start(); $('leave').onclick = $('quit').onclick = home;
  $('play').onclick = () => { S.wake(); start(level, chosen('scheme1')); };
  $('rematch').onclick = () => start(level, chosen('scheme2'));
  $('next').onclick = () => start(level + 1, chosen('scheme2'));
  const muteLook = () => $('mute').setAttribute('aria-pressed', S.on);
  $('mute').onclick = () => { S.on = save.sound = !S.on; store(); muteLook(); }; muteLook();
  $('copy').onclick = async () => {
    const lines = save.log.map((r, i) => `${i + 1}. ${U.LEVELS[r.level].name}, ${U.SCHEMES[r.scheme].name}: ${['won', 'lost'][r.winner] || 'draw'} by ${r.how} at ${mmss(r.t)}, connected ${r.score.join('-')}, cuts made ${r.cuts}, cuts suffered ${r.suffered}, commands ${r.commands}` + (r.cut ? `\n   Cutoff: ${r.cut.by} took ${r.cut.at} at ${mmss(r.cut.t)}, switching off ${r.cut.lost.join(', ')}\n   Tester: ${r.words || '(blank)'}` : ''));
    try { await navigator.clipboard.writeText('Under the Skin test notes\n' + lines.join('\n')); $('copied').textContent = 'Copied'; } catch { $('copied').textContent = 'Copying is blocked in this browser'; }
  };
  addEventListener('keydown', (e) => {
    if (e.target.matches('textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (screen !== 'play') return;
    const k = e.key.toLowerCase();
    if (k === 'p' || (k === ' ' && !e.target.matches('button'))) { e.preventDefault(); setPause(!paused); }
    if (k === 'm') $('mute').click();
    if (paused) { if (k === 'escape') setPause(false); return; }
    if (k === 'escape') { clear(); snacking = false; }
    if (sim.scheme === 'orders') {
      if ('123'.includes(k)) frac = +k - 1;
      if (k === 'a') sim.nodes.forEach((n) => n.owner === 0 && sel.add(n.id));
      if (k === 'r') again();
    }
  });
  document.addEventListener('visibilitychange', () => document.hidden && setPause(true));

  /* ---------- what the board should show right now ---------- */
  function verdict(plan) { // plain words for a planned attack, counting what the target will grow meanwhile
    const t = sim.nodes[plan.dst], n = plan.total;
    if (t.owner === 0) return `${n} to ${t.name}`;
    const u = sim.forecast(plan);
    return n > u ? `${n} against about ${u}: takes ${t.name}` : `${n} against about ${u}: not enough for ${t.name}`;
  }
  const cutLine = (ids, who) => ids.length ? [`${who} ${list(ids)}`] : [];
  function view() {
    const ui = { sel, cut: [] }, orders = sim.scheme === 'orders', h = hover;
    const tipAt = (n, lines, tone) => { ui.tip = { x: R.X(n), y: R.Y(n) - R.R(n) * 1.5 - (drag && drag.touch ? 20 : 0), lines, tone }; };
    if (sim.lastRoute && orders) ui.again = sim.lastRoute.srcs.filter((s) => sim.nodes[s].owner === 0).map((s) => sim.findPath(0, s, sim.lastRoute.dst)).filter(Boolean);
    if (!live()) return ui;
    if (snacking) {
      if (h) { const p = sim.snackPlan(h.id); if (p.why) tipAt(h, [p.why], 'bad'); else { ui.cut = p.cut; ui.routes = [[h.id, p.to]]; tipAt(h, [`Eat ${h.name}: ${p.units} units jump to ${name(p.to)}`, ...cutLine(p.cut, 'You would cut off')]); } }
      return ui;
    }
    const srcs = orders ? [...sel].filter((i) => !h || i !== h.id) : [];
    if (orders && h && srcs.length && (drag ? drag.moved || !drag.mine : h.owner !== 0)) {
      const plan = sim.planOrder(0, srcs, h.id, T.fractions[frac]);
      if (!plan.routes.length) tipAt(h, ['No road there yet'], 'bad');
      else {
        ui.routes = plan.routes.map((r) => r.path); ui.cut = h.owner === 1 ? sim.cutPreview(h.id) : [];
        tipAt(h, [verdict(plan), ...cutLine(ui.cut, 'Cuts off')]);
      }
      return ui;
    }
    const from = drag && drag.mine && drag.moved ? drag.from : picked;
    if (!orders && from != null && sim.nodes[from].owner === 0) {
      const ok = sim.nodes.filter((n) => n.id !== from && !sim.canGrow(0, from, n.id)).map((n) => n.id);
      const why = h && h.id !== from ? sim.canGrow(0, from, h.id) : null;
      ui.reach = { from, ok, to: h && h.id !== from ? { x: R.X(h), y: R.Y(h) } : mouse, bad: !!why };
      if (picked != null && !drag && !h) ui.reach.to = { x: R.X(sim.nodes[from]), y: R.Y(sim.nodes[from]) };
      if (h && h.id !== from) {
        if (why) tipAt(h, [why], 'bad');
        else {
          ui.cut = h.owner === 1 ? sim.cutPreview(h.id) : [];
          tipAt(h, [h.owner === 0 ? `Feed ${h.name}` : `Stream into ${h.name}, ${h.units} inside`, ...cutLine(ui.cut, 'Taking it cuts off')]);
        }
      }
      return ui;
    }
    if (!$('link').hidden && open) {
      if (!sim.tendrils.includes(open)) $('link').hidden = true;
      else { ui.sever = open; ui.cut = sim.severPreview(open); if (ui.cut.length) ui.tip = { x: R.W / 2, y: 60, lines: cutLine(ui.cut, 'Cutting this link switches off') }; }
      return ui;
    }
    if (h && !drag && clock - rested > 0.35) {
      ui.cut = sim.cutPreview(h.id);
      const st = h.eaten ? 'Growing back' : h.owner === -1 ? 'Asleep, no owner' : h.owner === 2 ? 'Lunch Bunch, resting' : h.on ? (h.units >= sim.cap(h) ? 'Full' : 'Producing') : 'Cut off, not producing';
      const kind = h.type === 'fast' ? ['Trampoline: units leave faster'] : h.type === 'pouch' ? [`Pouch: stores ${sim.cap(h)}`] : [];
      tipAt(h, [`${h.name}. ${st}`, ...kind, ...cutLine(ui.cut, h.owner ? 'Cuts off' : 'Without it you lose')]);
    }
    return ui;
  }

  let pipKey = '';
  function hud() {
    $('mine').textContent = sim.score[0]; $('theirs').textContent = sim.score[1];
    $('mine').title = 'Your connected islands'; $('theirs').title = 'Connected jelly islands';
    $('clock').textContent = mmss(Math.ceil(Math.max(0, T.matchTime - sim.t)));
    const order = { 0: 0, '-1': 1, 2: 2, 1: 3 };
    const p = [...sim.nodes].sort((a, b) => order[a.owner] - order[b.owner] || (a.owner === 1 ? a.on - b.on : b.on - a.on));
    const key = p.map((n) => n.owner + '' + n.on).join();
    if (key !== pipKey) { pipKey = key; $('pips').innerHTML = p.map((n) => `<i style="--c:${U.COLORS[n.owner].body}" class="${(n.owner === 0 || n.owner === 1) && !n.on ? 'off' : ''}"></i>`).join(''); }
    for (const b of $('share').querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.f === frac);
    $('again').disabled = !sim.lastRoute; $('snack').setAttribute('aria-pressed', snacking);
    const b = $('banner'), left = sim.gust ? sim.gust.next - sim.t : 0;
    b.hidden = !sim.gust || !!sim.over; b.classList.toggle('hot', left <= T.sneezeWarn);
    if (sim.gust) { const s = left <= T.sneezeWarn ? `Sneeze in ${Math.ceil(left)}` : `Next sneeze ${Math.ceil(left)}s`; if (b.textContent !== s) { b.textContent = s; if (left <= T.sneezeWarn && left > 0) S.play('tick'); } }
    let hint;
    if (snacking) hint = 'Tap a captured island to eat it.';
    else if (sim.scheme === 'orders') hint = sel.size ? `${count(sel.size, 'island')} selected. Let go on a target.` : sim.t < 45 ? 'A scissors badge shows how many islands switch off if that junction falls.' : 'Drag across several islands to send from all of them.';
    else hint = sim.t < 45 ? 'A scissors badge shows how many islands switch off if that junction falls.' : 'Tap one of your links to pause or cut it. A second route keeps a branch alive.';
    if ($('hint').textContent !== hint) $('hint').textContent = hint;
  }

  /* ---------- poster on the start screen ---------- */
  function poster(t) {
    const cv = $('poster'), b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(b.width * d) || cv.height !== Math.round(b.height * d)) { cv.width = b.width * d; cv.height = b.height * d; }
    const c = cv.getContext('2d'), k = Math.min(b.width / 440, b.height / 460); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, b.width, b.height);
    c.translate(b.width / 2, b.height); c.scale(k, k);
    // shirt, arms, and a porthole over the tummy
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = '#b06c45'; c.lineWidth = 40; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 118, -160); c.quadraticCurveTo(s * 200, -110, s * 158, -22); c.stroke(); }
    c.fillStyle = '#b06c45'; c.fillRect(-26, -268, 52, 50);
    c.fillStyle = '#2f58c9'; c.beginPath(); c.moveTo(-60, -238); c.quadraticCurveTo(-150, -230, -168, -140); c.lineTo(-118, -120); c.lineTo(-138, 20); c.lineTo(138, 20); c.lineTo(118, -120); c.lineTo(168, -140); c.quadraticCurveTo(150, -230, 60, -238); c.quadraticCurveTo(0, -200, -60, -238); c.fill();
    c.fillStyle = '#4b7bf0'; c.beginPath(); c.moveTo(-60, -238); c.quadraticCurveTo(-140, -230, -152, -160); c.lineTo(-104, -140); c.lineTo(-122, 20); c.lineTo(110, 20); c.lineTo(96, -140); c.quadraticCurveTo(110, -215, 60, -238); c.quadraticCurveTo(0, -200, -60, -238); c.fill();
    const P = [0, -98]; c.fillStyle = '#fff3df'; c.beginPath(); c.arc(...P, 100, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(...P, 90, 0, 7); c.clip(); c.fillStyle = '#a52f62'; c.fillRect(-100, -200, 200, 220);
    c.fillStyle = '#8c2453'; for (const [x, y, r] of [[-60, -30, 40], [70, -160, 34], [30, -10, 26]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const isl = [[-52, -112, 25, 0, 0], [0, -58, 19, -1, null], [52, -116, 25, 1, 1], [4, -152, 17, 0, null]];
    c.strokeStyle = '#5a0f35'; c.lineWidth = 11; c.beginPath(); c.moveTo(-52, -112); c.lineTo(0, -58); c.lineTo(52, -116); c.moveTo(-52, -112); c.lineTo(4, -152); c.lineTo(52, -116); c.stroke();
    c.strokeStyle = '#ffcc3d'; c.lineWidth = 5; c.beginPath(); c.moveTo(-52, -112); c.lineTo(4, -152); c.stroke();
    for (let i = 0; i < 3; i++) { const q = (t * 0.3 + i / 3) % 1; c.fillStyle = '#3a0f2a'; c.beginPath(); c.arc(52 - 52 * q, -116 + 58 * q, 7, 0, 7); c.fill(); c.fillStyle = '#3bd3bf'; c.beginPath(); c.arc(52 - 52 * q, -116 + 58 * q, 5, 0, 7); c.fill(); }
    isl.forEach(([x, y, r, o, core], i) => U.drawBody(c, x, y, r, { owner: o, core, t, id: i, mood: o === -1 ? 'sleep' : 'calm' }));
    c.restore();
    U.drawKid(c, 0, -322, 190, t % 9 > 7.6 ? 'tickle' : 'idle', t);
  }

  /* ---------- loop ---------- */
  function face(id, m, t) { const cv = $(id), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); U.drawKid(c, cv.width / 2, cv.height * 0.56, cv.width * 0.78, m, t); }
  function frame(ms) {
    requestAnimationFrame(frame);
    const now = ms / 1000, dt = Math.min(0.1, now - last); last = now;
    if (screen === 'home') return poster(R.calm ? 1 : now);
    if (!paused) clock += dt;
    if (live()) {
      acc += dt;
      while (acc >= T.step && !sim.over) { sim.step(); ai.tick(); acc -= T.step; }
      while (seen < sim.events.length) { const e = sim.events[seen++]; if (tell[e.type]) tell[e.type](e); }
    }
    for (const i of sel) if (sim.nodes[i].owner !== 0) sel.delete(i);
    if (picked != null && sim.nodes[picked].owner !== 0) picked = null;
    if (clock > moodEnd) { // resting face follows the match
      const danger = sim.hold[1] > 0 || sim.score[0] + 3 < sim.score[1];
      mood = danger ? 'worried' : sim.score[0] > sim.score[1] + 3 ? 'happy' : 'idle';
    }
    if (clock > sayEnd) { const [a, b] = sim.score; $('say').textContent = a > b ? 'We have the bigger network.' : a < b ? 'Their network is bigger. Find a junction!' : 'Neck and neck.'; }
    hud(); R.draw(sim, view(), clock, live() ? acc : 0);
    face('kid', mood, R.calm ? 1 : clock); if (!$('sheet').hidden) face('kid2', mood, R.calm ? 1 : now);
  }
  home(); requestAnimationFrame(frame);
})();
