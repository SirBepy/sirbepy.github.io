// Everything you see. Reads the game state, never changes it.
const Draw = (() => {
  const cv = document.getElementById('view'), g = cv.getContext('2d'), T = 6.28318, INK = '#3b0b2e', GOO = '#b8f21d', DGOO = '#6fae00';
  const LOOK = [
    { bg: '#ff9fb0', cell: '#ffb6c2', nuc: '#d96a94', wall: '#c43a63', deep: '#9e2450' },
    { bg: '#ffab8c', cell: '#ffc1a6', nuc: '#d97a72', wall: '#b84a56', deep: '#8f3049' },
    { bg: '#a92a58', cell: '#bd3a67', nuc: '#7f1746', wall: '#6d123d', deep: '#4d0a2d' },
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, zoom = 1, bg = null, bx = null, parts = [], rings = [], zaps = [], words = [], shake = 0, red = 0, beat = 0, pulse = 0;
  let W0 = 0, H0 = 0; const cam = { x: 0, y: 0 }, M = 400, Q = .6;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr;
    zoom = Math.max(.42, Math.sqrt(w * h / (1240 * 780))); zoom = Math.min(zoom, w / 560, 1.7);
  }
  addEventListener('resize', size); size();

  function blobPath(c, x, y, r, n, amp, ph, rot = 0, sx = 1, sy = 1) {
    const pts = []; for (let i = 0; i < n; i++) { const a = i / n * T, q = r * (1 + amp * Math.sin(ph + i * 2.4)), px = Math.cos(a) * q * sx, py = Math.sin(a) * q * sy; pts.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]); }
    smooth(c, pts);
  }
  function smooth(c, p) {
    const n = p.length; c.beginPath(); c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
    for (let i = 0; i < n; i++) { const b = p[(i + 1) % n]; c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + b[0]) / 2, (p[i][1] + b[1]) / 2); } c.closePath();
  }
  const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, T); c.fillStyle = f; c.fill(); };

  // Tissue is painted once per stage. Infection is then painted onto it and stays there.
  function stage(S) {
    W0 = S.W; H0 = S.H; const L = LOOK[S.stage], R = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + S.stage * 19) * 43758.5; return v - Math.floor(v); };
    bg = document.createElement('canvas'); bg.width = (S.W + 2 * M) * Q; bg.height = (S.H + 2 * M) * Q; bx = bg.getContext('2d'); bx.scale(Q, Q); bx.translate(M, M);
    bx.fillStyle = L.deep; bx.fillRect(-M, -M, S.W + 2 * M, S.H + 2 * M);
    const edge = o => { const p = []; const n = 14; for (let i = 0; i < n; i++) p.push([i / n * S.W, -o - R(i, 1, 9) * 26]); for (let i = 0; i < n; i++) p.push([S.W + o + R(i, 2, 9) * 26, i / n * S.H]); for (let i = 0; i < n; i++) p.push([S.W - i / n * S.W, S.H + o + R(i, 3, 9) * 26]); for (let i = 0; i < n; i++) p.push([-o - R(i, 4, 9) * 26, S.H - i / n * S.H]); return p; };
    smooth(bx, edge(64)); bx.fillStyle = L.wall; bx.fill(); smooth(bx, edge(14)); bx.fillStyle = L.bg; bx.fill(); bx.save(); bx.clip();
    const s = 150, v = (i, j) => [i * s + (j % 2 ? s / 2 : 0) + (R(i, j, 1) - .5) * 80, j * s * .8 + (R(i, j, 2) - .5) * 60];
    for (let j = -1; j < S.H / s / .8 + 1; j++) for (let i = -1; i < S.W / s + 1; i++) {
      const o = j % 2 ? 1 : 0, q = [v(i, j), v(i + 1, j), v(i + o, j + 1)].concat([]), q2 = [v(i + 1, j), v(i + 1 + o, j + 1), v(i + o, j + 1)];
      for (const t of [q, q2]) {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; const pts = [];
        for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3]; pts.push([cx + (a[0] - cx) * .86, cy + (a[1] - cy) * .86], [cx + ((a[0] + b[0]) / 2 - cx) * .98, cy + ((a[1] + b[1]) / 2 - cy) * .98]); }
        smooth(bx, pts); bx.fillStyle = L.cell; bx.fill(); blobPath(bx, cx, cy, 9 + R(i, j, 5) * 5, 7, .15, i + j); bx.fillStyle = L.nuc; bx.globalAlpha = .45; bx.fill(); bx.globalAlpha = 1;
      }
    }
    bx.restore(); parts = []; rings = []; zaps = []; words = []; cam.x = S.p.x + 120; cam.y = S.p.y; shake = red = 0;
  }
  function splat(x, y, r) {
    bx.save(); bx.beginPath(); bx.rect(-6, -6, W0 + 12, H0 + 12); bx.clip(); bx.globalAlpha = .8; bx.fillStyle = '#a5dc2a'; blobPath(bx, x, y, r * .62, 11, .2, Math.random() * 9); bx.fill();
    for (let i = 0; i < 9; i++) { const a = Math.random() * T, d = r * (.6 + Math.random() * .5); dot(bx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.04 + Math.random() * .1), '#a5dc2a'); }
    bx.globalAlpha = .7; bx.fillStyle = '#8cc21a'; for (let i = 0; i < 5; i++) { const a = Math.random() * T, d = r * .4 * Math.random(); blobPath(bx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * .09, 7, .15, i); bx.fill(); }
    bx.restore();
  }
  function spray(x, y, n, sp, col, r = 6) { for (let i = 0; i < n && parts.length < 420; i++) { const a = Math.random() * T, v = sp * (.25 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * (.4 + Math.random()), t: .35 + Math.random() * .45, col }); } }
  const COL = { red: '#e8283c', platelet: '#ffd98a', muscle: '#ff7a4d', nerve: '#ffd21f', white: '#f1e6ff' };
  const say = (x, y, s, big) => words.push({ x, y, s, t: 1.1, big });
  function event(e, S) {
    const amp = still ? 0 : 1;
    if (e.t === 'burst') { spray(e.x, e.y, 26 + 40 * e.r, 420 + 300 * e.r, GOO, 9); spray(e.x, e.y, 14, 340, COL[e.k], 11); rings.push({ x: e.x, y: e.y, R: e.R, t: .4, m: .4, c: GOO }); splat(e.x, e.y, e.R * .75); shake = Math.max(shake, (7 + 15 * e.r) * amp); say(e.x, e.y - 40, e.forced ? 'Ruptured!' : e.ripe ? 'Ripe burst!' : e.r < .25 ? 'Too early' : 'Burst', e.ripe); }
    if (e.t === 'pop') { spray(e.x, e.y, 20, 360, GOO, 7); rings.push({ x: e.x, y: e.y, R: e.R, t: .3, m: .3, c: GOO }); splat(e.x, e.y, 70); shake = Math.max(shake, 5 * amp); }
    if (e.t === 'enter') { rings.push({ x: e.x, y: e.y, R: 80, t: .25, m: .25, c: '#fff' }); spray(e.x, e.y, 10, 200, GOO, 5); pulse = 1; }
    if (e.t === 'steal') say(e.x, e.y - 60, 'White cell stolen!', true);
    if (e.t === 'kill') spray(e.x, e.y, e.k === 'anti' ? 5 : 24, 260, e.k === 'anti' ? '#4a2b9c' : '#e3d2ff', e.k === 'anti' ? 4 : 9);
    if (e.t === 'eat') say(e.x, e.y - 40, 'Gulp', true);
    if (e.t === 'hurt' && e.n !== 0) { red = 1; shake = Math.max(shake, 9 * amp); spray(e.x, e.y, 10, 260, '#fff', 5); }
    if (e.t === 'hurt' && !e.n) red = Math.max(red, .6);
    if (e.t === 'use' && e.k === 'muscle') { rings.push({ x: e.x, y: e.y, R: 250, t: .3, m: .3, c: '#fff3ef' }); shake = Math.max(shake, 8 * amp); }
    if (e.t === 'zap') zaps.push({ p: e.pts, t: .2 });
    if (e.t === 'clot') { rings.push({ x: e.x, y: e.y, R: 80, t: .3, m: .3, c: '#ffd98a' }); spray(e.x, e.y, 14, 220, '#ffd98a', 8); }
    if (e.t === 'ram') { shake = Math.max(shake, 10 * amp); spray(e.x, e.y, 14, 320, '#fff', 6); }
    if (e.t === 'lost' || e.t === 'dead') { spray(e.x, e.y, 34, 380, e.t === 'dead' ? GOO : COL[e.k], 9); red = 1; if (e.t === 'lost') say(e.x, e.y - 40, 'Host lost', false); }
    if (e.t === 'beat') beat = 1;
    if (e.t === 'exit') { shake = 14 * amp; }
  }

  function eyes(x, y, s, mood, lx, ly, t, iris = INK) {
    for (const d of [-1, 1]) {
      const ex = x + d * s * .95, ey = y;
      if (mood === 'dazed') { g.strokeStyle = INK; g.lineWidth = s * .32; g.beginPath(); g.moveTo(ex - s * .5, ey - s * .5); g.lineTo(ex + s * .5, ey + s * .5); g.moveTo(ex + s * .5, ey - s * .5); g.lineTo(ex - s * .5, ey + s * .5); g.stroke(); continue; }
      const q = mood === 'mad' && d > 0 ? s * 1.08 : s * .85; dot(g, ex, ey, q, '#fff'); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, s * .18); g.stroke();
      dot(g, ex + lx * q * .4, ey + ly * q * .4, q * .5, iris); if (iris !== INK) dot(g, ex + lx * q * .4, ey + ly * q * .4, q * .24, INK);
      if (mood === 'calm') { g.beginPath(); g.arc(ex, ey, q, Math.PI, T); g.fillStyle = 'rgba(59,11,46,.55)'; g.fill(); }
      if (mood === 'angry') { g.lineWidth = s * .38; g.beginPath(); g.moveTo(ex - d * s * .9, ey - s * .5); g.lineTo(ex + d * s * .9, ey - s * 1.25); g.stroke(); }
    }
  }
  function mix(a, b, t) { const f = (s, i) => parseInt(s.substr(1 + i * 2, 2), 16); let o = 'rgb('; for (let i = 0; i < 3; i++) o += Math.round(f(a, i) + (f(b, i) - f(a, i)) * t) + (i < 2 ? ',' : ')'); return o; }
  const out = (f, lw = 4) => { g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };

  function cell(c, t, S) {
    const inf = c.host ? c.ripe * .75 : c.inf ? .65 : 0, col = mix(COL[c.k], GOO, inf), wob = t * (c.host ? 5 + 9 * c.ripe : 1.6) + c.id;
    let r = c.r * (1 + (c.host ? .22 * c.ripe : 0)) * Math.min(1, c.age * 3 + .3), x = c.x, y = c.y;
    if (c.host) { r *= 1 + .16 * pulse; if (c.ripe > .7 || c.inf) { x += Math.sin(t * 71) * 3 * c.ripe; y += Math.cos(t * 63) * 3 * c.ripe; } } else if (c.inf) r *= 1.08 + .08 * Math.sin(t * 26);
    const v = Math.hypot(c.vx, c.vy), st = c.host ? Math.min(.28, v / 2600) : 0, rot = v > 5 && c.host ? Math.atan2(c.vy, c.vx) : c.a;
    dot(g, x + 7, y + 11, r * .98, 'rgba(59,11,46,.2)');
    const face = [0, 0];
    if (c.k === 'red') {
      blobPath(g, x, y, r, 10, .035, wob, rot, 1 + st, 1 - st); out(col); blobPath(g, x, y + r * .04, r * .6, 9, .05, wob, rot, 1 + st, 1 - st); g.fillStyle = mix('#b8112c', DGOO, inf); g.fill();
    } else if (c.k === 'platelet') {
      const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * T + t * .3, q = r * (i % 2 ? .8 : 1.32 + .1 * Math.sin(wob + i)); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } smooth(g, p); out(col);
      for (let i = 0; i < 4; i++) dot(g, x + Math.cos(i * 1.7 + c.id) * r * .62, y + Math.sin(i * 1.7 + c.id) * r * .62, r * .1, mix('#e08a2a', DGOO, inf));
    } else if (c.k === 'muscle') {
      const R = c.host ? rot : c.a * .4; blobPath(g, x, y, r, 12, .02, wob, R, 1.35, .74); out(col, 5);
      g.save(); g.clip(); g.translate(x, y); g.rotate(R); g.strokeStyle = mix('#cf4424', DGOO, inf); g.lineWidth = 6; for (let i = -3; i < 4; i++) if (Math.abs(i) > .5) { g.beginPath(); g.moveTo(i * r * .36, -r); g.quadraticCurveTo(i * r * .36 + 9, 0, i * r * .36, r); g.stroke(); } g.restore();
    } else if (c.k === 'nerve') {
      for (const [lw, cl] of [[13, INK], [6, col]]) { g.strokeStyle = cl; g.lineWidth = lw; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * T + c.id + Math.sin(wob * .6 + i) * .18, q = r * 1.65; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .3) * q * .7, y + Math.sin(a + .3) * q * .7, x + Math.cos(a) * q, y + Math.sin(a) * q); g.stroke(); } }
      blobPath(g, x, y, r * .88, 9, .07, wob); out(col);
    } else white(x, y, r, wob, col, mix('#8e62cf', DGOO, inf), c.dash > 0, Math.atan2(c.dy, c.dx));
    if (c.host) { // the virus brood inside is the timer: the cell fills with goo
      const n = Math.floor(c.ripe * 9); for (let i = 0; i < n; i++) { const a = i * 2.4 + t * 1.3, q = r * (.25 + .5 * ((i * .37) % 1)); dot(g, x + Math.cos(a) * q, y + Math.sin(a) * q, 4.5, '#e6ff7a'); }
    }
    const lx = c.host ? S.p.aim.x : Math.cos(c.a), ly = c.host ? S.p.aim.y : Math.sin(c.a);
    eyes(x + (c.host ? lx * 5 : 0), y - r * .08, r * (c.k === 'white' ? .24 : .27), c.host || c.inf ? 'mad' : 'calm', lx, ly, t, c.host ? '#5f9a00' : INK);
    if (c.host) {
      const cy = y + r * .36; g.strokeStyle = INK; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.arc(x + lx * 5, cy - r * .12, r * .22, .3, Math.PI - .3); g.stroke();
      const R = r * (c.k === 'muscle' || c.k === 'nerve' ? 1.42 : 1.2) + 12; // ring: how ripe; bar: how healthy
      g.lineCap = 'butt'; g.lineWidth = 9; g.strokeStyle = 'rgba(59,11,46,.35)'; g.beginPath(); g.arc(x, y, R, 0, T); g.stroke();
      g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x, y, R, T * .75 - T / 4, T - T / 4); g.stroke();
      g.strokeStyle = c.ripe > .75 ? (Math.sin(t * 24) > 0 ? '#fff' : GOO) : GOO; g.beginPath(); g.arc(x, y, R, -T / 4, -T / 4 + T * Math.min(1, c.ripe)); g.stroke();
      const hp = Math.max(0, c.hp / c.max); g.fillStyle = INK; g.fillRect(x - 32, y + R + 9, 64, 11); g.fillStyle = hp < .35 ? '#ff2b4e' : '#fff3ef'; g.fillRect(x - 29, y + R + 12, 58 * hp, 5);
    }
  }
  function white(x, y, r, wob, col, nuc, open, dir) {
    blobPath(g, x, y, r, 13, .075, wob); out(col, 5);
    for (let i = 0; i < 3; i++) { blobPath(g, x + Math.cos(i * 2.1 + .5) * r * .36, y + r * .16 + Math.sin(i * 2.1 + .5) * r * .3, r * .32, 8, .08, wob + i); g.fillStyle = nuc; g.fill(); }
    if (open) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 1.05, dir - .6, dir + .6); g.closePath(); g.fillStyle = INK; g.fill(); }
  }
  function foe(f, t, S) {
    const dz = f.daze > 0; let x = f.x, y = f.y; const lx = Math.cos(f.a), ly = Math.sin(f.a);
    if (f.k === 'anti') {
      const a = f.stuck ? f.sa + Math.PI : f.a, wg = Math.sin(t * 14 + f.id) * .15; g.save(); g.translate(x, y); g.rotate(a + wg);
      for (const [lw, cl] of [[10, INK], [5, '#7d5cff']]) { g.strokeStyle = cl; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15, 0); g.lineTo(0, 0); g.lineTo(12, -11); g.moveTo(0, 0); g.lineTo(12, 11); g.stroke(); } g.restore(); return;
    }
    dot(g, x + 7, y + 11, f.r, 'rgba(59,11,46,.2)');
    if (f.k === 'white') {
      const near = !dz && Math.hypot(S.p.x - x, S.p.y - y) < 150 && !(S.p.host && S.p.host.k === 'white');
      white(x, y, f.r, t * 2.4 + f.id, dz ? '#ded6ea' : '#f1e6ff', '#8e62cf', near, f.a); eyes(x - lx * (near ? 16 : 0), y - f.r * .15 - ly * (near ? 12 : 0), 11, dz ? 'dazed' : 'angry', lx, ly, t);
      if (dz) { g.setLineDash([12, 9]); g.lineDashOffset = -t * 40; g.lineWidth = 5; g.strokeStyle = GOO; g.beginPath(); g.arc(x, y, f.r + 14, 0, T); g.stroke(); g.setLineDash([]); }
      return;
    }
    if (f.st === 'aim') { const fl = f.tm < .28; g.save(); g.globalAlpha = fl ? .9 : .4; g.strokeStyle = '#ff2b4e'; g.lineWidth = fl ? 10 : 5; g.setLineDash([22, 12]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + f.dx * 450, y + f.dy * 450); g.stroke(); g.restore(); x += Math.sin(t * 80) * 2.5; }
    const p = [], sp = t * (f.st === 'lunge' ? 16 : .7); for (let i = 0; i < 20; i++) { const a = i / 20 * T + sp, q = f.r * (i % 2 ? .82 : 1.25); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } smooth(g, p); out(dz ? '#7f78b8' : f.st === 'aim' ? '#6a3df0' : '#4527a8');
    eyes(x, y - 2, 8.5, dz ? 'dazed' : 'angry', f.st === 'seek' ? lx : f.dx, f.st === 'seek' ? ly : f.dy, t);
  }
  function virus(p, t, S) {
    const x = p.x, y = p.y, k = Math.max(0, p.life / S.LIFE), v = Math.hypot(p.vx, p.vy), rot = v > 300 ? t * 14 : t * 2;
    if (v > 300 && Math.random() < .8) parts.push({ x, y, vx: 0, vy: 0, r: 9, t: .35, col: GOO });
    g.lineCap = 'round'; for (const [lw, cl] of [[8, INK], [4, GOO]]) for (let i = 0; i < 9; i++) { const a = i / 9 * T + rot, q = 21 + 2 * Math.sin(t * 20 + i); g.strokeStyle = cl; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); g.stroke(); dot(g, x + Math.cos(a) * q, y + Math.sin(a) * q, lw * .75, cl); }
    dot(g, x, y, 15, GOO); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); eyes(x, y - 2, 5.5, 'mad', v > 1 ? p.vx / v : 1, v > 1 ? p.vy / v : 0, t);
    g.lineCap = 'butt'; g.lineWidth = 8; g.strokeStyle = 'rgba(59,11,46,.4)'; g.beginPath(); g.arc(x, y, 40, 0, T); g.stroke(); g.strokeStyle = k < .4 ? '#ff2b4e' : '#fff'; g.beginPath(); g.arc(x, y, 40, -T / 4, -T / 4 + T * k); g.stroke();
  }
  function arrow(x, y, a, s, col) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .7, -s * .8); g.lineTo(-s * .3, 0); g.lineTo(-s * .7, s * .8); g.closePath(); out(col); g.restore(); }

  function frame(S, dt, t, play) {
    const p = S.p, k = 1 - Math.exp(-6 * dt); let lead = play && innerWidth > 0 ? 60 : 0;
    const off = play ? 0 : w > 760 ? w * .2 / zoom : 0; // the menu card covers the left side
    cam.x += (p.x + p.aim.x * lead - off - cam.x) * k; cam.y += (p.y + p.aim.y * lead - cam.y) * k;
    shake *= Math.exp(-9 * dt); red *= Math.exp(-4 * dt); beat *= Math.exp(-6 * dt); pulse *= Math.exp(-10 * dt); if (shake < .3) shake = 0;
    const z = zoom * dpr * (1 + (still ? 0 : beat * .018)), sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake;
    const hw = w / 2 / zoom, hh = h / 2 / zoom, cx = hw * 2 > S.W + 260 ? S.W / 2 : Math.min(S.W + 130 - hw, Math.max(-130 + hw, cam.x)), cy = hh * 2 > S.H + 260 ? S.H / 2 : Math.min(S.H + 130 - hh, Math.max(-130 + hh, cam.y));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = LOOK[S.stage].deep; g.fillRect(0, 0, cv.width, cv.height);
    const ox = cv.width / 2 - (cx + sx) * z, oy = cv.height / 2 - (cy + sy) * z; g.setTransform(z, 0, 0, z, ox, oy); Draw.view = { cx: cx + sx, cy: cy + sy, zoom };
    g.drawImage(bg, -M, -M, S.W + 2 * M, S.H + 2 * M);
    const vis = o => Math.abs(o.x - cx) < hw + 110 && Math.abs(o.y - cy) < hh + 110;
    if (S.def.breath) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = ((i * 397 + S.t * 0 + S.flow * 1.4) % S.W + S.W) % S.W, y = (i * 233) % S.H, l = S.flow * 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); } }

    if (S.exit) { const e = S.exit, q = e.r * (1 + .06 * Math.sin(t * 5)); blobPath(g, e.x, e.y, q * 1.35, 12, .06, t * 2); out(S.def.beat ? '#ff3355' : '#ff6f8d', 6); blobPath(g, e.x, e.y, q, 11, .08, -t * 3); g.fillStyle = INK; g.fill(); for (let i = 0; i < 3; i++) { const f = (t * .7 + i / 3) % 1; g.strokeStyle = GOO; g.globalAlpha = f; g.lineWidth = 5; g.beginPath(); g.arc(e.x, e.y, q * (1 - f), 0, T); g.stroke(); } g.globalAlpha = 1; }

    // where a burst would take you, and how wide the blast is
    if (play && p.host) {
      const c = p.host, tg = Sim.target(S, p.aim.x, p.aim.y), R = 90 + 170 * c.ripe;
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.45)'; g.setLineDash([4, 12]); g.beginPath(); g.arc(c.x, c.y, R, 0, T); g.stroke();
      const ex = tg ? tg.x : c.x + p.aim.x * 330, ey = tg ? tg.y : c.y + p.aim.y * 330, d = Math.hypot(ex - c.x, ey - c.y) || 1;
      g.setLineDash([]); for (let q = c.r + 40; q < d - (tg ? tg.r + 16 : 0); q += 26) dot(g, c.x + (ex - c.x) * q / d, c.y + (ey - c.y) * q / d, 5, tg ? '#fff' : 'rgba(255,255,255,.45)');
      if (tg) { g.strokeStyle = '#fff'; g.lineWidth = 6; const rr = tg.r * (tg.k === 'nerve' || tg.k === 'muscle' ? 1.5 : 1.15) + 12; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(tg.x, tg.y, rr, i * T / 4 + t, i * T / 4 + t + .9); g.stroke(); } }
    }
    for (const c of S.cells) if (!c.host && vis(c)) cell(c, t, S);
    for (const f of S.foes) if (!f.stuck && vis(f)) foe(f, t, S);
    if (p.host) cell(p.host, t, S);
    for (const f of S.foes) if (f.stuck) foe(f, t, S);
    for (const s of S.shots) { blobPath(g, s.x, s.y, 14, 8, .15, t * 20); out('#ffd98a'); }
    if (!p.host && S.over !== 'dead' && S.over !== 'clear') virus(p, t, S);
    for (const q of zaps) for (const [lw, cl] of [[14, 'rgba(255,240,120,.6)'], [5, '#fff']]) { g.strokeStyle = cl; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); q.p.forEach(([x, y], i) => { if (!i) return g.moveTo(x, y); const [a, b] = q.p[i - 1]; for (let j = 1; j < 5; j++) g.lineTo(a + (x - a) * j / 5 + Math.random() * 26 - 13, b + (y - b) * j / 5 + Math.random() * 26 - 13); g.lineTo(x, y); }); g.stroke(); }
    for (const q of rings) { const f = 1 - q.t / q.m; g.globalAlpha = 1 - f; g.strokeStyle = q.c; g.lineWidth = 16 * (1 - f) + 2; g.beginPath(); g.arc(q.x, q.y, q.R * (.35 + .65 * f), 0, T); g.stroke(); } g.globalAlpha = 1;
    for (const q of parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-4 * dt); q.vy *= Math.exp(-4 * dt); dot(g, q.x, q.y, q.r * Math.min(1, q.t * 3), q.col); }
    g.textAlign = 'center'; g.lineJoin = 'round'; for (const q of words) { q.y -= 40 * dt; g.globalAlpha = Math.min(1, q.t * 3); g.font = (q.big ? 34 : 24) + 'px "Dela Gothic One",Figtree,sans-serif'; g.strokeStyle = INK; g.lineWidth = 8; g.strokeText(q.s, q.x, q.y); g.fillStyle = q.big ? GOO : '#fff'; g.fillText(q.s, q.x, q.y); } g.globalAlpha = 1;
    for (const l of [parts, rings, zaps, words]) { for (const q of l) q.t -= dt; } parts = parts.filter(q => q.t > 0); rings = rings.filter(q => q.t > 0); zaps = zaps.filter(q => q.t > 0); words = words.filter(q => q.t > 0);

    const point = (o, col) => { const dx = o.x - cx, dy = o.y - cy, m = 1 / zoom, ex = hw - 46 * m, ey = hh - 90 * m; if (Math.abs(dx) < ex && Math.abs(dy) < ey) return; const f = Math.min(ex / Math.abs(dx || 1), ey / Math.abs(dy || 1)); arrow(cx + dx * f, cy + dy * f, Math.atan2(dy, dx), 24 * m, col); };
    if (play && S.exit) point(S.exit, GOO);
    if (play && !p.host) { let b = null, bd = 1e9; for (const c of S.cells) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; b = c; } } if (b) point(b, '#fff'); }

    // edge glow: running out of time, or just got hit
    const low = play && !p.host && !S.over ? Math.max(0, 1 - p.life / S.LIFE) * .85 : 0, al = Math.min(.8, Math.max(red * .55, low * (.75 + .25 * Math.sin(t * 12))));
    if (al > .02) { g.setTransform(dpr, 0, 0, dpr, 0, 0); const q = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.hypot(w, h) * .55); q.addColorStop(0, 'rgba(190,0,50,0)'); q.addColorStop(1, `rgba(190,0,50,${al})`); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  }
  return { stage, event, frame, view: { cx: 0, cy: 0, zoom: 1 } };
})();
