// Drawing. Everything is centred on 0,0 and sized by r, so the same art works in game, on the HUD and on the title.
globalThis.Art = (() => {
  const INK = '#3a0a22', T = Math.PI * 2;
  const FILL = { red: ['#e03a4e', '#b0203a'], platelet: ['#a873e0', '#7d49bd'], nerve: ['#3fa7e0', '#1f78b8'], fat: ['#ffd54d', '#e8ac22'] };
  const blob = (c, r, n, amp, t, sharp = 0) => {
    c.beginPath(); const k = 48;
    for (let i = 0; i <= k; i++) { const a = i / k * T, w = Math.cos(a * n + t), q = r * (1 + amp * (sharp ? Math.sign(w) * Math.abs(w) ** (1 / sharp) : w)); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath();
  };
  const paint = (c, r, fill, lw = r * .16) => { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = fill; c.fill(); };
  const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, T); c.fillStyle = f; c.fill(); };

  function shape(c, coat, r, t) {
    if (coat === 'red') blob(c, r, 3, .03, t * 1.5);
    else if (coat === 'fat') blob(c, r * 1.18, 2, .05, t);
    else if (coat === 'platelet') { c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * T + Math.sin(t) * .1, q = i % 2 ? r * .82 : r * 1.28; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }
    else { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * T - T / 4 + Math.sin(t + i) * .07; const L = a - .24, R = a + .24, b = a + T / 10; c[i ? 'lineTo' : 'moveTo'](Math.cos(L) * r * .85, Math.sin(L) * r * .85); c.quadraticCurveTo(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a - .1) * r * 1.6, Math.sin(a - .1) * r * 1.6); c.lineTo(Math.cos(a + .1) * r * 1.6, Math.sin(a + .1) * r * 1.6); c.quadraticCurveTo(Math.cos(a) * r, Math.sin(a) * r, Math.cos(R) * r * .85, Math.sin(R) * r * .85); c.quadraticCurveTo(Math.cos(b) * r * .72, Math.sin(b) * r * .72, Math.cos(b + .3) * r * .8, Math.sin(b + .3) * r * .8); } c.closePath(); }
  }
  function coat(c, kind, r, t) {
    shape(c, kind, r, t); paint(c, r, FILL[kind][0]);
    c.save(); shape(c, kind, r, t); c.clip();
    c.beginPath(); c.arc(r * .35, r * .45, r * 1.25, 0, T); c.arc(-r * .35, -r * .4, r * 1.2, 0, T, true); c.fillStyle = FILL[kind][1]; c.fill();
    if (kind === 'red') { c.beginPath(); c.ellipse(0, 0, r * .58, r * .52, 0, 0, T); c.fillStyle = FILL.red[1]; c.fill(); }
    if (kind === 'platelet') for (const [x, y] of [[-.5, .4], [.45, .5], [0, -.6]]) dot(c, x * r, y * r, r * .13, '#e3c8ff');
    if (kind === 'fat') dot(c, r * .3, r * .5, r * .42, '#fff0b0');
    c.beginPath(); c.ellipse(-r * .42, -r * .55, r * .26, r * .13, -.6, 0, T); c.fillStyle = '#ffffffaa'; c.fill();
    c.restore();
  }
  // eyes look towards angle a
  function eyes(c, r, a, o = {}) {
    const gap = r * (o.gap || .34), er = r * (o.size || .25), y = r * (o.y || 0), lx = Math.cos(a) * er * .42, ly = Math.sin(a) * er * .42;
    for (const s of [-1, 1]) {
      c.beginPath(); c.arc(s * gap, y, er, 0, T); c.lineWidth = r * .07; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff'; c.fill();
      dot(c, s * gap + lx, y + ly, er * (o.pupil || .52), INK);
      if (o.lid) { c.save(); c.beginPath(); c.arc(s * gap, y, er * 1.08, 0, T); c.clip(); c.fillStyle = o.lidFill; c.translate(s * gap, y - er * 1.1); c.rotate(o.angry ? s * -.45 : 0); c.fillRect(-er * 2, -er * 2, er * 4, er * (2 + 2 * o.lid)); c.restore(); }
    }
  }
  const mouth = (c, r, y, w, k) => { c.beginPath(); c.moveTo(-w * r, y * r); c.quadraticCurveTo(0, (y + k) * r, w * r, y * r); c.lineWidth = r * .1; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); };

  function cell(c, kind, r, t, look, bare) {
    if (bare) { const s = r * .8; c.save(); c.translate(Math.sin(t * 38) * r * .05, 0); blob(c, s, 4, .03, t * 6); paint(c, s, '#ffc9c0'); eyes(c, s, look, { size: .3, pupil: .3 }); c.beginPath(); c.ellipse(0, s * .55, s * .16, s * .2, 0, 0, T); c.fillStyle = INK; c.fill(); c.restore(); return; }
    coat(c, kind, r, t); eyes(c, r, look, { size: .19, gap: .27, y: -.05 }); mouth(c, r, .3, .16, .12);
  }
  function germ(c, kind, r, t, look, scared) {
    // little legs give you away
    c.strokeStyle = INK; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = i / 7 * T + .2, w = Math.sin(t * 12 + i * 2) * .14, R = kind ? 1.42 : 1.38; for (const [lw, col] of [[.34, INK], [.17, '#5fc33b']]) { c.beginPath(); c.moveTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); c.lineTo(Math.cos(a + w) * r * R, Math.sin(a + w) * r * R); c.lineWidth = r * lw; c.strokeStyle = col; c.stroke(); } }
    if (kind) {
      coat(c, kind, r * 1.08, t);
      c.beginPath(); c.ellipse(0, 0, r * .74, r * .5, 0, 0, T); paint(c, r * .8, '#5fc33b');
    } else { blob(c, r, 5, .06, t * 2); paint(c, r, '#5fc33b'); c.save(); blob(c, r, 5, .06, t * 2); c.clip(); c.beginPath(); c.arc(r * .35, r * .45, r * 1.25, 0, T); c.arc(-r * .35, -r * .4, r * 1.2, 0, T, true); c.fillStyle = '#3f9a2b'; c.fill(); c.restore(); }
    eyes(c, r, look, { size: .27, gap: .31, y: -.04, pupil: scared ? .3 : .55 });
    if (!kind) mouth(c, r, .42, .24, scared ? -.18 : .22);
  }
  function cop(c, r, t, look, mood) { // mood: calm, wary, angry
    const f = mood === 'angry' ? '#ffd9d9' : '#ffffff';
    blob(c, r, 6, mood === 'angry' ? .1 : .045, t * (mood === 'angry' ? 9 : 2)); paint(c, r, f, r * .14);
    c.save(); blob(c, r, 6, .045, t * 2); c.clip();
    c.beginPath(); c.arc(r * .35, r * .45, r * 1.25, 0, T); c.arc(-r * .3, -r * .35, r * 1.25, 0, T, true); c.fillStyle = '#d5dcf2'; c.fill();
    for (const [x, y, q] of [[-.45, .5, .3], [0, .64, .3], [.42, .48, .28]]) dot(c, x * r, y * r, q * r, '#8f86d6');
    c.restore();
    eyes(c, r, look, { size: .25, gap: .3, y: .02, lid: mood === 'calm' ? .3 : mood === 'wary' ? .42 : .3, lidFill: '#c9cfe8', angry: mood !== 'calm', pupil: mood === 'angry' ? .4 : .5 });
    if (mood === 'angry') { c.beginPath(); c.ellipse(0, r * .52, r * .3, r * .17, 0, 0, T); paint(c, r * .6, '#7d1236'); } else mouth(c, r, .46, .18, mood === 'wary' ? -.12 : .04);
    // cap
    c.beginPath(); c.moveTo(-r * .72, -r * .52); c.quadraticCurveTo(-r * 1.02, -r * 1.12, -r * .3, -r * 1.2); c.quadraticCurveTo(0, -r * 1.38, r * .3, -r * 1.2); c.quadraticCurveTo(r * 1.02, -r * 1.12, r * .72, -r * .52); c.quadraticCurveTo(0, -r * .78, -r * .72, -r * .52); c.closePath(); paint(c, r, '#2b4aa8', r * .12);
    c.beginPath(); c.moveTo(-r * .72, -r * .5); c.quadraticCurveTo(0, -r * .84, r * .72, -r * .5); c.quadraticCurveTo(0, -r * .28, -r * .72, -r * .5); c.closePath(); paint(c, r, '#1b2d6b', r * .1);
    c.fillStyle = '#ffd54d'; c.fillRect(-r * .07, -r * 1.12, r * .14, r * .36); c.fillRect(-r * .18, -r * 1.01, r * .36, r * .14);
  }
  function heart(c, r, t) {
    const b = 1 + .07 * Math.max(0, Math.sin(t * 5)) ** 4; c.save(); c.scale(b, b);
    const h = () => { c.beginPath(); c.moveTo(0, r * .95); c.bezierCurveTo(-r * 1.5, r * .05, -r * .85, -r * 1.05, 0, -r * .4); c.bezierCurveTo(r * .85, -r * 1.05, r * 1.5, r * .05, 0, r * .95); c.closePath(); };
    for (const [x, y, w, q] of [[-.2, -.95, .3, '#4f7fd0'], [.24, -1, .34, '#e03a4e']]) { c.beginPath(); c.moveTo(x * r, -r * .3); c.lineTo(x * r, y * r); c.lineCap = 'butt'; c.lineWidth = (w + .14) * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * r; c.strokeStyle = q; c.stroke(); }
    h(); paint(c, r, '#ea3d55', r * .12); c.save(); h(); c.clip(); c.beginPath(); c.arc(r * .3, r * .3, r * 1.2, 0, T); c.arc(-r * .3, -r * .3, r * 1.1, 0, T, true); c.fillStyle = '#b51f3e'; c.fill(); c.beginPath(); c.ellipse(-r * .48, -r * .3, r * .2, r * .11, -.7, 0, T); c.fillStyle = '#ffb3ba'; c.fill(); c.restore(); c.restore();
  }
  // The vessel, painted once per level from the same shape the rules use.
  function vessel(g) {
    const cv = document.createElement('canvas'), P = 60, w = cv.width = g.L.w + P * 2, h = cv.height = g.L.h + P * 2, x = cv.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    const band = [[-1e9, '#5a0c2c'], [-52, '#6d1133'], [-34, '#8a1a3e'], [-19, '#ad294c'], [-8, '#ff8f86'], [0, '#f7b594'], [12, '#ffd3ad'], [30, '#ffdcb9'], [62, '#ffe3c5']].map(([a, s]) => [a, hex(s)]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = i - P, Y = j - P; let v = g.m.sdf(X, Y); const out = Math.max(-X, X - g.L.w, -Y, Y - g.L.h, 0); v -= out;
      if (v < 2 && v > -60) v += Math.sin(X * .045 + Math.sin(Y * .03) * 2) * 2.4 * Math.min(1, -(v - 2) / 12);
      let k = band.length - 1; while (k && v < band[k][0]) k--;
      let col = band[k][1]; const nx = band[k + 1]; const o = (j * w + i) * 4; let r = col[0], G = col[1], b = col[2];
      if (nx) { const m = v - nx[0] + 1; if (m > 0) { r += (nx[1][0] - r) * m; G += (nx[1][1] - G) * m; b += (nx[1][2] - b) * m; } }
      d[o] = r; d[o + 1] = G; d[o + 2] = b; d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); cv.pad = P; return cv;
  }
  return { INK, FILL, coat, cell, germ, cop, heart, vessel, dot };
})();
