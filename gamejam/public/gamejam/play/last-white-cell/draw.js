// Last White Cell: everything you see on the canvas.
(function (root) {
  const C = { ink: '#3b0718', flesh: '#ff9c88', deep: '#ee7566', white: '#fffaf2', red: '#d5193d', redIn: '#a30d2e',
    coc: '#2fa84f', zoo: '#ffd338', spk: '#7c3aed', spt: '#12b3c7', spl: '#2f62e0', bud: '#5c8bff', sup: '#1f7a3d' };
  const TAU = Math.PI * 2;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv, cx, bg, scale = 1, dpr = 1;
  const parts = [], rings = [], texts = [], belly = [];
  let shake = 0, flash = 0, mouth = 0, berserkMix = 0;

  function mix(a, b, t) {
    const h = (c, i) => c[0] === '#' ? parseInt(c.substr(1 + i * 2, 2), 16) : +c.match(/\d+/g)[i];
    return 'rgb(' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t)).join(',') + ')';
  }
  function init(canvas) { cv = canvas; cx = cv.getContext('2d'); }
  function fit(s, w, h) {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    scale = cv.width / s.W;
    bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
    const g = bg.getContext('2d'); g.scale(scale, scale);
    const W = s.W, H = s.H;
    const gr = g.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, Math.max(W, H) * 0.65);
    gr.addColorStop(0, '#ffb09c'); gr.addColorStop(1, '#f78472'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // Soft tissue cells, packed like paving
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let y = -40; y < H + 80; y += 92) for (let x = -40 + ((y / 92) & 1) * 55; x < W + 80; x += 112) {
      const q = 42 + r() * 12, ox = x + r() * 22, oy = y + r() * 18;
      g.fillStyle = r() < 0.5 ? 'rgba(255,190,170,.30)' : 'rgba(226,92,82,.13)';
      blob(g, ox, oy, q, r() * 9, 0.12); g.fill();
      g.fillStyle = 'rgba(200,60,70,.12)'; g.beginPath(); g.ellipse(ox + 8, oy + 5, 11, 8, r() * 3, 0, TAU); g.fill();
    }
    // The vessel wall
    for (const [c, d] of [['#c93f4d', 15], ['#8f1c36', 7]]) {
      g.fillStyle = c;
      for (let x = 0; x < W + 40; x += 40) { dot(g, x, -8, 14 + d + r() * 6); dot(g, x, H + 8, 14 + d + r() * 6); }
      for (let y = 0; y < H + 40; y += 40) { dot(g, -8, y, 14 + d + r() * 6); dot(g, W + 8, y, 14 + d + r() * 6); }
    }
  }
  function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function blob(g, x, y, r, ph, amp) {
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU, q = r * (1 + Math.sin(a * 3 + ph) * amp + Math.sin(a * 2 - ph * 1.3) * amp * 0.7);
      g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath();
  }
  function wound(g, s, i, t, open) {
    const w = Sim.WOUNDS[i], x = w.x * s.W, y = w.y * s.H;
    g.save(); g.translate(x, y); g.rotate(w.y === 0 ? 0 : w.x ? Math.PI / 2 : -Math.PI / 2);
    const L = 118 * open, D = 46 * open + Math.sin(t * 2 + i) * 2;
    for (const [c, k, o] of [['#ffd9c2', 1.18, 9], ['#b3122f', 1.05, 2], [C.ink, 0.86, -7]]) {
      g.fillStyle = c; g.beginPath(); g.moveTo(-L * k, -30);
      const n = 10;
      for (let j = 0; j <= n; j++) {
        const u = j / n, zig = (j % 2 ? 9 : -5) * open;
        g.lineTo(-L * k + 2 * L * k * u, Math.sin(u * Math.PI) * (D + o) * k + zig * Math.sin(u * Math.PI));
      }
      g.lineTo(L * k, -30); g.fill();
    }
    g.restore();
  }
  function eye(g, x, y, r, dx, dy, brow, lid) {
    g.fillStyle = '#fff'; g.strokeStyle = C.ink; g.lineWidth = Math.max(1, r * 0.22);
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = C.ink; dot(g, x + dx * r * 0.42, y + dy * r * 0.42, r * 0.52);
    g.fillStyle = '#fff'; dot(g, x + dx * r * 0.42 - r * 0.16, y + dy * r * 0.42 - r * 0.2, r * 0.16);
    if (brow) { g.lineWidth = r * 0.42; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 1.05, y - r * (brow > 0 ? 1.25 : 0.6)); g.lineTo(x + r * 1.05, y - r * (brow > 0 ? 0.6 : 1.25)); g.stroke(); }
  }
  function germ(g, k, r, t, look, extra) {
    g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = Math.max(2, r * 0.14);
    const lx = look ? look[0] : 0, ly = look ? look[1] : 0, f = extra || {};
    g.fillStyle = f.hit ? '#fff' : C[k];
    if (k === 'coc') {
      blob(g, 0, 0, r, t * 3, 0.05); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; dot(g, -r * 0.4, -r * 0.45, r * 0.22);
      eye(g, lx * r * 0.2, ly * r * 0.2, r * 0.46, lx, ly);
    } else if (k === 'zoo') {
      g.save(); g.rotate(Math.atan2(ly, lx));
      g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(-r, 0);
      for (let i = 1; i <= 8; i++) g.lineTo(-r - i * r * 0.26, Math.sin(i * 0.9 - t * 16) * r * 0.4);
      g.stroke(); g.lineWidth = r * 0.16;
      g.beginPath(); g.ellipse(0, 0, r * 1.3, r * 0.78, 0, 0, TAU); g.fill(); g.stroke();
      g.restore();
      eye(g, lx * r * 0.55 - ly * r * 0.3, ly * r * 0.55 + lx * r * 0.3, r * 0.32, lx, ly);
      eye(g, lx * r * 0.55 + ly * r * 0.3, ly * r * 0.55 - lx * r * 0.3, r * 0.32, lx, ly);
    } else if (k === 'spk') {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + t * 0.7, c = Math.cos(a), q = Math.sin(a);
        g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(c * r * 0.7, q * r * 0.7); g.lineTo(c * r * 1.32, q * r * 1.32); g.stroke();
        g.fillStyle = '#ff5fb0'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(c * r * 1.38, q * r * 1.38, r * 0.2, 0, TAU); g.fill(); g.stroke();
      }
      g.fillStyle = C.spk; g.beginPath(); g.arc(0, 0, r * 0.88, 0, TAU); g.fill(); g.stroke();
      eye(g, -r * 0.32, -r * 0.05, r * 0.27, lx, ly, 1); eye(g, r * 0.32, -r * 0.05, r * 0.27, lx, ly, -1);
    } else if (k === 'spt') {
      blob(g, 0, 0, r, t * 2, 0.08); g.fill(); g.stroke();
      g.save(); g.rotate(Math.atan2(ly, lx)); g.beginPath(); g.rect(r * 0.6, -r * 0.32, r * 0.7, r * 0.64); g.fill(); g.stroke();
      g.fillStyle = C.ink; g.beginPath(); g.ellipse(r * 1.32, 0, r * 0.14, r * 0.36, 0, 0, TAU); g.fill(); g.restore();
      eye(g, -lx * r * 0.2, -ly * r * 0.2 - r * 0.1, r * 0.38, lx, ly);
    } else if (k === 'spl') {
      for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + t * 0.5; g.beginPath(); g.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.62, 0, TAU); g.stroke(); }
      for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + t * 0.5; g.fillStyle = C.spl; dot(g, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.6); }
      for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + t * 0.5; eye(g, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.22, lx, ly); }
    } else if (k === 'bud') {
      blob(g, 0, 0, r, t * 4, 0.05); g.fill(); g.stroke(); eye(g, lx * r * 0.2, ly * r * 0.2, r * 0.48, lx, ly);
    } else if (k === 'sup') {
      const sh = f.aim ? Math.sin(t * 60) * 3 : 0; g.translate(sh, 0);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + t * 0.25, c = Math.cos(a), q = Math.sin(a), l = 1.18 + Math.sin(t * 4 + i) * 0.05;
        g.fillStyle = '#c6f24e'; g.lineWidth = 4; g.beginPath(); g.moveTo(c * r * 0.9 - q * 10, q * r * 0.9 + c * 10); g.lineTo(c * r * l, q * r * l); g.lineTo(c * r * 0.9 + q * 10, q * r * 0.9 - c * 10); g.closePath(); g.fill(); g.stroke();
      }
      g.fillStyle = f.hit ? '#fff' : f.aim ? '#a5122f' : C.sup; g.lineWidth = 5; blob(g, 0, 0, r * 0.95, t * 1.5, 0.03); g.fill(); g.stroke();
      if (!f.hit) { g.fillStyle = 'rgba(198,242,78,.35)'; dot(g, -r * 0.45, r * 0.42, r * 0.14); dot(g, r * 0.5, r * 0.3, r * 0.1); dot(g, -r * 0.1, -r * 0.66, r * 0.12); }
      eye(g, -r * 0.33, -r * 0.18, r * 0.23, lx, ly, 1); eye(g, r * 0.33, -r * 0.18, r * 0.23, lx, ly, -1);
      g.fillStyle = C.ink; g.beginPath(); g.moveTo(-r * 0.45, r * 0.24); g.quadraticCurveTo(0, r * 0.75, r * 0.45, r * 0.24); g.quadraticCurveTo(0, r * 0.36, -r * 0.45, r * 0.24); g.fill();
      g.fillStyle = '#fff'; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * r * 0.15 - 6, r * 0.31); g.lineTo(i * r * 0.15 + 6, r * 0.31); g.lineTo(i * r * 0.15, r * 0.43); g.fill(); }
    }
  }
  function redCell(g, c, t, scared, px, py) {
    const pop = Math.min(1, c.age * 2.5), r = c.r * pop * (0.82 + 0.18 * c.hp), sx = c.sick > 0 ? Math.sin(t * 38 + c.id) * 1.6 : 0;
    g.save(); g.translate(c.x + sx, c.y);
    g.fillStyle = 'rgba(120,10,30,.22)'; g.beginPath(); g.ellipse(4, 7, r, r * 0.92, 0, 0, TAU); g.fill();
    g.fillStyle = mix('#8d7a86', C.red, c.hp); g.strokeStyle = C.ink; g.lineWidth = 2.5; blob(g, 0, 0, r, c.a * 3, 0.025); g.fill(); g.stroke();
    g.fillStyle = mix('#6b5a66', C.redIn, c.hp); g.beginPath(); g.ellipse(0, 1, r * 0.62, r * 0.56, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * 0.45, -r * 0.62, r * 0.24, r * 0.12, -0.6, 0, TAU); g.fill();
    const worry = scared || c.sick > 0, dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy) || 1, k = 1.2;
    g.fillStyle = '#fff'; const er = worry ? r * 0.2 : r * 0.13;
    dot(g, -r * 0.24, -r * 0.05, er); dot(g, r * 0.24, -r * 0.05, er);
    if (worry) { g.fillStyle = C.ink; dot(g, -r * 0.24 + (dx / d) * k, -r * 0.05 + (dy / d) * k, r * 0.09); dot(g, r * 0.24 + (dx / d) * k, -r * 0.05 + (dy / d) * k, r * 0.09); dot(g, 0, r * 0.3, r * 0.11); }
    else { g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, r * 0.1, r * 0.17, 0.3, Math.PI - 0.3); g.stroke(); }
    g.restore();
  }
  function white(g, s, t) {
    const p = s.p, fr = p.frenzy / 100, ber = berserkMix, r = p.r;
    const col = mix(mix('#fffaf2', '#ff9d92', Math.pow(fr, 1.4)), '#b00f2c', ber);
    const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 900), fa = Math.atan2(p.fy, p.fx);
    const near = s.germs.filter((o) => Math.hypot(o.x - p.x, o.y - p.y) < r + 75).slice(0, 7).map((o) => [Math.atan2(o.y - p.y, o.x - p.x), 1 - Math.max(0, Math.hypot(o.x - p.x, o.y - p.y) - r) / 75]);
    let want = 0; for (const n of near) want = Math.max(want, n[1]);
    mouth += ((ber > 0.5 ? 1 : want) - mouth) * 0.2;
    const shape = (k, ox, oy) => {
      const P = [];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TAU;
        let q = 1 + Math.sin(a * 4 + t * 3) * 0.045 + Math.sin(a * 3 - t * 2.1) * 0.05 + (ber ? Math.sin(a * 11 + t * 25) * 0.07 * ber : 0);
        const c = Math.cos(a - fa); q *= 1 + sp * 0.42 * (c * c - 0.5) - sp * 0.1;
        for (const n of near) { const d = Math.cos(a - n[0]); if (d > 0.75) q += (d - 0.75) * 4 * 0.36 * n[1]; }
        P.push([p.x + ox + Math.cos(a) * r * q * k, p.y + oy + Math.sin(a) * r * q * k]);
      }
      g.beginPath();
      for (let i = 0; i < 36; i++) { const a = P[i], b = P[(i + 1) % 36], mxp = (a[0] + b[0]) / 2, myp = (a[1] + b[1]) / 2; if (i) g.quadraticCurveTo(a[0], a[1], mxp, myp); else g.moveTo(mxp, myp); }
      const a = P[0], b = P[1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.closePath();
    };
    // Stolen tail
    if (s.lv.tail) {
      g.strokeStyle = C.ink; g.lineCap = 'round';
      for (const [w, c] of [[11, C.ink], [6, C.zoo]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 10; i++) { const l = r * 0.8 + i * (3 + s.lv.tail * 2.2), o = Math.sin(i * 0.7 - t * 14) * i * 1.1; g[i ? 'lineTo' : 'moveTo'](p.x - p.fx * l - p.fy * o, p.y - p.fy * l + p.fx * o); } g.stroke(); }
    }
    g.fillStyle = 'rgba(120,10,30,.25)'; shape(1.02, 6, 10); g.fill();
    if (p.inv > 0 && p.bers <= 0 && Math.sin(t * 40) > 0) g.globalAlpha = 0.55;
    g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 4; shape(1, 0, 0); g.fill(); g.stroke();
    g.save(); shape(0.96, 0, 0); g.clip();
    g.fillStyle = ber > 0.3 ? 'rgba(60,0,15,.35)' : 'rgba(150,120,190,.22)'; dot(g, p.x + r * 0.35, p.y + r * 0.55, r * 0.9);
    g.fillStyle = 'rgba(140,100,200,.35)'; blob(g, p.x - p.fx * r * 0.35, p.y - p.fy * r * 0.35, r * 0.42, t, 0.1); g.fill();
    for (const b of belly) { g.save(); g.translate(p.x + b.x, p.y + b.y); g.globalAlpha *= Math.min(1, b.life * 1.6); g.rotate(b.a); germ(g, b.k, b.r * (0.35 + b.life * 0.6), t, [1, 0]); g.restore(); }
    g.restore();
    if (s.lv.spit && p.bers <= 0) { const a = fa + 2.3, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; g.fillStyle = C.spt; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 7 + s.lv.spit * 1.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = C.ink; dot(g, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 4); }
    // Face
    const fx = p.x + p.fx * r * 0.3, fy = p.y + p.fy * r * 0.22 - r * 0.12, e = r * 0.23, brow = fr > 0.6 || ber > 0.3;
    eye(g, fx - r * 0.29, fy, e, p.fx, p.fy, brow ? 1 : 0); eye(g, fx + r * 0.29, fy, e, p.fx, p.fy, brow ? -1 : 0);
    g.fillStyle = C.ink; g.beginPath(); g.ellipse(fx, fy + r * 0.44, r * (0.13 + mouth * 0.16), r * (0.05 + mouth * 0.2), 0, 0, TAU); g.fill();
    if (mouth > 0.4) { g.fillStyle = '#e8456a'; g.beginPath(); g.ellipse(fx, fy + r * 0.53, r * 0.14, r * 0.07, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    // Frenzy ring
    if (fr > 0.02 || p.bers > 0) {
      const R = r + 21, v = p.bers > 0 ? p.bers / 4 : fr, hot = fr > 0.75;
      g.lineCap = 'round'; g.strokeStyle = 'rgba(59,7,24,.28)'; g.lineWidth = 7; g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.stroke();
      g.strokeStyle = p.bers > 0 ? '#ffe9e0' : hot && Math.sin(t * 16) > 0 ? '#fff' : mix('#fff3dc', '#c3001f', Math.min(1, fr * 1.1)); g.lineWidth = 6;
      g.beginPath(); g.arc(p.x, p.y, R, -Math.PI / 2, -Math.PI / 2 + TAU * v); g.stroke();
    }
  }

  // Turn things that happened into juice.
  function events(s) {
    for (const e of s.ev) {
      if (e.e === 'eat') {
        if (belly.length < 24) belly.push({ k: e.k, r: e.r, x: e.x - s.p.x, y: e.y - s.p.y, a: Math.random() * 6, life: 1 });
        texts.push({ x: e.x, y: e.y - 14, s: '+' + e.pts, life: 0.7, z: 15 + e.m * 4 });
        spray(e.x, e.y, C[e.k], 4, 120);
      } else if (e.e === 'kill') spray(e.x, e.y, C[e.k], e.k === 'sup' ? 60 : 7, e.k === 'sup' ? 420 : 190);
      else if (e.e === 'split') spray(e.x, e.y, C.spl, 10, 200);
      else if (e.e === 'red') { spray(e.x, e.y, C.red, 14, 220); rings.push({ x: e.x, y: e.y, R: 60, life: 0.4, max: 0.4, c: '#8f1c36' }); if (e.by === 'you') shake = Math.max(shake, 9); }
      else if (e.e === 'burst') { rings.push({ x: e.x, y: e.y, R: e.R, life: 0.45, max: 0.45, c: '#ffffff', fill: 1 }); shake = Math.max(shake, 11); }
      else if (e.e === 'hurt') { shake = Math.max(shake, 9); spray(e.x, e.y, '#fffaf2', 8, 220); }
      else if (e.e === 'boss') { spray(e.x, e.y, C.sup, e.big ? 12 : 3, 260); if (e.big) shake = Math.max(shake, 7); }
      else if (e.e === 'bossdead') { shake = 20; flash = 1; }
      else if (e.e === 'berserk') { shake = 14; rings.push({ x: e.x, y: e.y, R: 160, life: 0.5, max: 0.5, c: '#b00f2c' }); }
      else if (e.e === 'trait') rings.push({ x: s.p.x, y: s.p.y, R: 110, life: 0.6, max: 0.6, c: '#ffd338' });
      else if (e.e === 'splat') spray(e.x, e.y, C.spt, 6, 130);
    }
    if (texts.length > 40) texts.splice(0, texts.length - 40);
  }
  function spray(x, y, c, n, v) {
    for (let i = 0; i < n && parts.length < 260; i++) { const a = Math.random() * TAU, q = v * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: 2 + Math.random() * 4, c, life: 0.35 + Math.random() * 0.35 }); }
  }
  function clear() { parts.length = rings.length = texts.length = belly.length = 0; shake = flash = berserkMix = 0; }

  function frame(s, t, dt, aim) {
    const g = cx, p = s.p;
    berserkMix += ((p.bers > 0 ? 1 : 0) - berserkMix) * Math.min(1, dt * 9);
    shake *= Math.exp(-dt * 9); flash = Math.max(0, flash - dt * 2);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
    const k = calm ? 0 : shake; g.setTransform(scale, 0, 0, scale, (Math.random() - 0.5) * k * scale, (Math.random() - 0.5) * k * scale);
    const heal = s.won ? 0.25 : 1;
    for (let i = 0; i < s.openWounds; i++) wound(g, s, i, t, heal * (i === s.openWounds - 1 && s.waveT < 1 && s.wave ? 0.4 + 0.6 * s.waveT : 1));
    if (berserkMix > 0.02) { g.fillStyle = `rgba(110,0,25,${0.38 * berserkMix})`; g.fillRect(-30, -30, s.W + 60, s.H + 60); }
    for (const c of s.reds) redCell(g, c, t, p.bers > 0 && Math.hypot(c.x - p.x, c.y - p.y) < 260, p.x, p.y);
    if (aim && p.lcd <= 0 && p.bers <= 0) { g.fillStyle = 'rgba(255,250,242,.75)'; for (let i = 1; i < 4; i++) dot(g, p.x + aim[0] * (p.r + 24 + i * 17), p.y + aim[1] * (p.r + 24 + i * 17), 5 - i); }
    for (const o of s.germs) {
      const tx = o.k === 'spt' || o.k === 'sup' ? p.x - o.x : o.on ? o.on.x - o.x : o.vx, ty = o.k === 'spt' || o.k === 'sup' ? p.y - o.y : o.on ? o.on.y - o.y : o.vy, d = Math.hypot(tx, ty) || 1;
      g.save(); g.translate(o.x, o.y);
      g.fillStyle = 'rgba(120,10,30,.18)'; g.beginPath(); g.ellipse(3, o.r * 0.35, o.r, o.r * 0.9, 0, 0, TAU); g.fill();
      if (o.k === 'sup' && o.mode === 'aim') { g.strokeStyle = 'rgba(165,18,47,.5)'; g.lineWidth = o.r * 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(o.dx * 375, o.dy * 375); g.stroke(); }
      germ(g, o.k, o.r, t + o.ph, [tx / d, ty / d], { hit: o.flash > 0, aim: o.mode === 'aim' });
      g.restore();
      if (o.k === 'sup') { const w = 130, by = o.y - o.r - 40 < 26 ? o.y + o.r + 26 : o.y - o.r - 40; g.fillStyle = C.ink; g.fillRect(o.x - w / 2 - 3, by, w + 6, 14); g.fillStyle = '#c6f24e'; g.fillRect(o.x - w / 2, by + 3, w * Math.max(0, o.hp / o.max), 8); }
    }
    for (const b of s.globs) { g.fillStyle = C.spt; g.strokeStyle = C.ink; g.lineWidth = 2.5; blob(g, b.x, b.y, b.r, t * 12, 0.12); g.fill(); g.stroke(); }
    for (const b of s.shots) { g.fillStyle = C.white; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, 6, 0, TAU); g.fill(); g.stroke(); }
    for (let i = belly.length - 1; i >= 0; i--) { const b = belly[i]; b.life -= dt * 1.1; const q = Math.exp(-dt * 7), m = Math.hypot(b.x, b.y); if (m > p.r * 0.45) { b.x *= q; b.y *= q; } b.a += dt * 3; if (b.life <= 0) belly.splice(i, 1); }
    white(g, s, t);
    for (const h of s.thorns) if (h.cd <= 0 || h.cd < 0.3) { g.save(); g.translate(h.x, h.y); g.rotate(h.a + 0.5); g.globalAlpha = h.cd > 0 ? 0.4 : 1; g.fillStyle = '#ff5fb0'; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, -9); g.lineTo(17, 0); g.lineTo(-9, 9); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    for (const c of s.clones) { g.fillStyle = C.white; g.strokeStyle = C.ink; g.lineWidth = 3; blob(g, c.x, c.y, c.r, t * 5 + c.ph, 0.07); g.fill(); g.stroke(); const d = Math.hypot(c.vx, c.vy) || 1; eye(g, c.x - 5, c.y - 2, 4, c.vx / d, c.vy / d); eye(g, c.x + 5, c.y - 2, 4, c.vx / d, c.vy / d); }
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.94; q.vy *= 0.94; g.fillStyle = q.c; dot(g, q.x, q.y, q.r * Math.min(1, q.life * 4)); }
    for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.life -= dt; if (q.life <= 0) { rings.splice(i, 1); continue; } const u = 1 - q.life / q.max; g.globalAlpha = 1 - u; g.beginPath(); g.arc(q.x, q.y, q.R * (1 - (1 - u) ** 3), 0, TAU); if (q.fill) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fill(); } g.strokeStyle = q.c; g.lineWidth = 12 * (1 - u) + 2; g.stroke(); g.globalAlpha = 1; }
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (let i = texts.length - 1; i >= 0; i--) { const q = texts[i]; q.life -= dt; if (q.life <= 0) { texts.splice(i, 1); continue; } q.y -= 45 * dt; g.globalAlpha = Math.min(1, q.life * 3); g.font = `${q.z}px "Lilita One", system-ui, sans-serif`; g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeText(q.s, q.x, q.y); g.fillStyle = '#fff'; g.fillText(q.s, q.x, q.y); g.globalAlpha = 1; }
    if (flash > 0 && !calm) { g.fillStyle = `rgba(255,255,255,${flash * 0.6})`; g.fillRect(-30, -30, s.W + 60, s.H + 60); }
  }
  function icon(el, k) {
    const z = 2, w = 40; el.width = el.height = w * z; const g = el.getContext('2d'); g.scale(z, z); g.translate(w / 2 + (k === 'zoo' ? 5 : k === 'spt' ? -3 : 0), w / 2);
    germ(g, k, { coc: 14, zoo: 11, spk: 12, bud: 14, spt: 13 }[k], 1, [1, 0]);
  }
  root.Draw = { init, fit, frame, events, clear, icon, scale: () => scale / dpr };
})(self);
