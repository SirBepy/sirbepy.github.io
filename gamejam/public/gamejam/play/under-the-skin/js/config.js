/* All tuning values live here. Units are map units (the board is 1000 x 600) and seconds. */
(function (g) {
  const U = (g.UTS = g.UTS || {});
  U.TUNE = {
    step: 1 / 30,            // fixed simulation step
    matchTime: 180,          // three minutes, then most connected territory wins
    holdTime: 5,             // seconds you must hold the rival core
    beat: 1,                 // one production pulse per second
    cap: 60,                 // production stops here
    pouchCap: 110,           // storage islands
    speed: 72,               // travel speed along a link
    fastMul: 1.8,            // units leaving a trampoline island
    backMul: 3,              // speed of units blown or snapped back
    fractions: [0.25, 0.5, 1],
    // Tendrils
    range: 242,              // longest link you can grow
    growSpeed: 170,
    flow: 2.4,               // units per second per tendril
    reserve: 4,              // a tendril never drains its island below this
    maxOut: 3,               // tendrils one island can grow
    // Stretching links (The pulse)
    stretchWarn: 1.09,       // turns thin and wobbly
    stretchSnap: 1.2,        // snaps
    stretchHeal: 1.12,       // a snapped road grows back below this
    // The sneeze
    sneezeFirst: 18, sneezeEvery: 21, sneezeWarn: 5,
    // The lunchbox incident
    mobFirst: 16, mobEvery: 15, mobSize: 18, mobGrow: 2, mobRest: 5, mobSpeed: 62,
    snackBonus: 25, snackRecover: 22,
    // Mutations
    springy: 1.25, quick: 1.2, pocketCap: 20, pocketBonus: 4, coreHoldLong: 8,
    snackBigBonus: 15,
  };

  U.SCHEMES = {
    orders: { name: 'Orders', line: 'Drag across your islands, let go on a target, and send a share of each garrison.' },
    tendrils: { name: 'Tendrils', line: 'Grow links between islands. Each one keeps pumping units until you pause or cut it.' },
  };

  U.MUTATIONS = {
    springy:  { name: 'Springy links', line: 'Your links reach 25% further, so you get routes the jellies lack.' },
    pockets:  { name: 'Deep pockets', line: 'Your islands store 20 more, and each capture finds 4 extra units.' },
    quick:    { name: 'Quick feet', line: 'Your units travel 20% faster.' },
    stubborn: { name: 'Stubborn knees', line: 'Your cut-off islands keep producing at half speed.' },
    bouncy:   { name: 'Bouncy core', line: 'Jellies must hold your core for 8 seconds, not 5.' },
    appetite: { name: 'Big appetite', line: 'A snack gives 15 more units and the island recovers twice as fast.' },
    double:   { name: 'Double beat', line: 'Your core produces two units a second.' },
    crumbs:   { name: 'Crumb whisperer', line: 'The Lunch Bunch hits your islands at half strength.' },
  };

  /* ai.every is the decision interval. It is the same in both control schemes. */
  U.LEVELS = [
    { id: 'first', name: 'First contact', map: 'belly', offer: ['springy', 'pockets'], clean: true, seed: 11,
      ai: { every: 3.6, margin: 1.4, noise: 0.45, defend: 0.6 },
      line: 'Thirteen islands, one weak junction each. No mutations here, so both control schemes get the same test.' },
    { id: 'sneeze', name: 'The sneeze', map: 'belly', offer: ['quick', 'stubborn'], sneeze: true, seed: 22,
      ai: { every: 2.5, margin: 1.3, noise: 0.35, defend: 0.7 },
      line: 'Same board. Every gust blows travelling units back to the last island they left.' },
    { id: 'pulse', name: 'The pulse', map: 'heart', offer: ['bouncy', 'appetite'], moving: true, seed: 33,
      ai: { every: 2.3, margin: 1.25, noise: 0.3, defend: 0.85 },
      line: 'Islands drift with the heartbeat. Links stretch thin, then snap.' },
    { id: 'lunch', name: 'The lunchbox incident', map: 'lunch', offer: ['double', 'crumbs'], mob: true, snack: true, seed: 44,
      ai: { every: 2.1, margin: 1.25, noise: 0.15, defend: 0.9 },
      line: 'The Lunch Bunch bothers whoever has the biggest network. You can eat an island for quick reinforcements.' },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
