// Everything is drawn with PixiJS Graphics. Each function draws around (0,0) at the feet of the thing.
{
  const INK = 0x2b1524, L = { width: 3, color: INK, join: 'round', cap: 'round' };
  const C = { ink: INK, gold: 0xffc629, red: 0xb9242f, blue: 0x2f6fb0, skin: 0xf0b98a, wood: 0x8a5230, plank: 0xa86c3c, straw: 0xe0a93e, wall: 0xf4e2c1, glow: 0xffe36b, stone: 0x9c93a4, leaf: 0x3f7d47, plum: 0x4b2140, white: 0xfffaf0 };
  const box = (g, x, y, w, h, f, r = 3) => g.roundRect(x, y, w, h, r).fill(f).stroke(L);
  const dot = (g, x, y, r, f) => g.circle(x, y, r).fill(f).stroke(L);
  const poly = (g, p, f) => g.poly(p).fill(f).stroke(L);

  function chicken(g, x, y, dodge) {
    g.ellipse(x, y - 9, 11, 9).fill(C.white).stroke(L); dot(g, x + 9, y - 19, 6, C.white);
    g.moveTo(x - 3, y).lineTo(x - 3, y + 5).moveTo(x + 4, y).lineTo(x + 4, y + 5).stroke({ ...L, color: 0xe08a1e });
    g.poly([x + 14, y - 20, x + 21, y - 17, x + 14, y - 15]).fill(0xf08a1e);
    if (dodge) { g.ellipse(x + 3, y - 20, 4, 8).fill(C.wood).stroke(L); g.ellipse(x + 15, y - 23, 3.5, 7).fill(C.wood).stroke(L); }
    else g.circle(x + 7, y - 27, 3).circle(x + 11, y - 27, 3).fill(C.red);
    g.circle(x + 11, y - 20, 1.6).fill(INK);
  }
  function dog(g, x, y) {
    box(g, x - 15, y - 17, 27, 12, C.plank, 6); g.moveTo(x - 10, y - 5).lineTo(x - 10, y + 4).moveTo(x + 7, y - 5).lineTo(x + 7, y + 4).moveTo(x - 15, y - 14).lineTo(x - 22, y - 23).stroke(L);
    dot(g, x + 15, y - 21, 8, C.plank); g.ellipse(x + 9, y - 21, 4, 8).fill(C.wood).stroke(L); g.circle(x + 23, y - 20, 2.6).fill(INK); g.circle(x + 17, y - 23, 1.6).fill(INK);
  }
  function sign(g, x, y) { g.moveTo(x, y).lineTo(x, y - 26).stroke(L); box(g, x - 17, y - 42, 34, 18, C.plank); }
  function cow(g, x, y) {
    box(g, x - 28, y - 36, 50, 26, C.white, 9); g.ellipse(x - 12, y - 27, 9, 6).ellipse(x + 8, y - 18, 7, 5).fill(INK);
    for (const d of [-22, -12, 6, 16]) box(g, x + d - 3, y - 12, 7, 12, C.white, 1);
    box(g, x + 16, y - 46, 20, 22, C.white, 7); box(g, x + 20, y - 32, 20, 11, 0xf2a7a0, 5); g.circle(x + 26, y - 39, 2).fill(INK);
    g.moveTo(x + 18, y - 46).lineTo(x + 14, y - 54).moveTo(x + 32, y - 46).lineTo(x + 36, y - 54).stroke(L);
  }
  function bush(g, x, y, moo) {
    if (moo) { for (const d of [-20, -8, 10, 20]) box(g, x + d - 3, y - 11, 8, 13, C.white, 1); g.moveTo(x - 34, y - 26).lineTo(x - 44, y - 38).stroke(L); dot(g, x - 45, y - 40, 3, INK); }
    const b = moo ? -8 : 0;
    g.circle(x - 20, y - 17 + b, 15).circle(x + 20, y - 17 + b, 15).circle(x, y - 28 + b, 20).stroke({ ...L, width: 6 }).circle(x - 20, y - 17 + b, 15).circle(x + 20, y - 17 + b, 15).circle(x, y - 28 + b, 20).fill(C.leaf);
    g.rect(x - 22, y - 14 + b, 44, 12).fill(C.leaf);
    if (moo) { box(g, x + 24, y - 38, 20, 12, 0xf2a7a0, 5); g.circle(x + 38, y - 33, 1.8).fill(INK); g.moveTo(x + 14, y - 52).lineTo(x + 10, y - 62).moveTo(x + 26, y - 48).lineTo(x + 32, y - 58).stroke(L); }
  }
  function windowAt(g, x, y, mode) {   // lit | dodge | decoy
    box(g, x - 11, y - 13, 22, 26, mode === 'decoy' ? 0x5a3c40 : C.glow, 2);
    if (mode === 'lit') g.moveTo(x, y - 13).lineTo(x, y + 13).moveTo(x - 11, y).lineTo(x + 11, y).stroke(L);
    else for (const [dy, a] of [[-8, 2], [1, -2], [9, 1]]) g.poly([x - 15, y + dy - 3 - a, x + 15, y + dy - 3 + a, x + 15, y + dy + 3 + a, x - 15, y + dy + 3 - a]).fill(C.plank).stroke({ ...L, width: 2 });
    if (mode === 'dodge') for (const k of [-1, 1]) g.poly([x + 12 * k, y - 12, x + 26 * k, y - 20, x + 26 * k, y + 16, x + 12 * k, y + 10]).fill({ color: C.glow, alpha: 0.55 });
  }
  // Peasant: hat colour shows the temper (blue meek, green plain, red hothead)
  const HAT = { meek: 0x4a90c8, plain: 0x5c9e4c, hothead: 0xd8342f };
  let fakes = true;   // innocent lookalikes stay hidden until auditing has been taught
  function peasant(g, h, mood = 0, blue = 0) {
    const sk = blue ? 0x7fa6e0 : mood > 2 ? 0xe0503a : mood > 1 ? 0xf08a62 : C.skin;
    poly(g, [-13, 0, -10, -28, 10, -28, 13, 0], [0x7a6a4a, 0x96703f, 0x6b5a7a][h.id % 3]);
    dot(g, 0, -38, blue ? 14 : 12, sk);
    if (h.items.beard && h.dodge !== 'beard') g.poly([-11, -36, 11, -36, 7, -16, 0, -10, -7, -16]).fill(0x7a4a2a).stroke(L);
    poly(g, [-13, -45, 13, -45, 6, -60, -8, -58], HAT[h.temper]);
    const e = -40;
    g.circle(-4.5, e, 1.9).circle(4.5, e, 1.9).fill(INK);
    if (h.temper === 'hothead' || mood > 1) g.moveTo(-9, e - 6).lineTo(-2, e - 3).moveTo(9, e - 6).lineTo(2, e - 3).stroke({ ...L, width: 2 });
    if (blue) g.circle(-9, -34, 4).circle(9, -34, 4).fill(0xa8c4f0);
    else if (!h.items.beard || h.dodge === 'beard') { if (mood > 2) g.ellipse(0, -31, 5, 3).fill(INK); else if (mood > 0) g.moveTo(-4, -31).lineTo(4, -31).stroke({ ...L, width: 2 }); else g.moveTo(-4, -33).quadraticCurveTo(0, -30, 4, -33).stroke({ ...L, width: 2 }); }
    if (h.dodge === 'beard' || h.decoy.beard && fakes) {
      if (h.dodge === 'beard') g.poly([-9, -26, -6, -9, -2, -20, 1, -7, 4, -20, 8, -10, 9, -26]).fill(0x7a4a2a).stroke({ ...L, width: 2 });
      box(g, -14, -35, 28, 11, 0xc8406a, 5);
    }
  }
  function fork(g) { g.moveTo(16, 2).lineTo(16, -52).stroke({ ...L, width: 4, color: C.wood }).moveTo(9, -66).lineTo(9, -52).lineTo(23, -52).lineTo(23, -66).moveTo(16, -52).lineTo(16, -68).stroke(L); }

  function house(g, h, laws) {
    g.clear();
    const on = k => fakes && laws.includes(k), rebel = h.state === 'rebel';
    g.ellipse(6, 4, 112, 13).fill({ color: INK, alpha: 0.16 });
    // chimney
    if (h.items.chimney) {
      box(g, 36, -150, 24, 50, C.stone, 2);
      if (h.dodge === 'chimney') box(g, 31, -164, 34, 22, 0x8494a0, 3);
    } else if (h.decoy.chimney && on('chimney')) { box(g, 36, -146, 24, 46, C.stone, 2); box(g, 31, -160, 34, 22, 0x8494a0, 3); }
    box(g, -76, -84, 152, 86, C.wall, 2);
    for (const x of [-76, -26, 26, 68]) g.rect(x, -84, 8, 86).fill(C.wood);
    g.rect(-76, -84, 152, 7).fill(C.wood); g.rect(-76, -84, 152, 86).stroke(L);
    poly(g, [-94, -80, -58, -136, 58, -136, 94, -80], rebel ? 0x8a3a3a : C.straw);
    g.moveTo(-70, -96).lineTo(-60, -112).moveTo(-30, -90).lineTo(-26, -108).moveTo(14, -100).lineTo(16, -120).moveTo(52, -92).lineTo(46, -110).stroke({ width: 3, color: 0xb07c22, cap: 'round' });
    box(g, -17, -52, 34, 54, C.plank, 4); g.circle(10, -24, 2.6).fill(C.gold);
    const spots = [[-50, -46], [50, -46], [-30, -108], [28, -108]];
    for (let i = 0; i < h.items.window; i++) windowAt(g, ...spots[i], h.dodge === 'window' ? 'dodge' : 'lit');
    if (h.decoy.window && on('window') && h.items.window < 4) windowAt(g, ...spots[h.items.window], 'decoy');
    // yard
    if (h.items.chicken) { const n = h.items.chicken; for (let i = 0; i < n; i++) chicken(g, -146 + (i % 3) * 30, 2 + (i / 3 | 0) * 22, h.dodge === 'chicken'); if (h.dodge === 'chicken') sign(g, -92, -10); }
    else if (h.decoy.chicken && on('chicken')) dog(g, -116, 6);
    if (h.items.cow) h.dodge === 'cow' ? bush(g, 122, 8, true) : cow(g, 118, 8);
    else if (h.decoy.cow && on('cow')) bush(g, 122, 8, false);
    if (rebel) { g.moveTo(0, -136).lineTo(0, -186).stroke({ ...L, width: 4 }); poly(g, [0, -186, 44, -176, 0, -160], C.ink); }
  }
  function soldier(g, col, enemy) {
    const f = enemy ? -1 : 1;
    poly(g, [-12, 0, -10, -28, 10, -28, 12, 0], col); dot(g, 0, -37, 10, C.skin);
    poly(g, [-12, -39, -9, -52, 9, -52, 12, -39], 0xb8bcc8); g.circle(4 * f, -36, 1.8).fill(INK);
    g.moveTo(14 * f, 4).lineTo(14 * f, -56).stroke({ ...L, width: 4, color: C.wood }); poly(g, [14 * f - 5, -54, 14 * f, -70, 14 * f + 5, -54], 0xdde0ea);
    dot(g, -6 * f, -16, 9, enemy ? C.white : C.gold);
  }
  function general(g) {
    poly(g, [-20, 0, -16, -40, 16, -40, 20, 0], C.red); g.rect(-17, -24, 35, 7).fill(C.gold); dot(g, 0, -52, 14, C.skin); g.circle(-6, -54, 2.2).circle(3, -54, 2.2).fill(INK);
    poly(g, [-16, -56, -13, -74, 13, -74, 16, -56], 0xb8bcc8); g.moveTo(0, -74).quadraticCurveTo(6, -100, 26, -88).stroke({ width: 9, color: C.red, cap: 'round' });
    g.moveTo(-15, -46).quadraticCurveTo(-6, -52, -1, -47).quadraticCurveTo(5, -52, 14, -46).stroke({ width: 6, color: 0x7a4a2a, cap: 'round' });
  }
  function taxman(g) {
    poly(g, [-17, 0, -12, -38, 12, -38, 17, 0], 0x6d2a78); g.rect(-13, -22, 27, 6).fill(C.gold); poly(g, [-14, -38, 14, -38, 10, -30, -10, -30], C.white);
    dot(g, 0, -49, 13, C.skin); g.circle(5, -50, 2).fill(INK); g.circle(5, -50, 5.5).stroke({ width: 2, color: C.gold });
    g.moveTo(0, -42).quadraticCurveTo(5, -45, 11, -40).stroke({ ...L, width: 4 });
    g.ellipse(0, -59, 23, 6).fill(0x3a1a4a).stroke(L); box(g, -12, -78, 24, 20, 0x3a1a4a, 5); g.moveTo(-9, -66).quadraticCurveTo(-30, -94, -40, -72).stroke({ width: 7, color: C.red, cap: 'round' });
    box(g, 11, -34, 17, 21, C.paper || 0xf6e3b4, 2); g.moveTo(15, -28).lineTo(24, -28).moveTo(15, -22).lineTo(24, -22).stroke({ ...L, width: 2 });
  }
  function cart(g, load) {
    g.clear(); g.ellipse(0, 3, 34, 7).fill({ color: INK, alpha: 0.16 });
    const n = Math.min(26, load / 6 | 0);
    for (let i = 0; i < n; i++) { const row = i < 7 ? 0 : i < 13 ? 1 : i < 18 ? 2 : i < 22 ? 3 : 4, st = [0, 7, 13, 18, 22][row], w = [7, 6, 5, 4, 4][row]; g.circle((i - st - (w - 1) / 2) * 8, -34 - row * 7, 6).fill(C.gold).stroke({ width: 2, color: 0x9a6510 }); }
    poly(g, [-32, -34, 32, -34, 25, -12, -25, -12], C.plank); dot(g, 0, -8, 12, C.wood); g.circle(0, -8, 3).fill(INK);
  }
  function wagon(g, chest) {
    g.clear(); g.ellipse(0, 6, 74, 11).fill({ color: INK, alpha: 0.18 });
    const n = Math.min(40, Math.ceil(chest / 7));
    for (let i = 0; i < n; i++) { const row = i / 11 | 0; g.circle(-45 + (i % 11) * 9 + row * 4, -62 - row * 8, 7).fill(C.gold).stroke({ width: 2, color: 0x9a6510 }); }
    box(g, -60, -62, 120, 42, C.red, 6); g.rect(-60, -46, 120, 6).fill(C.gold); box(g, -11, -54, 22, 22, C.gold, 3); g.circle(0, -43, 3.5).fill(INK);
    for (const x of [-38, 38]) { dot(g, x, -12, 17, C.wood); g.circle(x, -12, 4).fill(INK); }
    g.moveTo(-60, -60).lineTo(-60, -150).stroke({ ...L, width: 5 }); poly(g, [-60, -150, -2, -142, -14, -126, -2, -110, -60, -114], C.red); g.circle(-36, -131, 9).fill(C.gold);
  }
  function wall(g, broken) {
    g.clear();
    for (let i = 0; i < 9; i++) {
      const y = 368 + i * 40, H = broken ? 18 + (i * 37 % 26) : 92;
      if (broken && i > 1 && i < 5) continue;
      if (broken) poly(g, [-14, y, -14, y - H, -2, y - H - 9, 6, y - H + 6, 14, y - H - 4, 14, y], C.wood);
      else poly(g, [-14, y, -14, y - H, 0, y - H - 16, 14, y - H, 14, y], C.plank);
    }
    g.moveTo(0, 290).lineTo(0, 180).stroke({ ...L, width: 5 }); poly(g, [0, 180, 62, 190, 48, 206, 62, 222, 0, 226], broken ? C.red : C.blue); g.circle(24, 204, 9).fill(broken ? C.gold : C.white);
  }
  function catapult(g) { box(g, -34, -18, 68, 12, C.plank); dot(g, -22, -6, 9, C.wood); dot(g, 22, -6, 9, C.wood); g.moveTo(14, -18).lineTo(0, -46).lineTo(-14, -18).stroke({ ...L, width: 5, color: C.wood }); }
  function castle(g) {
    const s = 0xb3a9bd;
    for (const x of [-150, 150]) { box(g, x - 42, -300, 84, 310, s, 2); for (let i = 0; i < 3; i++) box(g, x - 46 + i * 34, -324, 24, 28, s, 2); box(g, x - 8, -240, 16, 40, INK, 8); poly(g, [x, -324, x, -400, x + 50, -384, x, -366], C.blue); }
    box(g, -110, -210, 220, 220, 0xc8bfd0, 2); for (let i = 0; i < 5; i++) box(g, -108 + i * 46, -234, 30, 28, 0xc8bfd0, 2);
    g.moveTo(-48, 8).lineTo(-48, -80).quadraticCurveTo(0, -140, 48, -80).lineTo(48, 8).closePath().fill(0x3a2030).stroke(L);
  }
  function king(g, mood) {
    const sk = mood > 2 ? 0xe0503a : mood > 1 ? 0xf08a62 : C.skin;
    poly(g, [-30, 0, -22, -50, 22, -50, 30, 0], C.blue); g.rect(-6, -50, 12, 50).fill(C.white); dot(g, 0, -66, 22, sk);
    poly(g, [-20, -62, 20, -62, 14, -34, 0, -24, -14, -34], C.white); g.circle(-8, -70, 2.6).circle(8, -70, 2.6).fill(INK);
    if (mood > 1) g.moveTo(-15, -80).lineTo(-4, -75).moveTo(15, -80).lineTo(4, -75).stroke(L);
    poly(g, [-20, -82, -24, -108, -10, -94, 0, -112, 10, -94, 24, -108, 20, -82], C.gold);
  }
  function face(g, h, mood, blue) {  // the big face you read while squeezing
    g.clear(); g.circle(0, 0, 62).fill(mood > 2 ? 0xffd0c0 : 0xfff6db).stroke({ ...L, width: 5 }); g.poly([-14, 58, 14, 58, 0, 84]).fill(mood > 2 ? 0xffd0c0 : 0xfff6db).stroke({ ...L, width: 5 }); g.rect(-13, 52, 26, 8).fill(mood > 2 ? 0xffd0c0 : 0xfff6db);
  }
  window.Art = { set fakes(v) { fakes = v; }, general, C, L, INK, house, peasant, fork, soldier, taxman, cart, wagon, wall, catapult, castle, king, face, box, dot, poly };

  // Small SVG icons for the DOM parts (decree cards and list of laws)
  const w = p => `<svg viewBox="0 0 64 64" fill="none" stroke="#2b1524" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
  window.GeneralFace = w('<path stroke="#b9242f" stroke-width="8" d="M32 14c0-12 10-12 18-6"/><path fill="#b9242f" d="M8 62c2-12 12-16 24-16s22 4 24 16z"/><circle cx="32" cy="34" r="17" fill="#f0b98a"/><path fill="#b8bcc8" d="M13 32c0-24 38-24 38 0z"/><path d="M25 37v1M39 37v1"/><path stroke="#7a4a2a" stroke-width="6" d="M20 46c4-4 9-4 12-1 3-3 8-3 12 1"/>');
  window.Icons = {
    window: w('<path fill="#ffe36b" d="M14 8h36v48H14z"/><path d="M32 8v48M14 32h36"/>'),
    chicken: w('<ellipse cx="28" cy="38" rx="20" ry="15" fill="#fffaf0"/><circle cx="44" cy="22" r="10" fill="#fffaf0"/><path fill="#f08a1e" d="M53 20l9 4-9 4z"/><path stroke="#b9242f" stroke-width="6" d="M40 10l3 2 4-3"/><path d="M22 53v7M34 53v7"/><circle cx="46" cy="21" r="1"/>'),
    cow: w('<path d="M14 18L6 8M50 18l8-10"/><rect x="12" y="14" width="40" height="28" rx="10" fill="#fffaf0"/><path fill="#2b1524" d="M14 18h12v10H14z"/><rect x="14" y="36" width="36" height="20" rx="9" fill="#f2a7a0"/><path d="M25 46v1M39 46v1M42 25v1"/>'),
    chimney: w('<path fill="#9c93a4" d="M20 28h24v30H20z"/><path fill="#9c93a4" d="M16 22h32v9H16z"/><path d="M30 16c-6-5 8-6 2-12M40 16c-4-4 5-5 2-9"/>'),
    beard: w('<circle cx="32" cy="24" r="18" fill="#f0b98a"/><path fill="#7a4a2a" d="M13 26c6 4 12 0 19 0s13 4 19 0c1 18-10 30-19 34-9-4-20-16-19-34z"/><path d="M25 18v1M39 18v1M27 35h10"/>'),
    breath: w('<circle cx="24" cy="32" r="18" fill="#7fa6e0"/><path d="M18 27v1M28 27v1"/><circle cx="29" cy="38" r="4" fill="#fffaf0"/><path d="M46 28h12M46 38h14M46 48h9"/>')
  };
}
