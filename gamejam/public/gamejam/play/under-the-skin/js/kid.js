/* Pip, whose insides these are. One face, drawn from a small table of moods. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  const SKIN = '#d08a5c', SHADE = '#b06c45', HAIR = '#3a1730', INK = '#3a0f2a';
  //            eyes      brow  mouth
  const MOODS = {
    idle:    ['open',    0,    'smile'],
    happy:   ['happy',   -3,   'grin'],
    ouch:    ['squeeze', 5,    'wobble'],
    gasp:    ['wide',    -6,   'oh'],
    worried: ['wide',    6,    'wobble'],
    tickle:  ['half',    5,    'oh'],
    choo:    ['squeeze', 7,    'shout'],
    munch:   ['happy',   0,    'munch'],
    win:     ['happy',   -5,   'grin'],
    lose:    ['half',    7,    'frown'],
    draw:    ['open',    -4,   'flat'],
  };
  U.drawKid = function (c, x, y, s, mood = 'idle', t = 0) {
    const [eyes, brow, mouth] = MOODS[mood] || MOODS.idle;
    const E = (cx, cy, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); };
    c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
    c.lineCap = c.lineJoin = 'round';
    if (mood === 'choo') c.rotate(-0.12); else if (mood === 'tickle') c.rotate(0.1 + Math.sin(t * 22) * 0.02);
    else if (mood === 'win' || mood === 'happy') c.translate(0, -Math.abs(Math.sin(t * 7)) * 5);
    else c.rotate(Math.sin(t * 1.5) * 0.02);
    for (const [hx, hy, r] of [[-34, -26, 20], [-20, -43, 21], [2, -50, 23], [24, -42, 21], [37, -24, 18], [-42, -6, 13], [43, -4, 12]]) E(hx, hy, r, r, HAIR);
    E(-43, 8, 10, 12, SHADE); E(43, 8, 10, 12, SHADE); E(-43, 7, 9, 11, SKIN); E(43, 7, 9, 11, SKIN);
    E(0, 6, 42, 41, SHADE); E(-1, 4, 41, 40, SKIN);
    for (const [hx, hy, r] of [[-22, -31, 13], [-3, -35, 14], [16, -32, 13]]) E(hx, hy, r, r * 0.8, HAIR);
    E(-25, 19, 9, 6, '#e8786a'); E(25, 19, 9, 6, '#e8786a');
    c.strokeStyle = c.fillStyle = INK; c.lineWidth = 4.5;
    const blink = eyes === 'open' && t % 3.7 < 0.12;
    for (const d of [-1, 1]) {
      const ex = d * 16, ey = 3;
      c.beginPath();
      if (eyes === 'happy') { c.arc(ex, ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (eyes === 'squeeze') { c.moveTo(ex - d * -7, ey - 6); c.lineTo(ex - d * 6, ey); c.lineTo(ex - d * -7, ey + 6); c.stroke(); }
      else if (blink) { c.moveTo(ex - 7, ey); c.lineTo(ex + 7, ey); c.stroke(); }
      else {
        const r = eyes === 'wide' ? 12 : 10;
        E(ex, ey, r, r + 1, '#fff'); E(ex + Math.sin(t * 0.9) * 2, ey + 1, eyes === 'wide' ? 4 : 6, eyes === 'wide' ? 4 : 6.5, INK);
        if (eyes === 'half') { c.fillStyle = SKIN; c.fillRect(ex - 14, ey - 15, 28, 13); c.beginPath(); c.moveTo(ex - 10, ey - 2); c.lineTo(ex + 10, ey - 2); c.stroke(); }
      }
      c.beginPath(); c.moveTo(ex - 8, -15 + (d < 0 ? brow : -brow) * 0.5 * -1 + Math.min(0, brow)); c.lineTo(ex + 8, -15 + (d < 0 ? brow : -brow) * 0.5 + Math.min(0, brow) - (d < 0 ? brow : -brow)); c.stroke();
    }
    c.beginPath(); c.moveTo(-3, 14); c.quadraticCurveTo(0, 18, 4, 14); c.stroke();
    c.beginPath();
    if (mouth === 'smile') { c.arc(0, 20, 11, 0.25, Math.PI - 0.25); c.stroke(); }
    if (mouth === 'flat') { c.moveTo(-9, 29); c.lineTo(9, 29); c.stroke(); }
    if (mouth === 'frown') { c.arc(0, 38, 11, Math.PI + 0.35, -0.35); c.stroke(); }
    if (mouth === 'wobble') { c.moveTo(-12, 30); c.quadraticCurveTo(-7, 23, -2, 29); c.quadraticCurveTo(4, 35, 12, 27); c.stroke(); }
    if (mouth === 'oh') E(0, 30, 6, 7 + Math.sin(t * 9), '#7a1535');
    if (mouth === 'munch') E(0, 29, 11, 4 + 4 * Math.abs(Math.sin(t * 12)), '#7a1535');
    if (mouth === 'grin' || mouth === 'shout') {
      const h = mouth === 'shout' ? 19 : 15;
      c.fillStyle = '#7a1535'; c.moveTo(-16, 22); c.lineTo(16, 22); c.quadraticCurveTo(14, 22 + h, 0, 22 + h); c.quadraticCurveTo(-14, 22 + h, -16, 22); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-11, 22, 8, 6); c.fillRect(3, 22, 8, 6); // and one missing in the middle
    }
    c.restore();
  };
})(globalThis);
