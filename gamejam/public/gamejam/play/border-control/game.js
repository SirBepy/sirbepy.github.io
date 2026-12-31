{
const { SHIFTS, Game, TYPES, ruleText } = Rules, $ = id => document.getElementById(id);
const app = $('app'), cv = $('cv'), cx2 = cv.getContext('2d'), panel = $('panel'), strip = $('strip'), bubble = $('bubble');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const store = { get(k) { try { return localStorage.getItem('bordercontrol.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('bordercontrol.' + k, v); } catch {} } };

let g = null, n = 0, phase = 'menu', ph = 0, clock = 0, scan = false, scanAmt = 0, paused = false, res = null, act = null, squish = 0, shake = 0, tint = null, slide = 0, demo = null, demoScan = false, total = 0;
const BARRY = { body: 'rod', acc: 'moustache', tail: 1, hue: .5 };
demo = { c: BARRY, mood: 'worried' };

// ---------- sound ----------
let ac = null, muted = store.get('muted') === '1';
$('mute').classList.toggle('muted', muted);
function tone(f, f2, d, type = 'square', v = .06, at = 0) {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + .02);
  } catch {}
}
const sfx = {
  stamp: () => tone(150, 45, .12, 'square', .12), yes: () => { tone(520, 540, .09, 'triangle', .12, .06); tone(780, 800, .14, 'triangle', .12, .15); },
  drop: () => tone(620, 90, .42, 'sine', .12, .08), wrong: () => { tone(210, 150, .25, 'sawtooth', .08); tone(160, 90, .4, 'sawtooth', .08, .22); },
  scan: () => tone(700, 1500, .16, 'sine', .07), poke: () => tone(300, 620, .1, 'sine', .1), roll: () => tone(120, 190, .2, 'triangle', .06),
  end: ok => (ok ? [392, 494, 587, 784] : [330, 294, 247, 165]).forEach((f, i) => tone(f, f, .22, 'triangle', .11, i * .14)),
};

// ---------- screens ----------
function view(v) { app.dataset.view = v; bubble.hidden = v !== 'play'; }
function show(html, handlers) {
  view(phase === 'menu' ? 'menu' : 'panel'); panel.innerHTML = html;
  for (const b of panel.querySelectorAll('[data-do]')) b.onclick = () => handlers[b.dataset.do](+b.dataset.n);
  panel.querySelector('.go')?.focus({ preventScroll: true }); scrollTo(0, 0);
}
const jump = () => `<div class="jump"><span>Jump to shift</span>${SHIFTS.slice(0, 5).map((s, i) => `<button class="alt" data-do="jump" data-n="${i}" aria-label="Shift ${i + 1}">${i + 1}</button>`).join('')}<button class="alt" data-do="jump" data-n="5">Endless night shift</button></div>`;
function menu() {
  phase = 'menu'; g = null; paused = false; scan = false; demo = { c: BARRY, mood: 'worried' }; demoScan = false; total = 0;
  const best = +store.get('best') || 0;
  show(`<h1>Border Control</h1><p>You are the white blood cell on the gate. Check every cell against its card. Let the healthy ones in to bring oxygen, and drop the germs down the trapdoor.</p>
  <button class="go" data-do="play">Start shift 1</button>${jump()}${best ? `<p style="margin:12px 0 0">Best night shift: ${best} points</p>` : ''}`, { play: () => start(0), jump: i => i ? brief(i) : start(0) });
}
function legend(id, s) {
  const key = { A: '<span class="key a"></span>A', B: '<span class="key b"></span>B' };
  return id === 'flags' ? `${key.A}${key.B} (none = O)` : '';
}
function ruleList(ctx, broken = []) {
  const map = { nucleus: 'inside' }, hit = broken.map(b => map[b] || b);
  return ctx.shift.rules.map(id => `<li class="${hit.includes(id) ? 'broken' : ctx.shift.fresh.includes(id) && ctx.shift.rules.length > 2 ? 'fresh' : ''}">${ruleText(id, ctx)}${legend(id)}</li>`).join('');
}
function brief(i) {
  n = i; phase = 'brief'; paused = false; scan = false; const s = SHIFTS[i];
  g = new Game(i); demo = { c: Object.assign({ hue: .2 }, s.demo), mood: s.demo.mood }; demoScan = !!s.demoScan;
  if (s.endless) demo.c = { ...demo.c, acc: g.ctx().wanted };
  hud();
  show(`<h1>${s.title}</h1><p>${s.lead}</p><ul class="new">${s.fresh.map(id => `<li>${ruleText(id, g.ctx())}${legend(id)}</li>`).join('')}</ul>
  <button class="go" data-do="go">${s.endless ? 'Start night shift' : 'Start shift ' + (i + 1)}</button><button class="alt" data-do="menu">Menu</button>`, { go: () => start(i), menu });
}
function start(i) {
  n = i; if (!(phase === 'brief' && g && g.n === i)) g = new Game(i);
  demo = null; demoScan = false; paused = false; res = null; act = null; scan = false; scanAmt = 0; panel.innerHTML = '';
  $('scan').disabled = !g.shift.rules.includes('inside'); view('play'); document.activeElement?.blur?.(); enter(); scrollTo(0, 0);
}
function enter() {
  phase = 'enter'; ph = 0; scan = false; $('scan').setAttribute('aria-pressed', 'false'); $('stamp').hidden = true; bubble.hidden = true; tint = null;
  const c = g.cell; Draw.photo($('photo'), c.card.photo);
  const f = [['Name', c.card.name], ['Type', TYPES[c.card.type].label]];
  if (g.shift.rules.includes('flags')) f.push(['Blood type', c.card.blood || 'Not needed']);
  if (g.shift.rules.includes('age')) f.push(['Age', `${c.card.age} day${c.card.age === 1 ? '' : 's'}`]);
  $('fields').innerHTML = f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('photo').setAttribute('aria-label', 'Photo of a ' + ({ rod: 'rod-shaped germ', spiky: 'spiky ball' }[c.card.photo] || TYPES[c.card.type].label));
  $('rules').querySelector('ul').innerHTML = ruleList(g.ctx());
  hud(); sfx.roll();
}
function say(text, cls = '') { strip.textContent = text; strip.className = cls; }
function arrive() {
  phase = 'inspect'; ph = 0; bubble.textContent = g.cell.line; bubble.hidden = false;
  if (g.cell.hint) say(g.cell.hint, 'coach');
  else if (res?.newPoster) say(`New wanted poster: ${ruleText('wanted', g.ctx()).slice(8)}`, 'coach');
  else say(`${g.shift.patient} is type ${g.shift.blood}. Check the cell against its card.`);
}
function hud() {
  if (!g) return;
  for (const [id, v] of [['mHealth', g.health], ['mOxygen', g.oxygen]]) { const m = $(id); m.querySelector('i').style.width = v + '%'; m.classList.toggle('low', v < 30); }
  $('score').textContent = total + g.score;
  $('left').textContent = g.shift.endless ? `${g.index} checked` : `${Math.min(g.index + 1, g.shift.count)} of ${g.shift.count}`;
}
function decide(letIn) {
  if (phase !== 'inspect' || paused) return;
  const wanted = g.ctx(); res = g.decide(letIn); act = { ...res, x0: 0 }; phase = 'exit'; ph = 0; bubble.hidden = true;
  const st = $('stamp'); st.textContent = letIn ? 'Let in' : 'Rejected'; st.className = letIn ? 'in' : 'out'; st.hidden = false; sfx.stamp();
  $('rules').querySelector('ul').innerHTML = ruleList(wanted, res.why);
  if (res.right) { say(res.good ? `Correct. Oxygen delivered. +${res.points}` : `Correct, ${res.text[0]}. +${res.points}`, 'good'); letIn ? sfx.yes() : sfx.drop(); }
  else { say(letIn ? `Mistake: ${res.text[0]}. Health drops.` : 'Mistake: that one was healthy. Oxygen drops.', 'bad'); sfx.wrong(); if (!calm.matches) shake = 1; tint = [letIn ? '#5cc21a' : '#2456c9', .4]; }
  hud();
}
function toggleScan() {
  if (phase !== 'inspect' || paused || $('scan').disabled) return;
  scan = !scan; $('scan').setAttribute('aria-pressed', scan); if (scan) { sfx.scan(); if (g.cell.scanHint) say(g.cell.scanHint, 'coach'); }
}
function finish() {
  const s = g.shift, st = g.stats, won = g.over === 'done'; phase = 'end'; res = null; scan = false; sfx.end(won); hud();
  const tally = `<div class="tally"><div><b>${st.fed}</b><span>healthy let in</span></div><div><b>${st.stopped}</b><span>intruders stopped</span></div><div><b>${st.sick}</b><span>intruders let in</span></div><div><b>${st.starved}</b><span>healthy rejected</span></div></div>`;
  if (!won) {
    let extra = '';
    if (s.endless) { const b = +store.get('best') || 0; extra = g.score > b ? ' That is a new best.' : b ? ` Your best is ${b}.` : ''; if (g.score > b) store.set('best', g.score); }
    demo = { c: g.over === 'sick' ? { body: 'spiky', hue: .4 } : { body: 'red', hue: .4 }, mood: g.over === 'sick' ? 'evil' : 'sad' }; demoScan = false;
    show(`<h1>${g.over === 'sick' ? `${s.patient} is very sick` : `${s.patient} ran out of oxygen`}</h1><p>${s.endless ? `You scored ${g.score} after ${g.index} visitors.${extra}` : g.over === 'sick' ? 'Too many intruders got through the gate.' : 'Healthy cells carry oxygen, so work quickly and turn away only the bad ones.'}</p>${tally}<button class="go" data-do="again">Try again</button><button class="alt" data-do="menu">Menu</button>`, { again: () => start(n), menu });
    return;
  }
  total += g.score; const miss = st.sick + st.starved, last = n === 4;
  demo = last ? { c: { body: 'rod', acc: 'bow', hue: .5 }, mood: g.barry === 'in' ? 'happy' : 'sad' } : { c: { body: 'red', hue: .4 }, mood: 'happy' }; demoScan = false;
  const story = last ? (g.barry === 'in' ? 'You let Barry in. He starts Monday, teaching the white cells what germs look like.' : 'Barry really was working for the vaccine this time. He has gone back to living on a door handle.') : miss ? `${s.patient} made it, with ${miss} mistake${miss > 1 ? 's' : ''} on your record.` : `A perfect shift. ${s.patient} has no idea how good you are.`;
  show(`<h1>${last ? 'All five shifts done' : `Shift ${n + 1} done`}</h1><p>${story} ${total} points, longest streak ${g.best}.</p>${tally}<button class="go" data-do="next">${last ? 'Try the night shift' : 'Next shift'}</button><button class="alt" data-do="menu">Menu</button>`, { next: () => { const k = n + 1; if (last) total = 0; brief(k); }, menu });
}

function pause(on) {
  if (!['enter', 'inspect', 'exit'].includes(phase) || paused === on) return; paused = on;
  if (on) { show('<h1>Paused</h1><p>The queue will wait.</p><button class="go" data-do="back">Carry on</button><button class="alt" data-do="menu">Menu</button>', { back: () => pause(false), menu }); }
  else { panel.innerHTML = ''; view('play'); bubble.hidden = phase !== 'inspect'; }
}

// ---------- loop ----------
const ease = p => 1 - (1 - p) ** 3, lim = v => Math.max(0, Math.min(1, v));
// H is CSS pixels per scene unit; tall narrow scenes keep the full width and gain wall above.
const NARROW = 590; let W = 700, H = 1, dpr = 1;
function size() { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); W = Math.max(NARROW, r.width / r.height * 360); H = r.width / W; }
const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(cv);

const EXIT = () => act.right ? .75 : 2.1;
function step(dt) {
  clock += dt; squish = Math.max(0, squish - dt * 4); shake = Math.max(0, shake - dt * 2.5);
  scanAmt += ((scan || demoScan ? 1 : 0) - scanAmt) * Math.min(1, dt * 16); if (scanAmt < .01) scanAmt = 0;
  if (tint) { tint[1] -= dt * .35; if (tint[1] <= 0) tint = null; }
  if (paused || !g) return; ph += dt;
  if (phase === 'enter' && ph >= .38) arrive();
  else if (phase === 'inspect') { g.tick(dt); hud(); if (g.over) { phase = 'dead'; ph = 0; bubble.hidden = true; say('Out of oxygen!', 'bad'); sfx.wrong(); } }
  else if (phase === 'dead' && ph > 1.2) finish();
  else if (phase === 'exit' && ph >= EXIT()) { act = null; g.over ? finish() : enter(); }
}
function draw() {
  const cx = W / 2, items = [], y = c => Draw.FLOOR - Draw.FOOT[c.body] * 1.12 - 6, s = { W, t: clock, items, queue: [], scan: scanAmt, trap: 0, gate: 0, guard: 'happy', tint, shake, slide: 0 };
  if (demo) { items.push({ c: demo.c, x: cx, y: y(demo.c), s: 1.12, mood: demo.mood, scan: demoScan ? scanAmt : 0, squish }); s.queue = MENUQ; }
  else if (g) {
    s.queue = phase === 'exit' ? g.queue : g.queue.slice(1);
    if (phase === 'enter' || phase === 'inspect' || phase === 'dead') {
      const p = phase === 'enter' ? ease(lim(ph / .38)) : 1, c = g.cell;
      if (c) items.push({ c, x: cx - 178 * (1 - p), y: y(c) + (1 - p) * 30, s: .5 + .62 * p, rot: -(1 - p) * .5, mood: phase === 'dead' ? 'sleepy' : c.barry ? 'worried' : 'happy', scan: scanAmt, squish });
      s.slide = -(1 - p); s.guard = phase === 'dead' ? 'sleepy' : 'happy';
    } else if (phase === 'exit' && act) {
      const wait = act.right ? 0 : 1.15, p = lim((ph - wait) / .65), c = act.cell, germy = act.why.some(w => ['photo', 'tail', 'inside', 'nucleus', 'wanted'].includes(w));
      s.guard = act.right ? 'happy' : 'sad';
      if (act.letIn) {
        s.gate = lim((ph - wait) / .15) * (1 - lim((ph - wait - .55) / .15)); const gx = Draw.gateX(W);
        let k = c; if (!act.right && germy && ph > .3) k = c.body === 'rod' || c.body === 'spiky' ? { ...c, acc: '', beard: false, tint: '' } : { body: 'spiky', hue: .4, tail: c.tail };
        if (p < 1) items.push({ c: k, x: cx + (gx - cx) * p, y: y(k) - Math.abs(Math.sin(p * Math.PI * 2)) * 34 + p * 26, s: 1.12 - .56 * p, alpha: 1 - lim((p - .85) / .15), mood: act.right ? 'happy' : ph > .3 ? 'evil' : 'worried', squish: !act.right && ph > .3 && ph < 1.1 ? Math.sin(ph * 22) * .3 : 0 });
      } else {
        s.trap = lim((ph - wait) / .1) * (1 - lim((ph - wait - .5) / .15));
        if (p < 1) items.push({ c, x: cx, y: y(c) + p * p * 330, s: 1.12, rot: p * (act.right ? .5 : -.3), fall: p > 0, mood: act.right ? 'worried' : 'sad' });
      }
    }
  }
  const k = cv.width / W; s.top = Math.min(0, 360 - cv.height / k); cx2.setTransform(k, 0, 0, k, 0, -s.top * k); Draw.scene(cx2, s);
}
const MENUQ = [{ body: 'red', hue: .1 }, { body: 'white', hue: .5, acc: 'glasses' }, { body: 'platelet', hue: .8 }, { body: 'red', hue: .3, acc: 'tophat' }, { body: 'spiky', hue: .6 }];
let last = 0;
function frame(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt); draw(); requestAnimationFrame(frame); }

// ---------- input ----------
$('yes').onclick = () => decide(true); $('no').onclick = () => decide(false); $('scan').onclick = toggleScan;
$('pause').onclick = () => pause(!paused);
$('mute').onclick = () => { muted = !muted; store.set('muted', muted ? '1' : '0'); $('mute').classList.toggle('muted', muted); sfx.poke(); };
const POKES = ['Boing.', 'Hey! Personal space.', 'That tickles.', 'Is this part of the inspection?'];
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / H - W / 2, y = 360 - (r.bottom - e.clientY) / H;
  if (Math.abs(x) < 95 && y > 90 && (demo || phase === 'inspect') && !paused) { squish = 1; sfx.poke(); if (phase === 'inspect') bubble.textContent = POKES[Math.floor(Math.random() * POKES.length)]; }
});
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'p' || k === 'escape') return pause(!paused);
  if (app.dataset.view !== 'play') return;
  const f = { arrowleft: () => decide(false), a: () => decide(false), arrowright: () => decide(true), d: () => decide(true), ' ': toggleScan, s: toggleScan }[k];
  if (f) { e.preventDefault(); f(); }
});
addEventListener('keyup', e => { if (e.key === ' ' && app.dataset.view === 'play') e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });

// ---------- boot ----------
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ shift: phase === 'menu' ? -1 : n, total }));
const boot = d => { menu(); if (d && d.shift > 0 && SHIFTS[d.shift]) { total = d.total | 0; brief(d.shift); } };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
size(); requestAnimationFrame(frame);
window.__bc = { get g() { return g; }, get phase() { return phase; }, truth: () => !Rules.violations(g.cell, g.ctx()).length };
}
