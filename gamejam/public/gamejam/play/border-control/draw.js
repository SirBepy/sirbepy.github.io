// All canvas art. Units: a full-size cell is about 62 in radius, the scene is 360 tall.
const Draw = (() => {
  const INK = '#3b0a24', TAU = Math.PI * 2;
  const COL = {
    red: ['#e8322f', '#b3161f', '#ff7a66'], platelet: ['#ffc94a', '#dd9320', '#ffe9a0'], white: ['#f4efff', '#c9bde8', '#ffffff'],
    rod: ['#63b32e', '#3f7d1a', '#a5dd6a'], spiky: ['#9b4fd0', '#6d2c9c', '#cf96f2'],
  };
  function shape(x, body, t) {
    x.beginPath();
    if (body === 'red') x.ellipse(0, 0, 66, 56, 0, 0, TAU);
    else if (body === 'rod') x.roundRect(-40, -72, 80, 132, 40);
    else if (body === 'spiky') x.arc(0, 0, 50, 0, TAU);
    else {
      const n = body === 'white' ? 9 : 7, r = body === 'white' ? 58 : 42, k = body === 'white' ? 7 : 12;
      for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, q = r + k * Math.sin(a * n + (body === 'white' ? t * .8 : 0)); x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
      x.closePath();
    }
  }
  const TOP = { red: -56, rod: -72, spiky: -50, white: -62, platelet: -48 }, SIDE = { red: 66, rod: 40, spiky: 50, white: 62, platelet: 46 };
  const FOOT = { red: 56, rod: 60, spiky: 62, white: 64, platelet: 52 };

  function germ(x, r, t, col = '#7ac943') {
    x.save(); x.lineWidth = 3; x.strokeStyle = INK; x.fillStyle = col;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); x.stroke(); }
    x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(-r * .35, -1, 2.200, 0, TAU); x.arc(r * .35, -1, 2.200, 0, TAU); x.fill(); x.restore();
  }

  // c: cell from rules.js. o: { t, scan 0..1, mood }
  function cell(x, c, o = {}) {
    const t = o.t || 0, scan = o.scan || 0, b = c.body, col = c.tint === 'red' ? COL.red : COL[b], top = TOP[b], side = SIDE[b];
    let mood = o.mood || 'happy';
    x.save(); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 5;
    if (c.tail) {
      const d = c.tail, sx = d * (side - 10);
      for (const [w, s] of [[13, INK], [6, col[0]]]) {
        x.lineWidth = w; x.strokeStyle = s; x.beginPath(); x.moveTo(sx, 26);
        for (let i = 1; i <= 24; i++) x.lineTo(sx + d * i * 2.300, 26 + Math.sin(i * .5 - t * 7) * i * .55 - i * .5);
        x.stroke();
      }
      x.lineWidth = 5; x.strokeStyle = INK;
    }
    if (b === 'spiky') for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + .15, cx = Math.cos(a), cy = Math.sin(a);
      x.lineWidth = 8; x.beginPath(); x.moveTo(cx * 46, cy * 46); x.lineTo(cx * 63, cy * 63); x.stroke();
      x.lineWidth = 4; x.fillStyle = '#ff9bb8'; x.beginPath(); x.arc(cx * 66, cy * 66, 7.500, 0, TAU); x.fill(); x.stroke();
    }
    x.lineWidth = 5;
    if (c.flags && c.flags !== 'O') {
      const kinds = c.flags === 'AB' ? ['A', 'B', 'A', 'B'] : Array(4).fill(c.flags);
      [-2.550, -1.950, -1.200, -.6].forEach((a, i) => {
        const bx = Math.cos(a) * (side - 5), by = Math.sin(a) * (-top - 5), ex = Math.cos(a) * (side + 26), ey = Math.sin(a) * (-top + 24);
        x.lineWidth = 5; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke();
        x.lineWidth = 3.500; x.save(); x.translate(ex, ey); x.rotate(Math.sin(t * 3 + i) * .12); x.beginPath();
        if (kinds[i] === 'A') { x.fillStyle = '#ffcf1f'; x.moveTo(-3, -13); x.lineTo(20, -2); x.lineTo(-3, 9); x.closePath(); }
        else { x.fillStyle = '#2f7cf0'; x.rect(-10, -12, 20, 20); }
        x.fill(); x.stroke(); x.restore();
      });
      x.lineWidth = 5;
    }
    // little feet
    x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 20, FOOT[b] + 1, 14, 7, 0, 0, TAU); x.fill(); }
    // body with a shadow side and a light edge
    shape(x, b, t); x.fillStyle = col[0]; x.fill();
    x.save(); shape(x, b, t); x.clip();
    x.fillStyle = col[1]; x.beginPath(); x.rect(-120, -120, 240, 240); x.ellipse(-12, -14, side * 1.02, -top * 1.08, 0, 0, TAU); x.fill('evenodd');
    if (b === 'red') { x.fillStyle = col[1]; x.globalAlpha = .45; x.beginPath(); x.ellipse(2, 12, 38, 27, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
    if (b === 'white') { x.fillStyle = col[1]; for (const [px, py, r] of [[-38, 24, 6], [36, 32, 7], [30, -34, 5], [-6, 44, 4]]) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); } }
    if (b === 'rod' && c.tint === 'red') { x.fillStyle = COL.rod[0]; x.fillRect(-60, 44, 120, 30); for (const p of [-28, -8, 14, 30]) { x.beginPath(); x.ellipse(p, 45, 9, 8, 0, 0, TAU); x.fill(); } x.fillStyle = col[0]; x.fillRect(-15, 36, 9, 20); x.fillRect(18, 36, 8, 16); }
    x.strokeStyle = col[2]; x.lineWidth = 7; x.beginPath(); x.ellipse(2, 3, side - 13, -top - 13, 0, Math.PI * 1.08, Math.PI * 1.42); x.stroke();
    x.restore();
    if (scan > 0) {
      x.save(); x.globalAlpha = scan; shape(x, b, t); x.fillStyle = '#a9f0ea'; x.fill(); x.clip();
      x.lineWidth = 4; x.strokeStyle = INK;
      if (c.inside === 'virus') [[-20, -14], [19, 4], [-12, 25], [16, -30]].forEach(([p, q], i) => { x.save(); x.translate(p, q + Math.sin(t * 4 + i) * 3); germ(x, 9, t + i, '#e2399b'); x.restore(); });
      if (c.inside === 'nucleus') { x.fillStyle = '#7b3fb5'; x.beginPath(); x.arc(0, 4, 23, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#54248a'; x.beginPath(); x.arc(6, 9, 8, 0, TAU); x.fill(); }
      if (c.inside === 'lobes') { x.fillStyle = '#5a86c9'; x.lineWidth = 7; for (const f of [0, 1]) { x.beginPath(); for (const [p, q] of [[-24, 6], [0, -10], [24, 6]]) { x.moveTo(p + 14, q); x.arc(p, q, 14, 0, TAU); } f ? x.fill() : x.stroke(); } }
      if (c.inside === 'barry') { x.translate(0, 8 + Math.sin(t * 5) * 3); x.scale(.52, .52); cell(x, { body: 'rod', acc: 'moustache' }, { t, mood: 'worried' }); }
      x.restore();
    }
    shape(x, b, t); x.strokeStyle = INK; x.lineWidth = 5; x.stroke();
    if (scan < .5) face(x, c, mood, t, b, top);
    accessory(x, c, b, top);
    x.restore();
  }

  function face(x, c, mood, t, b, top) {
    const ey = b === 'rod' ? -30 : -10, gap = b === 'platelet' ? 14 : 18, blink = (t + (c.hue || 0) * 5) % 3.700 < .12;
    x.strokeStyle = INK; x.fillStyle = INK; x.lineWidth = 4;
    for (const s of [-1, 1]) {
      const ex = s * gap;
      if (blink || mood === 'sleepy') { x.beginPath(); x.moveTo(ex - 8, ey); x.lineTo(ex + 8, ey); x.stroke(); continue; }
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, ey, 11, mood === 'worried' ? 14 : 12, 0, 0, TAU); x.fill(); x.lineWidth = 3; x.stroke();
      x.fillStyle = INK; x.beginPath(); x.arc(ex + (mood === 'worried' ? Math.sin(t * 3) * 5 : 1.500), ey + 1, 5.500, 0, TAU); x.fill(); x.lineWidth = 5;
      if (mood === 'evil') { x.beginPath(); x.moveTo(ex + s * 13, ey - 18); x.lineTo(ex - s * 8, ey - 9); x.stroke(); }
      if (mood === 'sad') { x.beginPath(); x.moveTo(ex + s * 12, ey - 12); x.lineTo(ex - s * 6, ey - 18); x.stroke(); }
    }
    const my = ey + 24; x.lineWidth = 4; x.beginPath();
    if (mood === 'evil') { x.moveTo(-17, my - 3); x.quadraticCurveTo(0, my + 22, 17, my - 3); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.beginPath(); for (const p of [-7, 0, 7]) { x.moveTo(p, my - 2); x.lineTo(p, my + 6); } x.lineWidth = 2.500; x.stroke(); }
    else if (mood === 'sad') { x.arc(0, my + 9, 10, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
    else if (mood === 'worried') { x.moveTo(-10, my + 3); for (let i = 1; i < 5; i++) x.lineTo(-10 + i * 5, my + (i % 2 ? -1 : 4)); x.stroke(); }
    else { x.arc(0, my - 6, 10, .3, Math.PI - .3); x.stroke(); }
  }

  function accessory(x, c, b, top) {
    const ey = b === 'rod' ? -30 : -10; x.strokeStyle = INK; x.lineWidth = 4; x.fillStyle = INK;
    if (c.beard) { x.fillStyle = '#eee'; x.beginPath(); x.moveTo(-26, ey + 18); x.quadraticCurveTo(-22, ey + 58, 0, ey + 64); x.quadraticCurveTo(22, ey + 58, 26, ey + 18); x.quadraticCurveTo(0, ey + 32, -26, ey + 18); x.fill(); x.stroke(); }
    if (c.acc === 'moustache') { x.fillStyle = '#4a2413'; x.beginPath(); x.moveTo(0, ey + 14); x.bezierCurveTo(-10, ey + 5, -20, ey + 14, -34, ey + 9); x.bezierCurveTo(-28, ey + 32, -6, ey + 28, 0, ey + 19); x.bezierCurveTo(6, ey + 28, 28, ey + 32, 34, ey + 9); x.bezierCurveTo(20, ey + 14, 10, ey + 5, 0, ey + 14); x.fill(); x.lineWidth = 2.500; x.stroke(); }
    if (c.acc === 'glasses') { x.lineWidth = 5; const g = b === 'platelet' ? 15 : 18; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * g, ey, 16, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(-4, ey - 2); x.lineTo(4, ey - 2); x.stroke(); }
    if (c.acc === 'bow') { const y = b === 'rod' ? 22 : 36; x.fillStyle = '#17a2a8'; x.beginPath(); x.moveTo(0, y); x.lineTo(-22, y - 12); x.lineTo(-22, y + 12); x.closePath(); x.moveTo(0, y); x.lineTo(22, y - 12); x.lineTo(22, y + 12); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(0, y, 6, 0, TAU); x.fill(); x.stroke(); }
    if (c.acc === 'tophat') { const y = top + 8; x.fillStyle = '#2c2540'; x.beginPath(); x.roundRect(-22, y - 44, 44, 42, 4); x.fill(); x.stroke(); x.fillStyle = '#ff5a7d'; x.fillRect(-20, y - 16, 40, 9); x.fillStyle = '#2c2540'; x.beginPath(); x.roundRect(-36, y - 8, 72, 11, 5); x.fill(); x.stroke(); }
    if (c.cap) { const y = top + 6; x.fillStyle = '#0f5f63'; x.beginPath(); x.moveTo(-44, y); x.quadraticCurveTo(-54, y - 34, 0, y - 36); x.quadraticCurveTo(54, y - 34, 44, y); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(0, y - 18, 8, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(0, y + 2, 42, 8, 0, 0, TAU); x.fill(); }
  }

  const guard = { body: 'white', cap: true, hue: .3 };
  const FLOOR = 292;

  // s: { W, t, items:[{c,x,y,s,rot,alpha,mood,scan}], queue, scan, trap, gate, guard, tint, shake }
  function scene(x, s) {
    const { W, t, top = 0 } = s, cx = W / 2, gx = Math.min(W - 66, cx + 262);
    if (s.shake) x.translate(Math.sin(t * 70) * s.shake * 7, 0);
    let g = x.createLinearGradient(0, top, 0, 360); g.addColorStop(0, '#7c1140'); g.addColorStop(1, '#cf3a5c');
    x.fillStyle = g; x.fillRect(-20, top, W + 40, 360 - top);
    // ribs of the vessel wall, then distant traffic
    for (let i = -1; i < W / 150 + 1; i++) { const px = cx % 150 + i * 150; x.fillStyle = i % 2 ? '#b32a55' : '#a6244f'; x.beginPath(); x.moveTo(px, top); x.quadraticCurveTo(px + 44, 150, px, 300); x.lineTo(px + 64, 300); x.quadraticCurveTo(px + 108, 150, px + 64, top); x.fill(); }
    for (let i = 0; i < 12; i++) { const px = (i * 173 + t * (14 + i % 4 * 7)) % (W + 120) - 60, py = 52 + i * 67 % 190; x.save(); x.translate(px, py); x.rotate(Math.sin(t + i) * .5); x.fillStyle = i % 5 ? '#d9486a' : '#dd86a8'; x.beginPath(); x.ellipse(0, 0, 15, 9 + i % 3, 0, 0, TAU); x.fill(); x.fillStyle = '#c23459'; if (i % 5) { x.beginPath(); x.ellipse(0, 1, 7, 4, 0, 0, TAU); x.fill(); } x.restore(); }
    x.fillStyle = '#5e0b32'; x.beginPath(); x.moveTo(-20, top); for (let p = -20; p <= W + 40; p += 40) x.quadraticCurveTo(p + 20, top + 30, p + 40, top + 14); x.lineTo(W + 80, top); x.fill();
    // exit gate, back half
    x.lineWidth = 5; x.strokeStyle = INK; x.fillStyle = '#4a0828'; x.beginPath(); x.roundRect(gx - 50, 128, 100, 190, 48); x.fill();
    // floor
    x.fillStyle = '#ef7f93'; x.fillRect(-20, FLOOR, W + 40, 80); x.fillStyle = '#ffb0b8'; x.fillRect(-20, FLOOR, W + 40, 9); x.fillStyle = '#c94a69'; x.fillRect(-20, FLOOR + 44, W + 40, 40);
    x.fillStyle = INK; x.fillRect(-20, FLOOR - 3, W + 40, 4);
    // inspection screen
    const sc = s.scan || 0;
    x.fillStyle = '#0f5f63'; x.beginPath(); x.roundRect(cx - 116, 58, 232, FLOOR - 58, 22); x.fill(); x.stroke();
    x.fillStyle = '#2b8f96'; x.beginPath(); x.roundRect(cx - 110, 64, 220, 12, 6); x.fill();
    x.fillStyle = '#ffe3de'; x.beginPath(); x.roundRect(cx - 100, 80, 200, FLOOR - 84, 12); x.fill();
    if (sc > 0) {
      x.save(); x.globalAlpha = sc; x.beginPath(); x.roundRect(cx - 100, 80, 200, FLOOR - 84, 12); x.clip(); x.fillStyle = '#093d40'; x.fillRect(cx - 100, 80, 200, 220);
      x.strokeStyle = '#17686b'; x.lineWidth = 1.500; x.beginPath(); for (let i = 0; i < 11; i++) { x.moveTo(cx - 100 + i * 20, 80); x.lineTo(cx - 100 + i * 20, 300); x.moveTo(cx - 100, 80 + i * 20); x.lineTo(cx + 100, 80 + i * 20); } x.stroke();
      x.fillStyle = '#7ff5e6'; x.globalAlpha = sc * .5; x.fillRect(cx - 100, 84 + (t * 150) % 206, 200, 4); x.restore();
    }
    // trapdoor
    const tr = s.trap || 0;
    x.fillStyle = '#2a0518'; x.fillRect(cx - 78, FLOOR, 156, 80);
    const falling = s.items.filter(i => i.fall), rest = s.items.filter(i => !i.fall);
    falling.forEach(i => item(x, i, t));
    if (falling.length) { x.fillStyle = '#ef7f93'; x.fillRect(cx - 100, FLOOR + 38, 200, 40); x.fillStyle = '#c94a69'; x.fillRect(cx - 100, FLOOR + 44, 200, 40); }
    else { x.fillStyle = '#c94a69'; x.fillRect(cx - 100, FLOOR + 44, 200, 40); }
    for (const d of [-1, 1]) { x.save(); x.translate(cx + d * 78, FLOOR); x.rotate(-d * tr * 1.350); x.scale(-d, 1); x.fillStyle = '#ffd23f'; x.beginPath(); x.rect(0, 0, 78, 15); x.fill(); x.save(); x.clip(); x.fillStyle = INK; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 24, 15); x.lineTo(i * 24 + 10, 15); x.lineTo(i * 24 + 20, 0); x.lineTo(i * 24 + 10, 0); x.fill(); } x.restore(); x.lineWidth = 4; x.strokeStyle = INK; x.strokeRect(0, 0, 78, 15); x.restore(); }
    // queue, farthest first
    for (let i = s.queue.length - 1; i >= 0; i--) { const qx = cx - 178 - i * 84 + (s.slide || 0) * 84; if (qx > -60) item(x, { c: s.queue[i], x: qx, y: FLOOR - 31, s: .5, mood: i % 3 === 1 ? 'sleepy' : 'happy' }, t); }
    // guard: that's you
    item(x, { c: guard, x: Math.min(cx + 158, gx - 87), y: FLOOR - 25, s: .4, mood: s.guard || 'happy' }, t);
    rest.forEach(i => item(x, i, t));
    // exit gate, front half: two valve flaps in a ring
    const gt = s.gate || 0; x.save(); x.beginPath(); x.roundRect(gx - 47, 131, 94, FLOOR - 131, [46, 46, 0, 0]); x.clip(); x.strokeStyle = INK; x.lineWidth = 5;
    for (const d of [-1, 1]) { x.fillStyle = d < 0 ? '#ff9aa8' : '#f07f93'; x.beginPath(); x.moveTo(gx + d * 60, 120); x.lineTo(gx + d * 60, 310); x.lineTo(gx + d * gt * 40, 300); x.quadraticCurveTo(gx + d * (gt * 40 - 14 * (1 - gt)), 210, gx + d * gt * 40, 120); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
    x.lineWidth = 22; x.strokeStyle = INK; const arch = () => { x.beginPath(); x.moveTo(gx - 52, FLOOR); x.lineTo(gx - 52, 178); x.arc(gx, 178, 52, Math.PI, 0); x.lineTo(gx + 52, FLOOR); x.stroke(); };
    arch(); x.lineWidth = 13; x.strokeStyle = '#0f5f63'; arch();
    x.fillStyle = gt > .2 ? '#7dff9d' : '#ff5353'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.arc(gx, 112, 10, 0, TAU); x.fill(); x.stroke();
    if (s.tint) { x.globalAlpha = s.tint[1]; x.fillStyle = s.tint[0]; x.fillRect(-20, top, W + 40, 360 - top); x.globalAlpha = 1; }
  }
  function item(x, i, t) {
    x.save(); x.globalAlpha = i.alpha ?? 1; x.translate(i.x, i.y);
    const bob = i.still ? 0 : Math.sin(t * 3 + i.x * .05) * .018, q = i.squish || 0;
    x.scale(i.s * (1 + bob + q * .18), i.s * (1 - bob - q * .22)); x.rotate(i.rot || 0);
    cell(x, i.c, { t: t + i.x * .01, scan: i.scan, mood: i.mood }); x.restore();
  }
  function photo(cv, body) {
    const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 240, 240); x.setTransform(1.450, 0, 0, 1.450, 120, 122);
    cell(x, { body, hue: 0 }, { t: 1 });
  }
  return { scene, photo, FLOOR, FOOT, gateX: W => Math.min(W - 66, W / 2 + 262) };
})();
