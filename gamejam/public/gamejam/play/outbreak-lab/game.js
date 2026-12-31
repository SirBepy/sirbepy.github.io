// Drawing, input, sound and menus. The rules live in sim.js.
{
const $ = id => document.getElementById(id), cv = $('c'), ctx = cv.getContext('2d');
const TAU = Math.PI * 2, INK = '#2b0716', CREAM = '#fff3e2', SUN = '#ffd23f';
const HUES = [['#ffd23f', '#e09a17'], ['#8eeec0', '#3fb98a'], ['#cfb0ff', '#9270d8'], ['#8bd6ff', '#3f98d0'], ['#ffb27a', '#e0713a']];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: k => { try { return localStorage.getItem('outbreak-lab-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('outbreak-lab-' + k, v); } catch {} } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - (1 - t) ** 3;

let W, H, dish, cx, cy, cellR, R, B, bg, mode = 'title', sim, clock = 0;
let stroke = null, pid = null, ghosts = [], bits = [], texts = [], flying = [], shake = 0, hurtAt = -9, happyAt = -9, mut = null, muts = [], banner = null, trayHit = [], hints = {}, best = +store.get('best') || 0;

/* ---------- sound ---------- */
let ac, out, muted = store.get('muted') === '1';
function wake() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .35; out.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch {}
}
function tone(f, to, len, type = 'sine', vol = .5, wait = 0) {
  if (muted || !ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wait;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047];

/* ---------- layout ---------- */
function layout() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const tray = H < 520 ? 66 : 88;
  dish = { x: 8, y: 52, w: W - 16, h: Math.max(120, H - 52 - tray - 8) };
  dish.r = Math.min(dish.w, dish.h) * .4;
  cx = W / 2; cy = dish.y + dish.h / 2;
  const m = Math.min(dish.w, dish.h);
  cellR = clamp(m * .115, 32, 66); R = clamp(m * .052, 17, 32); B = clamp(m * .046, 18, 27);
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  const g = bg.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#0d3f43'; g.fillRect(0, 0, W, H);
  const rr = (o, c) => { g.beginPath(); g.roundRect(dish.x + o, dish.y + o, dish.w - o * 2, dish.h - o * 2, Math.max(0, dish.r - o)); g.fillStyle = c; g.fill(); };
  g.save(); g.translate(0, 7); rr(0, '#072b2e'); g.restore();
  rr(0, '#a9d8d3'); rr(3, '#e9fbf6'); rr(8, '#7d0f2b');
  const wash = g.createRadialGradient(cx, cy - dish.h * .15, m * .1, cx, cy, Math.max(dish.w, dish.h) * .62);
  wash.addColorStop(0, '#ea4a55'); wash.addColorStop(1, '#b01d3c');
  g.save(); g.translate(0, 3); rr(10, wash); g.restore();
  g.save(); g.beginPath(); g.roundRect(dish.x + 10, dish.y + 10, dish.w - 20, dish.h - 20, dish.r - 10); g.clip();
  // swab streaks in the agar, then loose colonies
  g.lineCap = 'round'; g.strokeStyle = '#ffffff12'; g.lineWidth = 10;
  for (let k = 0; k < 4; k++) { g.beginPath(); for (let i = 0; i <= 14; i++) g.lineTo(dish.x + dish.w * (.03 + i * .068), dish.y + dish.h * (.1 + k * .24) + (i % 2 ? 26 : 0)); g.stroke(); }
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { const x = rnd() * W, y = dish.y + rnd() * dish.h, r = 2 + rnd() ** 3 * 16; g.fillStyle = i % 3 ? '#8d16321f' : '#ff9a8a26'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.restore();
  g.strokeStyle = '#ffffffb0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(dish.x + dish.r, dish.y + dish.r, Math.max(1, dish.r - 18), Math.PI * 1.08, Math.PI * 1.36); g.stroke();
}
// Where a ray from the middle meets the dish wall.
function rim(a) {
  const c = Math.cos(a), s = Math.sin(a), hw = dish.w / 2 - 14, hh = dish.h / 2 - 14, r = Math.max(0, dish.r - 14);
  let lo = 0, hi = Math.hypot(hw, hh);
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2, x = Math.abs(c * m), y = Math.abs(s * m), qx = x - hw + r, qy = y - hh + r;
    const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    d < 0 ? lo = m : hi = m;
  }
  return lo;
}
function place(g) {
  const r0 = rim(g.a) - (g.boss ? R * 2.2 : R * .5), r1 = cellR + R * (g.boss ? 1.6 : .6), d = r0 + (r1 - r0) * g.p, w = Math.sin(clock * 1.3 + g.seed) * 9 * (1 - g.p);
  return [cx + Math.cos(g.a) * d - Math.sin(g.a) * w, cy + Math.sin(g.a) * d + Math.cos(g.a) * w];
}

/* ---------- drawing ---------- */
function trace(c, id, x, y, r, upto = 1) {
  const p = Shapes.list[id].pts, n = p.length - 1, end = n * upto;
  c.beginPath(); c.moveTo(x + p[0][0] * r, y + p[0][1] * r);
  let q = p[0];
  for (let i = 1; i <= Math.ceil(end); i++) { const f = Math.min(1, end - i + 1); q = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; c.lineTo(x + q[0] * r, y + q[1] * r); }
  c.stroke(); return [x + q[0] * r, y + q[1] * r];
}
function badge(id, x, y, r, rest = [], hot) {
  rest.forEach((s, i) => { // shapes still underneath, as smaller beads
    const bx = x + r * 1.25 + i * r * .95, br = r * .52;
    if (i > 2) return;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(bx, y, br, 0, TAU); ctx.fill();
    ctx.strokeStyle = CREAM; ctx.lineWidth = 1.8; ctx.lineCap = ctx.lineJoin = 'round'; trace(ctx, s, bx, y, br * .55);
  });
  ctx.fillStyle = hot ? CREAM : INK; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = hot ? INK : CREAM; ctx.lineWidth = Math.max(2.6, r * .15); ctx.lineCap = ctx.lineJoin = 'round';
  trace(ctx, id, x, y, r * .56);
}
const BODY = [ // outline radius for each strain at angle a
  (a, t) => 1 + .07 * Math.sin(a * 9 + t),
  (a, t) => 1 / Math.hypot(Math.cos(a) / 1.3, Math.sin(a) / .84) + .03 * Math.sin(a * 2 + t * 2),
  a => .88 + .24 * Math.max(0, Math.cos(a * 7)) ** 8,
  (a, t) => 1 + .13 * Math.sin(a * 3 + t * 1.4) + .07 * Math.sin(a * 5 - t),
  a => .9 + .2 * Math.max(0, Math.cos(a * 3 + Math.PI / 2)) ** 2,
];
function germ(c, x, y, r, kind, gen, t, o = {}) {
  const [base, shade] = o.boss ? ['#fff3e2', '#d9a58f'] : HUES[kind], f = BODY[o.boss ? 0 : kind];
  const path = (dx = 0, dy = 0, k = 1) => { c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, q = f(a, t * 2) * r * k; c.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q); } c.closePath(); };
  path(r * .14, r * .24); c.fillStyle = '#6d0b2466'; c.fill();
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(1.6, r * .09);
  if (kind === 1 && !o.boss) for (const s of [-.35, .35]) { c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(x - r * (1.2 + i * .1), y + r * s + Math.sin(i * .9 - t * 9) * r * .12); c.stroke(); }
  const spikes = o.boss ? 13 : Math.min(gen, 5) * 3; // each mutation grows more spikes
  for (let i = 0; i < spikes; i++) { const a = i / spikes * TAU + t * .3, q = f(a, t * 2) * r; c.beginPath(); c.moveTo(x + Math.cos(a - .16) * q * .92, y + Math.sin(a - .16) * q * .92); c.lineTo(x + Math.cos(a) * q * 1.34, y + Math.sin(a) * q * 1.34); c.lineTo(x + Math.cos(a + .16) * q * .92, y + Math.sin(a + .16) * q * .92); c.fillStyle = shade; c.fill(); c.stroke(); }
  path(); c.fillStyle = o.flash ? '#fff' : shade; c.fill();
  if (!o.flash) { c.save(); c.clip(); path(-r * .14, -r * .16, .97); c.fillStyle = base; c.fill(); c.fillStyle = '#ffffff99'; c.beginPath(); c.ellipse(x - r * .42, y - r * .52, r * .22, r * .12, -.6, 0, TAU); c.fill(); c.restore(); }
  path(); c.stroke();
  const lx = (o.lx || 0) * r * .09, ly = (o.ly || 0) * r * .09, blink = Math.sin(t * 1.7 + r) > .985 ? .1 : 1;
  for (const s of kind === 3 && !o.boss ? [0] : [-1, 1]) {
    const e = s ? r * .25 : r * .34, ex = x + s * r * .32, ey = y - r * .08;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, e, e * blink, 0, 0, TAU); c.fill(); c.lineWidth = Math.max(1, r * .05); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.ellipse(ex + lx, ey + ly, e * .52, e * .52 * blink, 0, 0, TAU); c.fill();
  }
  c.lineWidth = Math.max(1.5, r * .08); c.beginPath();
  if (o.boss || kind === 4) { c.moveTo(x - r * .3, y + r * .36); for (let i = 1; i <= 6; i++) c.lineTo(x - r * .3 + i * r * .1, y + r * (i % 2 ? .5 : .36)); }
  else c.arc(x, y + r * .3, r * .2, .15, Math.PI - .15);
  c.stroke();
  if (gen > 0 || o.boss) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * .56, y - r * .5); c.lineTo(x + s * r * .12, y - r * .3); c.stroke(); }
}
function cell() {
  const hp = sim.hp, hurt = clock - hurtAt < .5, joy = clock - happyAt < .8, r = cellR * (1 + Math.sin(clock * 2.2) * .02 + (joy ? .05 : 0));
  const blob = (dx, dy, k) => { ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, q = r * k * (1 + .025 * Math.sin(a * 4 + clock * 1.6) + (hurt ? .05 * Math.sin(a * 9 + clock * 40) : 0)); ctx.lineTo(cx + dx + Math.cos(a) * q, cy + dy + Math.sin(a) * q); } ctx.closePath(); };
  blob(r * .1, r * .16, 1); ctx.fillStyle = '#6d0b2466'; ctx.fill();
  blob(0, 0, 1); ctx.fillStyle = hurt ? '#ff9c8f' : '#f0bfae'; ctx.fill();
  ctx.save(); ctx.clip(); blob(-r * .07, -r * .09, .97); ctx.fillStyle = hurt ? '#ffd0c4' : '#fff0df'; ctx.fill(); ctx.restore();
  blob(0, 0, 1); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  // Five mitochondria are the lives.
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * .52, x = cx + Math.cos(a) * r * .72, y = cy + Math.sin(a) * r * .72;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, r * .16, r * .1, 0, 0, TAU);
    ctx.fillStyle = i < hp ? '#e8324f' : '#d9b7a5'; ctx.fill();
    if (i < hp) { ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  }
  ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.4, r * .06);
  for (const s of [-1, 1]) {
    const x = cx + s * r * .3, y = cy + r * .02;
    ctx.beginPath();
    if (hurt) { ctx.moveTo(x - r * .09, y - r * .08); ctx.lineTo(x + r * .09 * s, y); ctx.lineTo(x - r * .09, y + r * .08); ctx.stroke(); }
    else if (joy) { ctx.arc(x, y + r * .05, r * .1, Math.PI, 0); ctx.stroke(); }
    else { ctx.arc(x, y, r * .085, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ff9d95'; ctx.beginPath(); ctx.arc(cx + s * r * .52, cy + r * .24, r * .1, 0, TAU); ctx.fill(); ctx.fillStyle = INK;
  }
  ctx.beginPath(); if (hurt) ctx.ellipse(cx, cy + r * .34, r * .1, r * .14, 0, 0, TAU); else if (hp < 3) ctx.arc(cx, cy + r * .44, r * .14, Math.PI * 1.15, Math.PI * 1.85); else ctx.arc(cx, cy + r * .2, r * .16, .2, Math.PI - .2); ctx.stroke();
}
function label(s, x, y, size, color = CREAM, a = 1, face = '"Darumadrop One",Nunito,sans-serif') {
  ctx.globalAlpha = a; ctx.font = `800 ${size}px ${face}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = size * .2; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.globalAlpha = 1;
}
function tray() {
  const on = sim.active(), small = H < 520, w = Math.min(104, (W - 24) / 5), h = small ? 54 : 74, x0 = W / 2 - w * on.length / 2, y = H - h - 5;
  for (const [i, s] of on.entries()) {
    const near = s.res >= LEARN - 1, k = clock - (trayHit[s.i] ?? -9), hop = k < .25 && !calm ? -Math.sin(k / .25 * Math.PI) * 5 : 0, wob = near && !calm ? Math.sin(clock * 16) * 1.2 : 0;
    const x = x0 + i * w + 3 + wob, yy = y + hop, bw = w - 6;
    ctx.fillStyle = near ? '#cf2944' : '#072b2e'; ctx.beginPath(); ctx.roundRect(x, yy, bw, h, 14); ctx.fill();
    germ(ctx, x + bw * .28, yy + h * .37, h * .19, s.i, s.gen, clock * .4 + i);
    ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round'; trace(ctx, s.shape, x + bw * .7, yy + h * .37, h * .17);
    const pw = (bw - 16) / LEARN;
    for (let p = 0; p < LEARN; p++) { ctx.fillStyle = p < s.res ? SUN : '#ffffff30'; ctx.beginPath(); ctx.roundRect(x + 8 + p * pw + 1, yy + h - (small ? 11 : 15), pw - 2, small ? 5 : 7, 3); ctx.fill(); }
  }
}
function ribbon(p, color, w, a = 1) {
  ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  ctx.lineTo(...p[p.length - 1]); ctx.stroke(); ctx.globalAlpha = 1;
}
function antibody(x, y, a, s) { // the little Y that flies out at each target
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.lineCap = 'round';
  for (const [c, w] of [[INK, s * .62], [CREAM, s * .3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, s); ctx.lineTo(0, 0); ctx.lineTo(-s * .7, -s * .8); ctx.moveTo(0, 0); ctx.lineTo(s * .7, -s * .8); ctx.stroke(); }
  ctx.restore();
}
function render() {
  ctx.drawImage(bg, 0, 0, W, H);
  ctx.save();
  if (shake > 0 && !calm) ctx.translate(Math.sin(clock * 71) * shake, Math.cos(clock * 83) * shake);
  cell();
  if (mut) { // big demonstration of the new shape
    const k = clamp(mut.t / 1.0, 0, 1), r = Math.min(dish.w, dish.h) * .3;
    ctx.fillStyle = '#2b071699'; ctx.beginPath(); ctx.roundRect(dish.x + 10, dish.y + 13, dish.w - 20, dish.h - 20, dish.r - 10); ctx.fill();
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = r * .13; ctx.strokeStyle = '#ffffff2b'; trace(ctx, mut.to, cx, cy, r);
    ctx.strokeStyle = HUES[mut.strain][0]; const q = trace(ctx, mut.to, cx, cy, r, ease(k)); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(...q, r * .11, 0, TAU); ctx.fill();
  }
  const all = sim.germs.map(g => ({ g, at: place(g) })), front = all.slice().sort((a, b) => a.g.p - b.g.p);
  for (const { g, at: [x, y] } of front) {
    const r = R * (g.boss ? 2 : 1) * Math.min(1, .3 + (sim.t - g.born) * 2.5 + (mode === 'title' ? 1 : 0)), d = Math.hypot(cx - x, cy - y) || 1;
    if (g.p > .72) { ctx.strokeStyle = CREAM; ctx.globalAlpha = calm ? .7 : .45 + .4 * Math.sin(clock * 12); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    germ(ctx, x, y, r, g.body, sim.strains[g.body].gen, clock + g.seed, { boss: g.boss, flash: sim.t - g.flash < .09, lx: (cx - x) / d, ly: (cy - y) / d });
  }
  for (const f of flying) if (f.dead) germ(ctx, f.x, f.y, f.r, f.g.body, sim.strains[f.g.body].gen, clock + f.g.seed, { boss: f.g.boss });
  for (const { g, at: [x, y] } of front) {
    const r = B * (g.boss ? 1.35 : 1), up = R * (g.boss ? 2 : 1) + r * .95, by = y - up < dish.y + r - 6 ? y + up : y - up, ch = g.chain.map(i => sim.strains[i].shape);
    badge(ch[0], clamp(x, dish.x + r + 8, dish.x + dish.w - r - 8 - Math.min(3, ch.length - 1) * r), by, r, ch.slice(1));
  }
  for (const f of flying) { const k = ease(clamp(f.t / f.len, 0, 1)); antibody(cx + (f.x - cx) * k, cy + (f.y - cy) * k, Math.atan2(f.y - cy, f.x - cx), B * .75); }
  for (const b of bits) { ctx.globalAlpha = 1 - b.t / b.len; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 - b.t / b.len * .6), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const g of ghosts) {
    const k = g.t / g.len;
    if (g.id) { ctx.globalAlpha = 1 - k; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = CREAM; ctx.lineWidth = 9 * (1 - k * .5); trace(ctx, g.id, g.x, g.y, g.r * (1 + k * .25)); ctx.globalAlpha = 1; }
    else ribbon(g.p.map(q => [q[0] + (calm ? 0 : Math.sin(k * 30) * 5 * (1 - k)), q[1]]), INK, 7, (1 - k) * .7);
  }
  if (stroke?.length > 1) { ribbon(stroke, '#2b071688', 13); ribbon(stroke, CREAM, 7); }
  for (const t of texts) label(t.s, clamp(t.x, 60, W - 60), t.y - ease(t.t / t.len) * 34, t.size, t.c, clamp((t.len - t.t) * 4, 0, 1));
  const big = clamp(W * .075, 26, 46);
  if (mut) {
    const a = clamp(mut.t * 8, 0, 1), y = Math.max(dish.y + dish.h * .13, dish.y + 40);
    label('Mutated!', cx, y, big, HUES[mut.strain][0], a);
    label(`${cap(Shapes.list[mut.from].name)} is useless now. Draw this.`, cx, y + big * .85 + 4, clamp(W * .045, 16, 22), CREAM, a, 'Nunito,sans-serif');
  } else if (banner) label(banner.s, cx, dish.y + dish.h * .22, big, CREAM, clamp(Math.min(banner.t * 6, (banner.len - banner.t) * 4), 0, 1));
  if (mode === 'title') { // a fingertip showing the first stroke
    const k = calm ? 1 : clamp((clock % 1.8) / .9, 0, 1), y = cy + cellR + Math.min(52, dish.h * .09), r = 46;
    ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff33'; trace(ctx, 'flat', cx, y, r); ctx.strokeStyle = CREAM;
    const q = trace(ctx, 'flat', cx, y, r, Math.max(.01, ease(k))); ctx.fillStyle = SUN; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(...q, 11, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (mode !== 'title') tray();
}
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- flow ---------- */
const hint = s => { $('hint').hidden = !s; if (s) $('hint').textContent = s; };
function hintOnce(k, s) { if (hints[k]) return; hints[k] = 1; hint(s); clearTimeout(hints.timer); hints.timer = setTimeout(() => hint(''), 5200); }
function clearFx() { ghosts = []; bits = []; texts = []; flying = []; muts = []; mut = banner = stroke = pid = null; shake = 0; trayHit = []; hurtAt = happyAt = -9; clearTimeout(hints.timer); hint(''); }
function title() {
  clearFx(); sim = new Sim(); mode = 'title'; $('card').hidden = true; $('title').hidden = false; $('hud').style.visibility = 'hidden';
  sim.germs.push({ id: 0, a: W > H ? -.12 : -.5, p: .42, kick: 0, time: 1e9, body: 0, chain: [0], boss: false, born: -9, seed: 1, flash: -9 });
}
function begin(from) {
  $('title').hidden = true; $('card').hidden = true; $('hud').style.visibility = ''; mode = 'play';
  if (from) { clearFx(); sim = Sim.load(from); } else if (sim.wave) { clearFx(); sim = new Sim(); sim.startWave(1); } else sim.startWave(1);
  hud();
}
function hud() { $('wave').textContent = `Wave ${sim.wave}`; $('score').textContent = `${sim.score.toLocaleString('en')} points`; $('pause').style.visibility = mode === 'play' ? '' : 'hidden'; }
function card(h, p, rows, b1, f1, b2, f2) {
  $('ct').textContent = h; $('cp').textContent = p;
  $('cd').replaceChildren(...rows.flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; }));
  $('cd').hidden = !rows.length;
  $('b1').textContent = b1; $('b1').onclick = f1; $('b2').hidden = !b2; $('b2').textContent = b2 || ''; $('b2').onclick = f2 || null;
  stroke = pid = null; $('card').hidden = false; hud(); $('b1').focus();
}
function pause() {
  if (mode !== 'play') return; mode = 'paused'; hint('');
  card('Paused', 'Draw the shape a germ wears. Each drawing fills that strain’s bar, and a full bar means it mutates. Hit three or more with one drawing and the bar stays put.', [], 'Resume', resume, 'Restart', () => { hints = {}; begin(); });
}
function resume() { if (mode !== 'paused') return; mode = 'play'; $('card').hidden = true; hud(); }
function report() {
  const top = Object.entries(sim.drawn).sort((a, b) => b[1] - a[1])[0];
  return [['Score', sim.score.toLocaleString('en')], ['Best score', best.toLocaleString('en')], ['Germs destroyed', sim.kills], ['Most hit with one drawing', sim.bestHit], ['Mutations you caused', sim.mutations], ...(top ? [['Shape you drew most', `${cap(Shapes.list[top[0]].name)}, ${top[1]} times`]] : [])];
}
function saveBest() { const nu = sim.score > best; if (nu) { best = sim.score; store.set('best', best); } return nu; }
function finish(won) {
  mode = 'end'; hint(''); const nu = saveBest();
  if (won) card('Outbreak contained', 'You held the dish for eight waves. The germs are still learning, if you want to see how long you last.', report(), 'Keep going', () => { mode = 'play'; $('card').hidden = true; hud(); }, 'Play again', () => begin());
  else card('The cell is lost', `You reached wave ${sim.wave}.${nu ? ' That’s your best score yet.' : ''}`, report(), 'Play again', () => begin());
}
function pop(x, y, r, c, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 220; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * (.12 + Math.random() * .25), c: i % 4 ? c : CREAM, t: 0, len: .35 + Math.random() * .35 }); } }
let ending = null;
function events() {
  for (const e of sim.events.splice(0)) {
    if (e.type === 'wave') { banner = { s: e.n % 4 ? `Wave ${e.n}` : `Wave ${e.n}: superbug`, t: 0, len: 1.7 }; if (e.n === 1) hintOnce('a', 'Draw the shape a germ is wearing before it reaches the cell'); if (e.n === 3) hintOnce('d', 'Some germs now wear a second shape under the first'); if (e.n === 4) hintOnce('e', 'The superbug wears a whole stack. Keep drawing its top shape'); }
    if (e.type === 'hit') {
      trayHit[e.strain] = clock; if (e.clean) happyAt = clock;
      for (const { g, dead } of e.marks) { const [x, y] = place(g); flying.push({ g, dead, x, y, r: R * (g.boss ? 2 : 1), t: 0, len: .16, n: e.n, strain: e.strain }); }
      e.marks.forEach((_, i) => tone(SCALE[Math.min(i + (e.n > 2 ? 2 : 0), 7)], SCALE[Math.min(i + (e.n > 2 ? 2 : 0), 7)] * 1.5, .16, 'triangle', .5, .12 + i * .055));
      if (e.n > 1) texts.push({ s: e.clean ? `${e.n} at once!` : 'Double', x: cx, y: cy - cellR - 26, size: e.clean ? 32 : 24, c: e.clean ? SUN : CREAM, t: 0, len: 1 });
      if (sim.casts > 2) hintOnce('b', 'One drawing hits every germ wearing that shape');
      if (sim.casts > 5) hintOnce('c', 'Repeating a shape fills its bar below. Hit three at once and it won’t fill');
    }
    if (e.type === 'miss') { tone(170, 110, .16, 'square', .15); const p = ghosts[ghosts.length - 1]; if (p) texts.push({ s: e.retired ? 'They’re immune to that' : 'No match', x: p.x, y: p.y, size: 21, c: CREAM, t: 0, len: .9 }); }
    if (e.type === 'mutate') { muts.push({ ...e, t: 0 }); }
    if (e.type === 'hurt') { hurtAt = clock; shake = 11; const [x, y] = place(e.g); pop(x, y, R, '#e8324f', 16); tone(220, 55, .4, 'sawtooth', .4); navigator.vibrate?.(60); }
    if (e.type === 'clear') { banner = { s: e.healed ? 'Dish clear. Cell healed' : 'Dish clear', t: 0, len: 1.9 }; happyAt = clock; [0, 2, 4, 5].forEach((n, i) => tone(SCALE[n], SCALE[n], .22, 'triangle', .35, i * .09)); }
    if (e.type === 'win' || e.type === 'lose') { ending = { won: e.type === 'win', t: 0 }; if (e.type === 'lose') [523, 440, 349, 262].forEach((f, i) => tone(f, f * .97, .3, 'triangle', .4, i * .16)); }
  }
}
function tick(dt) {
  clock += dt;
  const live = mode === 'play' && !document.hidden;
  if (mode === 'paused') return;
  if (live) {
    if (!mut && muts.length) { mut = muts.shift(); tone(110, 420, .5, 'sawtooth', .3); tone(90, 300, .6, 'square', .12, .08); }
    $('hint').style.opacity = mut ? 0 : 1;
    if (mut && (mut.t += dt) > 1.7) mut = null;
    sim.step(dt * (mut ? .12 : 1)); events(); hud();
    if (ending && (ending.t += dt) > .9) { const w = ending.won; ending = null; finish(w); }
  }
  shake = Math.max(0, shake - dt * 30);
  if (banner && (banner.t += dt) > banner.len) banner = null;
  for (const f of flying) if ((f.t += dt) >= f.len) { f.done = 1; pop(f.x, f.y, f.r, f.dead ? HUES[f.g.body][0] : CREAM, f.dead ? 14 : 5); }
  flying = flying.filter(f => !f.done);
  for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .95; b.vy *= .95; }
  for (const l of [ghosts, texts]) for (const o of l) o.t += dt;
  const alive = o => o.t < o.len; bits = bits.filter(alive); ghosts = ghosts.filter(alive); texts = texts.filter(alive);
}
function submit(p) {
  const act = sim.active().map(s => s.shape), id = Shapes.recognize(p, act);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  if (Shapes.length(p) < 14) return; // a tap
  const g = { x: (box[0] + box[1]) / 2, y: (box[2] + box[3]) / 2, r: Math.max(24, box[1] - box[0], box[3] - box[2]) / 2, t: 0, len: .38, p };
  const hits = id && sim.germs.some(k => sim.front(k).shape === id);
  if (hits) g.id = id;
  ghosts.push(g);
  if (mode === 'title') {
    if (hits) { sim.cast(id); events(); ending = null; sim.casts = 0; begin(); }
    else { $('prompt').textContent = 'Nearly. Press, drag a flat line sideways, then let go.'; tone(170, 110, .16, 'square', .15); }
    return;
  }
  if (id) sim.cast(id); else { sim.emit('miss', { shape: null }); }
  events();
}

/* ---------- input ---------- */
const drawable = () => mode === 'title' || (mode === 'play' && !sim.over);
cv.addEventListener('pointerdown', e => {
  wake(); if (pid !== null || !drawable() || e.button > 0) return;
  e.preventDefault(); pid = e.pointerId; stroke = [[e.clientX, e.clientY]]; try { cv.setPointerCapture(pid); } catch {}
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== pid || !stroke) return;
  const list = e.getCoalescedEvents?.() || [];
  for (const q of list.length ? list : [e]) { const l = stroke[stroke.length - 1]; if (Math.hypot(q.clientX - l[0], q.clientY - l[1]) > 2 && stroke.length < 1500) stroke.push([q.clientX, q.clientY]); }
});
cv.addEventListener('pointerup', e => { wake(); if (e.pointerId !== pid) return; const p = stroke; stroke = pid = null; if (p?.length > 1 && drawable()) submit(p); });
for (const n of ['pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { if (e.pointerId === pid) stroke = pid = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.key === 'Escape' || e.key.toLowerCase() === 'p') mode === 'paused' ? resume() : pause();
  else if (e.key.toLowerCase() === 'm') $('mute').click();
});
$('pause').onclick = pause;
$('mute').onclick = () => { wake(); muted = !muted; store.set('muted', muted ? '1' : '0'); sound(); };
function sound() { $('waves').style.display = muted ? 'none' : ''; $('mute').setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound'); }
document.addEventListener('visibilitychange', () => document.hidden && pause());
addEventListener('blur', pause);
addEventListener('resize', () => { layout(); render(); });

/* ---------- start ---------- */
let last = 0;
function frame(now) { const dt = clamp((now - last) / 1000, 0, .05); last = now; tick(dt); render(); requestAnimationFrame(frame); }
function start(data) {
  sound(); layout(); title();
  if (data?.wave) { begin(data); pause(); }
  requestAnimationFrame(t => { last = t; frame(t); });
}
window.outbreakLab = { get sim() { return sim; }, get mode() { return mode; }, get slow() { return !!mut; } };
const hot = window.claude?.hot;
hot?.snapshot?.(() => sim && sim.wave && !sim.over ? sim.save() : {});
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
