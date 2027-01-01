// Animated canvas backdrops for the landing pages. A page names one in its data (`background`);
// from mid December to early January every page swaps to snow on its own; `?bg=<name>` previews
// any of them. Every painter brightens or reacts near the pointer and all of them stop when the
// tab is hidden. Reduced motion never starts one.

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const hexToRgb = (hex) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
// A repeatable random sequence (mulberry32), so a scene is laid out the same on every load.
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// A fixed value in [0, 1) for a cell of a layout, so a lattice needs no stored state.
const hash = (i, j, k = 0) => {
  const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

// The four arrows of the app backdrop (sirbepy-styleguide, widget/background_pattern.svg), one SVG path each.
const PATTERN_ARROWS = [
  "m431.11 261.66c40.86-3.2 107.1 59.8 107.1 59.8 0 0 6.33-107.74 29.99-118.5-32.27 4.07-91.31-25.52-91.31-25.52 0 0-27.9 70.67-45.78 84.22z",
  "m181.11 513.66c40.86-3.2 107.1 59.8 107.1 59.8 0 0 6.33-107.74 29.99-118.5-32.27 4.07-91.31-25.52-91.31-25.52 0 0-27.9 70.67-45.78 84.22z",
  "m-68.89 261.66c40.86-3.2 107.1 59.8 107.1 59.8 0 0 6.33-107.74 29.99-118.5-32.27 4.07-91.31-25.52-91.31-25.52 0 0-27.9 70.67-45.78 84.22z",
  "m181.11 12.66c40.86-3.2 107.1 59.8 107.1 59.8 0 0 6.33-107.74 29.99-118.5-32.27 4.07-91.31-25.52-91.31-25.52 0 0-27.9 70.67-45.78 84.22z",
];

export const BACKGROUNDS = ["constellation", "embers", "waves", "grid", "orbs", "bubbles", "voice", "counts", "strings", "pulse", "blocks", "cubes", "pattern", "tiles", "timeline", "snow"];

// Which way a dot lattice's swell travels, as the sign of its x and y motion.
export const DIRECTIONS = { "down-right": [1, 1], "up-left": [-1, -1], "down-left": [-1, 1], "up-right": [1, -1] };

// Everything but the two ease times and a dot lattice's `direction` (a key of DIRECTIONS) is a
// multiplier on what the painter draws. `speed` is the idle drift, `reach` and `strength` are how
// far and how hard the pointer is felt, and `easeIn` / `easeOut` are the seconds that reaction takes
// to build up and to settle (0 is instant).
// The per-kind values were picked by eye on the tuning page.
const BASE_TUNE = { speed: 1, amount: 1, size: 1, bright: 1, reach: 1, strength: 1, easeIn: 0, easeOut: 0 };
const TUNED = {
  bubbles: { bright: 0.7, reach: 2.5, strength: 0.8, easeIn: 0.7, easeOut: 2.5 },
  counts: { easeIn: 0.3, easeOut: 2 },
  blocks: { easeIn: 0.3, easeOut: 2.5 },
  pulse: { easeIn: 0.3, easeOut: 2 },
  // At full strength these three read as loud behind the text. Tiles and timeline fill the whole
  // screen with shapes, so they are dimmed further than the scattered cubes.
  cubes: { bright: 0.5, easeIn: 0.3, easeOut: 2.5 },
  // The app's own pattern is already faint (8%), so it keeps full brightness.
  pattern: { easeIn: 0.3, easeOut: 2 },
  tiles: { bright: 0.3, easeIn: 0.2, easeOut: 2 },
  timeline: { bright: 0.3, easeIn: 0.15, easeOut: 1.6 },
  // A plucked string rings for a while, so it settles slowly.
  strings: { easeIn: 0.05, easeOut: 2.2 },
  grid: { speed: 2.4, size: 0.8, bright: 0.5, strength: 2.55, easeIn: 0.5, easeOut: 3.6, direction: "down-right" },
  orbs: { speed: 3, amount: 0.3, size: 2.5, bright: 0.3, strength: 0.55, easeIn: 0.1, easeOut: 3.1, direction: "up-left" },
  voice: { speed: 0.4, bright: 1, reach: 0.55, strength: 0.6, easeIn: 0.4, easeOut: 2.4, path: "center-top" },
  waves: { speed: 0.45, amount: 0.95, size: 0.45, bright: 0.55, reach: 0.45, strength: 2.4, easeIn: 0.2, easeOut: 3 },
};
// Where the voice line's centre sits at the top and at the bottom of the page: the bottom edge of
// the nav bar, the middle of the screen, or the bottom edge of the screen. `loops` adds whole
// screens of drift in the same direction. Either way the line reaches the top edge as the page
// ends, and the next one is entering from the bottom edge at that moment.
export const VOICE_PATHS = {
  "center-top": { from: "center", to: "top", loops: 0 },
};
export const tuneFor = (kind) => ({ ...BASE_TUNE, ...TUNED[kind] });

// One frame of the pointer reaction moving toward `target`: about 95% of the way after the ease time.
export function easeToward(prev, target, dt, easeIn, easeOut) {
  const seconds = target > prev ? easeIn : easeOut;
  if (!(seconds > 0.01)) return target;
  return prev + (target - prev) * (1 - Math.exp((-3 * dt) / seconds));
}

// Two weeks either side of Christmas Day: 11 December to 8 January, local time.
export function isWinterSeason(date = new Date()) {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 11) || (month === 0 && day <= 8);
}

export function pickBackground(preferred = "constellation", search = window.location.search, date = new Date()) {
  const asked = new URLSearchParams(search).get("bg");
  if (BACKGROUNDS.includes(asked)) return asked;
  return isWinterSeason(date) ? "snow" : preferred;
}

// How many things fit on this screen: area divided by a per-style spacing, kept within sane bounds.
const countFor = (s, per, lo, hi) => Math.max(1, Math.round(clamp((s.w * s.h) / per, lo, hi) * s.tune.amount));
const nearness = (s, x, y, reach) => {
  const r = reach * s.tune.reach;
  return r > 0 ? clamp(1 - Math.hypot(x - s.mouse.x, y - s.mouse.y) / r, 0, 1) : 0;
};
const eased = (s, prev, target) => easeToward(prev || 0, target, s.dt, s.tune.easeIn, s.tune.easeOut);
const paint = (s, c, a) => rgba(c, clamp(a * s.tune.bright, 0, 1));
// Sideways shove away from the pointer. The offset is capped at the reach because an eased reaction
// outlives the pointer, which may by then be far away or off the page.
const shove = (s, x, near, reach, force) => {
  if (near <= 0.001 || s.mouse.x < -9000) return 0;
  const r = reach * s.tune.reach;
  return clamp(x - s.mouse.x, -r, r) * near * s.tune.strength * s.dt * force;
};

// Each painter's frame gets `dt` already scaled by the tuned speed; `s.dt` is real time.
const painters = {
  // Drifting dots joined by hairlines that light up near the pointer.
  constellation(s) {
    const REACH = 230;
    const LINK = 135;
    let dots = [];
    return {
      resize(rebuild) {
        if (dots.length && !rebuild) return;
        dots = Array.from({ length: countFor(s, 17000, 34, 90) }, (_, i) => {
          const a = Math.random() * Math.PI * 2;
          const v = rand(9, 25);
          return { x: Math.random() * s.w, y: Math.random() * s.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(1.1, 2.4), c: s.colors[i % 2] };
        });
      },
      frame(dt) {
        const { ctx, w, h } = s;
        const { size, strength } = s.tune;
        for (const p of dots) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < -20) p.x = w + 20;
          else if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          else if (p.y > h + 20) p.y = -20;
          p.near = eased(s, p.near, nearness(s, p.x, p.y, REACH));
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < dots.length; i++) {
          const p = dots[i];
          for (let j = i + 1; j < dots.length; j++) {
            const q = dots[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d > LINK) continue;
            ctx.strokeStyle = paint(s, p.c, (1 - d / LINK) * (0.11 + 0.55 * strength * Math.max(p.near, q.near)));
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        for (const p of dots) {
          const k = p.near * strength;
          ctx.fillStyle = paint(s, p.c, 0.3 + 0.65 * k);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * size * (1 + 0.9 * k), 0, Math.PI * 2);
          ctx.fill();
        }
      },
    };
  },

  // Sparks that rise from the bottom edge, flicker, and are pushed aside by the pointer.
  embers(s) {
    let sparks = [];
    const spawn = (anywhere) => ({
      x: Math.random() * s.w,
      y: anywhere ? Math.random() * s.h : s.h + 20,
      vy: -rand(16, 48),
      r: rand(0.9, 2.6),
      phase: Math.random() * 6.28,
      sway: rand(6, 20),
      flicker: rand(1.5, 4),
      c: Math.random() < 0.6 ? s.colors[0] : s.colors[1],
    });
    return {
      resize(rebuild) {
        if (sparks.length && !rebuild) return;
        sparks = Array.from({ length: countFor(s, 24000, 26, 64) }, () => spawn(true));
      },
      frame(dt, t) {
        const { ctx } = s;
        const { size, strength } = s.tune;
        sparks.forEach((p, i) => {
          p.y += p.vy * dt;
          p.x += Math.sin(t * 0.0006 + p.phase) * p.sway * dt;
          p.near = eased(s, p.near, nearness(s, p.x, p.y, 160));
          p.x += shove(s, p.x, p.near, 160, 1.4);
          if (p.y < -20) sparks[i] = spawn(false);
          const glow = 0.45 + 0.35 * Math.sin(t * 0.001 * p.flicker + p.phase) + p.near * strength * 0.4;
          ctx.fillStyle = paint(s, p.c, 0.08 * glow);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * size * 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = paint(s, p.c, clamp(glow, 0.1, 1));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * size, 0, Math.PI * 2);
          ctx.fill();
        });
      },
    };
  },

  // Slow layered ribbons that swell where the pointer passes. Size is the height of the ribbons.
  waves(s) {
    let lines = [];
    return {
      resize() {
        const count = Math.max(1, Math.round(6 * s.tune.amount));
        if (lines.length === count) return;
        lines = Array.from({ length: count }, (_, i) => ({
          base: 0.2 + i * (0.65 / Math.max(1, count - 1)),
          amp: rand(16, 34),
          k: rand(0.004, 0.009),
          speed: rand(0.00018, 0.0004) * (i % 2 ? -1 : 1),
          phase: Math.random() * 6.28,
          c: s.colors[i % 2],
          alpha: 0.1 + (i % 3) * 0.05,
          near: [],
        }));
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength } = s.tune;
        ctx.lineWidth = 1.4;
        for (const l of lines) {
          ctx.strokeStyle = paint(s, l.c, l.alpha);
          ctx.beginPath();
          for (let x = -10, n = 0; x <= w + 10; x += 10, n++) {
            const y0 = h * l.base + Math.sin(x * l.k + t * l.speed * 6 + l.phase) * l.amp * size;
            l.near[n] = eased(s, l.near[n], nearness(s, x, y0, 200));
            const y = y0 + Math.sin(x * 0.02 + t * 0.002) * 14 * strength * l.near[n];
            if (n === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      },
    };
  },

  // A calm lattice of dots; a travelling swell passes through it and the pointer lifts the dots.
  grid(s) {
    let lifted = [];
    return {
      resize(rebuild) {
        if (rebuild) lifted = [];
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const gap = 38 / Math.sqrt(amount);
        for (let j = 0, n = 0; (j + 0.5) * gap < h; j++) {
          for (let i = 0; (i + 0.5) * gap < w; i++, n++) {
            const x = (i + 0.5) * gap;
            const y = (j + 0.5) * gap;
            const [sx, sy] = DIRECTIONS[s.tune.direction] ?? DIRECTIONS["down-right"];
            const swell = Math.sin(x * 0.011 * sx + y * 0.009 * sy - t * 0.0007) * 0.5 + 0.5;
            lifted[n] = eased(s, lifted[n], nearness(s, x, y, 190));
            const k = lifted[n] * strength;
            ctx.fillStyle = paint(s, s.colors[(i + j + 1) % 2], 0.07 + 0.28 * swell * swell + 0.6 * k);
            ctx.beginPath();
            ctx.arc(x, y, (0.8 + 1.3 * swell + 1.9 * k) * size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
    };
  },

  // Soft rings and discs that float up and swell as the pointer comes near; playful on purpose.
  bubbles(s) {
    let items = [];
    const make = (anywhere) => ({
      x: Math.random() * s.w,
      y: anywhere ? Math.random() * s.h : s.h + 60 * s.tune.size,
      r: rand(8, 48),
      vy: -rand(8, 26),
      phase: Math.random() * 6.28,
      drift: rand(4, 14),
      ring: Math.random() < 0.65,
      c: Math.random() < 0.5 ? s.colors[0] : s.colors[1],
    });
    return {
      resize(rebuild) {
        if (items.length && !rebuild) return;
        items = Array.from({ length: countFor(s, 30000, 14, 40) }, () => make(true));
      },
      frame(dt, t) {
        const { ctx } = s;
        const { size, strength } = s.tune;
        items.forEach((b, i) => {
          b.y += b.vy * dt;
          b.x += Math.sin(t * 0.0005 + b.phase) * b.drift * dt;
          if (b.y < -b.r * size * 2) items[i] = make(false);
          b.near = eased(s, b.near, nearness(s, b.x, b.y, 220));
          const k = b.near * strength;
          const r = b.r * size * (1 + k * 0.45);
          ctx.beginPath();
          ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
          if (b.ring) {
            ctx.strokeStyle = paint(s, b.c, 0.16 + k * 0.4);
            ctx.lineWidth = 1.5;
            ctx.stroke();
          } else {
            ctx.fillStyle = paint(s, b.c, 0.05 + k * 0.18);
            ctx.fill();
          }
        });
      },
    };
  },

  // A row of rounded bars along the lower edge that rise and fall like a voice on a level meter,
  // the shape of the SirSay icon's mustache. A slow swell travels through it and the pointer lifts the bars.
  voice(s) {
    let lifted = [];
    let ripples = [];
    let hold = null;
    let gapNow = 24;
    let current = []; // the lines on screen this frame: { id, cy }
    const halves = new Map(); // line id -> each bar's current half height, so a press can tell whether it landed on a line
    return {
      resize(rebuild) {
        if (rebuild) lifted = [];
      },
      // Pressing on a line starts charging it under the pointer; letting go sends a ring along
      // that line, stronger and faster the longer it was held. A press anywhere else does nothing.
      press(x, y) {
        const i = Math.floor(x / gapNow);
        const hit = current.find((l) => Math.abs(y - l.cy) <= (halves.get(l.id)?.[i] || 0) + 14);
        if (hit) hold = { x, held: 0, id: hit.id };
      },
      release() {
        if (!hold) return;
        const c = Math.min(1, hold.held / 1.4);
        ripples.push({ x: hold.x, id: hold.id, age: 0, c, speed: 520 + 560 * c, life: 2 + 1.6 * c });
        hold = null;
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const gap = 24 / Math.sqrt(amount);
        gapNow = gap;
        const reach = h * 0.2;
        // The line trails the page: `scroll` is how far down the page the reader is (0 to 1), read
        // as it is with no easing, so the line never lags the content. The top of the page is the
        // bottom edge of the nav bar, which would otherwise cover the line.
        const path = VOICE_PATHS[s.tune.path] || VOICE_PATHS["center-top"];
        const at = { top: s.navH, center: h / 2, bottom: h };
        const yFrom = at[path.from];
        const yTo = at[path.to];
        current = [];
        if (path.loops !== undefined) {
          // The next line enters from the bottom edge as this one reaches the top, so the page ends
          // half on the top edge and half on the bottom edge; `loops` adds whole screens of drift.
          const period = h - s.navH;
          const start = yFrom - (yFrom - yTo + path.loops * period) * s.scroll;
          const lo = Math.ceil((-reach * 1.5 - start) / period);
          const hi = Math.floor((h + reach * 1.5 - start) / period);
          for (let k = lo; k <= hi; k++) current.push({ id: k, cy: start + k * period });
        } else {
          current.push({ id: 0, cy: yFrom + (yTo - yFrom) * s.scroll });
        }
        ripples = ripples.filter((r) => (r.age += s.dt) < r.life);
        const charge = hold ? Math.min(1, (hold.held += s.dt) / 1.4) : 0;
        ctx.lineWidth = 6 * size;
        ctx.lineCap = "round";
        for (const line of current) {
        const lineHalves = halves.get(line.id) || [];
        halves.set(line.id, lineHalves);
        for (let i = 0; (i + 0.5) * gap < w; i++) {
          const x = (i + 0.5) * gap;
          const xw = x + line.id * 410; // each line has its own wave
          const swell = 0.5 + 0.5 * Math.sin(xw * 0.004 - t * 0.0004);
          const talk = 0.5 + 0.5 * Math.sin(xw * 0.05 + t * 0.0016) * Math.sin(xw * 0.021 - t * 0.001);
          // The pointer is felt along the whole row, whatever its height: moving across the page
          // makes the bars under it jump like a voice, and they settle back after it passes.
          const along = s.mouse.x < -9000 ? 0 : clamp(1 - Math.abs(x - s.mouse.x) / (190 * s.tune.reach), 0, 1);
          lifted[i] = eased(s, lifted[i], along * along);
          let ring = 0;
          for (const r of ripples) {
            if (r.id !== line.id) continue;
            const d = Math.abs(x - r.x) - r.speed * r.age;
            ring = Math.max(ring, Math.exp(-(d * d) / (3600 * (1 + r.c))) * (1 - r.age / r.life) * (0.55 + 0.45 * r.c));
          }
          // While held, a swell grows under the pointer and glows brighter at its centre.
          const near = hold?.id === line.id ? Math.exp(-(((x - hold.x) / (110 + 130 * charge)) ** 2)) : 0;
          const swellUp = near * (0.25 + 0.75 * charge);
          const kn = Math.max(lifted[i], ring, swellUp);
          const k = kn * strength + ring * 0.6 + swellUp * 0.5;
          const chatter = 0.55 + 0.45 * Math.sin(xw * 0.13 + t * 0.011) * Math.sin(xw * 0.07 - t * 0.007);
          const half = (4 + reach * swell * talk * (0.35 + 0.65 * swell) + reach * 0.9 * k * chatter) * size;
          // Hovering brings a bar up to the brightest an idle bar gets, then a little past it.
          const glow = Math.max(swell * talk, Math.min(1, k));
          lineHalves[i] = half;
          ctx.strokeStyle = paint(s, s.colors[i % 2], (0.05 + 0.15 * glow) * (1 + 0.6 * kn + 1.2 * near * charge));
          ctx.beginPath();
          ctx.moveTo(x, line.cy - half);
          ctx.lineTo(x, line.cy + half);
          ctx.stroke();
        }
        }
      },
    };
  },

  // Rows of eight ticks, like the 8-counts of a dance sheet, drifting up as if the sheet scrolls.
  // A beat runs through every row at a steady tempo: the tick on the current count lights up and
  // fades over the next beats. Each row starts on a different count, so the light reads as a
  // diagonal rather than a column. The count of one is a little bolder; the pointer lifts ticks.
  counts(s) {
    const BPM = 116;
    const CELL = 34;
    const GROUP_GAP = 22;
    const lifted = new Map(); // "row:col" -> eased pointer reaction, only while it is above zero
    let firstRow = -Infinity;
    return {
      resize(rebuild) {
        if (rebuild) lifted.clear();
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const rowGap = 58 / Math.sqrt(amount);
        const groupW = 8 * CELL + GROUP_GAP;
        const drift = t * 0.008; // px the sheet has scrolled, at 8 px a second of tuned time
        const beat = t / (60000 / BPM);
        // Groups are centred on the page, so a narrow phone still shows whole 8-counts in the middle.
        const groups = Math.ceil(w / groupW) + 1;
        const x0 = (w - groups * groupW + GROUP_GAP) / 2;
        ctx.lineCap = "round";
        const first = Math.floor(drift / rowGap) - 1;
        const last = first + Math.ceil(h / rowGap) + 2;
        // A row that scrolls off the top is never visited again, so its lifted ticks would stay forever.
        if (first > firstRow) {
          for (const key of lifted.keys()) if (parseInt(key, 10) < first) lifted.delete(key);
          firstRow = first;
        }
        for (let row = first; row <= last; row++) {
          const y = row * rowGap - drift;
          const lead = (((beat + row * 3) % 8) + 8) % 8;
          for (let g = 0; g < groups; g++) {
            for (let c = 0; c < 8; c++) {
              const x = x0 + g * groupW + (c + 0.5) * CELL;
              const age = (((lead - c) % 8) + 8) % 8; // beats since this count was hit
              const glow = Math.exp(-age * 1.6);
              const key = `${row}:${g * 8 + c}`;
              const near = eased(s, lifted.get(key), nearness(s, x, y, 170));
              if (near > 0.002) lifted.set(key, near);
              else lifted.delete(key);
              const k = near * strength;
              const one = c === 0 ? 1 : 0;
              ctx.lineWidth = (3 + one * 1.5 + glow * 3 + k * 5) * size;
              ctx.strokeStyle = paint(s, s.colors[g % 2], 0.05 + one * 0.03 + 0.6 * glow * glow + 0.5 * k);
              const half = CELL * 0.3 * size * (1 + 0.25 * k);
              ctx.beginPath();
              ctx.moveTo(x - half, y);
              ctx.lineTo(x + half, y);
              ctx.stroke();
            }
          }
        }
      },
    };
  },

  // Sets of six strings across the page, thin to thick like a guitar's, each humming faintly as a
  // standing wave. Moving the pointer across a string plucks it where it was crossed: it takes the
  // bent shape of a plucked string, rings, brightens and settles over the ease-out time.
  strings(s) {
    const STEP = 12; // px between the points of one string's line
    const plucked = new Map(); // string index -> { near, at }: the eased pluck and where it landed
    return {
      resize(rebuild) {
        if (rebuild) plucked.clear();
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const gap = 26 / Math.sqrt(amount);
        const setGap = gap * 2.6;
        const setH = 5 * gap + setGap;
        const sets = Math.ceil(h / setH) + 1;
        ctx.lineCap = "round";
        // One set above the top edge, so a thick string half off-screen is still drawn.
        for (let set = -1; set < sets; set++) {
          for (let k = 0; k < 6; k++) {
            const id = set * 6 + k;
            const y0 = set * setH + k * gap + setGap / 2;
            if (y0 < -40 || y0 > h + 40) continue;
            const on = s.mouse.x > -9000 && Math.abs(s.mouse.y - y0) < 16 * s.tune.reach ? 1 : 0;
            // Only a string that is or was plucked gets an entry, so a resting frame allocates nothing.
            let p = plucked.get(id);
            if (on && !p) plucked.set(id, (p = { near: 0, at: w / 2 }));
            if (p) {
              if (on) p.at = clamp(s.mouse.x, 40, w - 40);
              p.near = eased(s, p.near, on);
              if (p.near <= 0.002) plucked.delete(id);
            }
            const kick = p ? p.near * strength : 0;
            const at = p ? p.at : w / 2;
            const mode = 1 + (id % 3);
            const hum = Math.sin(t * 0.0011 * (1 + k * 0.17) + id * 1.7);
            const ring = Math.cos(t * 0.022 * (1 + k * 0.08)) * kick * 18 * size;
            ctx.lineWidth = (0.8 + k * 0.32) * size * (1 + kick * 0.6);
            ctx.strokeStyle = paint(s, s.colors[(set + 2) % 2], 0.09 + k * 0.012 + 0.55 * kick);
            ctx.beginPath();
            for (let x = 0; x <= w + STEP; x += STEP) {
              const idle = Math.sin((Math.PI * mode * x) / w) * 2.2 * size * hum;
              // A plucked string is a triangle with its corner where it was pulled.
              const bend = x < at ? x / at : (w - x) / (w - at);
              const y = y0 + idle + ring * clamp(bend, 0, 1);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
      },
    };
  },

  // Slow rings that leave the middle of the hero one after another, like a heartbeat that keeps the
  // screen awake, and fade as they spread. A ring brightens where it passes under the pointer.
  pulse(s) {
    const PERIOD = 2600; // ms of tuned time between two rings
    const GROW = 0.07; // px a ring widens per ms of tuned time
    const lit = new Map(); // ring number -> eased pointer reaction
    return {
      resize() {},
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength } = s.tune;
        const cx = w / 2;
        const cy = h * 0.46;
        const maxR = Math.hypot(w, h) * 0.62;
        const newest = Math.floor(t / PERIOD);
        const oldest = newest - Math.ceil(maxR / (GROW * PERIOD));
        const pointerR = s.mouse.x < -9000 ? -9999 : Math.hypot(s.mouse.x - cx, s.mouse.y - cy);
        const angle = Math.atan2(s.mouse.y - cy, s.mouse.x - cx);
        for (const key of lit.keys()) if (key < oldest) lit.delete(key);
        for (let n = oldest; n <= newest; n++) {
          const r = (t - n * PERIOD) * GROW;
          if (r <= 0 || r > maxR) continue;
          const fade = 1 - r / maxR;
          const near = eased(s, lit.get(n), clamp(1 - Math.abs(r - pointerR) / (90 * s.tune.reach), 0, 1));
          if (near > 0.002) lit.set(n, near);
          else lit.delete(n);
          const k = near * strength;
          const c = s.colors[((n % 2) + 2) % 2];
          ctx.lineWidth = 1.6 * size;
          ctx.strokeStyle = paint(s, c, 0.22 * fade * fade + 0.05 * fade);
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          if (k > 0.002) {
            // The stretch of ring under the pointer glows, so the reaction reads as local.
            ctx.lineWidth = (1.6 + 3 * k) * size;
            ctx.strokeStyle = paint(s, c, 0.6 * k * (0.4 + 0.6 * fade));
            ctx.beginPath();
            ctx.arc(cx, cy, r, angle - 0.5, angle + 0.5);
            ctx.stroke();
          }
        }
      },
    };
  },

  // A lattice of small square blocks with a sync sweeping through it diagonally: blocks light up as
  // the sweep passes and dim after it, and a few blocks that were missing (drawn as outlines) fill
  // in when it reaches them, like the mods a check restores. Each pass picks new missing blocks.
  // The pointer lifts the blocks under it.
  blocks(s) {
    let lifted = [];
    return {
      resize(rebuild) {
        if (rebuild) lifted = [];
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const gap = 34 / Math.sqrt(amount);
        const band = 260;
        const lap = w + h + band * 2;
        const pos = (t * 0.075) % lap - band; // where the sweep's front is, along x + y
        const pass = Math.floor((t * 0.075) / lap);
        const half = 8 * size;
        for (let j = 0, n = 0; (j + 0.5) * gap < h + gap; j++) {
          for (let i = 0; (i + 0.5) * gap < w + gap; i++, n++) {
            const x = (i + 0.5) * gap;
            const y = (j + 0.5) * gap;
            const behind = pos - (x + y); // px since the sweep passed this block (negative: not yet)
            const glow = behind >= 0 ? Math.exp(-behind / band) : 0;
            const missing = behind < 0 && hash(i, j, pass) < 0.06;
            lifted[n] = eased(s, lifted[n], nearness(s, x, y, 170));
            const k = lifted[n] * strength;
            const r = half * (1 + 0.35 * k + 0.15 * glow);
            const c = s.colors[(i + j) % 2];
            if (missing) {
              ctx.lineWidth = 1.2;
              ctx.strokeStyle = paint(s, c, 0.16 + 0.4 * k);
              ctx.strokeRect(x - r, y - r, r * 2, r * 2);
            } else {
              ctx.fillStyle = paint(s, c, 0.05 + 0.32 * glow * glow + 0.5 * k);
              ctx.fillRect(x - r, y - r, r * 2, r * 2);
            }
          }
        }
      },
    };
  },

  // Small blocky cubes, the kind a game character is built from, rising slowly and turning a little
  // as they go. Each shows three faces lit from above. The pointer pushes them aside and lights them.
  cubes(s) {
    const rng = seeded(11);
    let items = [];
    const make = (anywhere) => ({
      x: rng() * s.w,
      y: anywhere ? rng() * s.h : s.h + 50,
      r: 7 + rng() * 15,
      vy: -(6 + rng() * 14),
      turn: (rng() - 0.5) * 0.3,
      a: (rng() - 0.5) * 0.6,
      c: rng() < 0.5 ? 0 : 1,
      near: 0,
    });
    const face = (ctx, x, y, pts) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (const [px, py] of pts) ctx.lineTo(px, py);
      ctx.closePath();
      ctx.fill();
    };
    return {
      resize(rebuild) {
        if (items.length && !rebuild) return;
        items = Array.from({ length: countFor(s, 26000, 18, 60) }, () => make(true));
      },
      frame(dt) {
        const { ctx } = s;
        const { size, strength } = s.tune;
        items.forEach((q, n) => {
          q.y += q.vy * dt;
          q.a += q.turn * dt;
          q.near = eased(s, q.near, nearness(s, q.x, q.y, 180));
          q.x += shove(s, q.x, q.near, 180, 1.2);
          const k = q.near * strength;
          const r = q.r * size * (1 + 0.3 * k);
          if (q.y < -r * 2) items[n] = make(false);
          // The six corners of the cube's outline, the first one on top.
          const v = Array.from({ length: 6 }, (_, i) => {
            const ang = q.a - Math.PI / 2 + (i * Math.PI) / 3;
            return [q.x + Math.cos(ang) * r, q.y + Math.sin(ang) * r];
          });
          const c = s.colors[q.c];
          ctx.fillStyle = paint(s, c, 0.13 + 0.5 * k);
          face(ctx, q.x, q.y, [v[5], v[0], v[1]]);
          ctx.fillStyle = paint(s, c, 0.08 + 0.35 * k);
          face(ctx, q.x, q.y, [v[1], v[2], v[3]]);
          ctx.fillStyle = paint(s, c, 0.04 + 0.22 * k);
          face(ctx, q.x, q.y, [v[3], v[4], v[5]]);
        });
      },
    };
  },

  // The Minecraft to Roblox app's own backdrop (sirbepy-project-init, widget/background.js): four
  // angular arrows tiled at 120 px in the brand colour at 8% opacity, panning up and to the right
  // once per 30 s and fading out toward the corners. The pointer lights the pattern near it.
  pattern(s) {
    const TILE = 120;
    const PAN = [120, -240]; // px moved per lap
    const LAP = 30; // seconds
    const GLOW_REACH = 230;
    let tile = null;
    let pat = null;
    let scale = 1; // tile pixels per CSS pixel
    let glow = 0;
    let at = { x: 0, y: 0 };
    // The arrows are drawn straight in the brand colour, so the tile needs no tinting pass.
    const build = () => {
      scale = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.round(TILE * scale);
      const canvas = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(size, size) : Object.assign(document.createElement("canvas"), { width: size, height: size });
      const c = canvas.getContext("2d");
      // The source drawing is 500 x 501 units; the app stretches it to a square 120 px mask.
      c.scale(size / 500, size / 501);
      c.fillStyle = c.strokeStyle = rgba(s.colors[1], 1);
      c.lineWidth = 16;
      c.lineJoin = "round";
      for (const d of PATTERN_ARROWS) {
        const p = new Path2D(d);
        c.fill(p);
        c.stroke(p);
      }
      tile = canvas;
      pat = null;
    };
    return {
      resize() {
        if (!tile) build();
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const lap = (t / 1000 / LAP) % 1;
        pat ??= ctx.createPattern(tile, "repeat");
        const layer = (alpha) => {
          ctx.save();
          ctx.globalAlpha = clamp(alpha * s.tune.bright, 0, 1);
          ctx.translate(((lap * PAN[0]) % TILE) - TILE, ((lap * PAN[1]) % TILE) - TILE);
          ctx.scale(1 / scale, 1 / scale);
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, (w + TILE * 2) * scale, (h + TILE * 2) * scale);
          ctx.restore();
        };
        layer(0.08);
        // The app masks the pattern with an ellipse at 50% 60%: solid to 40% of the way out, gone at 80%.
        const cx = w / 2;
        const cy = h * 0.6;
        ctx.save();
        ctx.globalCompositeOperation = "destination-in";
        ctx.translate(cx, cy);
        ctx.scale(Math.max(cx, w - cx) * Math.SQRT2, Math.max(cy, h - cy) * Math.SQRT2);
        const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        fade.addColorStop(0.4, "rgba(0,0,0,1)");
        fade.addColorStop(0.8, "rgba(0,0,0,0)");
        ctx.fillStyle = fade;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
        // Near the pointer the same pattern comes back stronger, inside a circle that ignores the fade.
        glow = eased(s, glow, s.mouse.x > -9000 ? 1 : 0);
        if (s.mouse.x > -9000) at = { x: s.mouse.x, y: s.mouse.y };
        if (glow > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(at.x, at.y, GLOW_REACH * s.tune.reach, 0, Math.PI * 2);
          ctx.clip();
          layer(0.06 + 0.3 * glow * s.tune.strength);
          ctx.restore();
        }
      },
    };
  },

  // Columns of rounded thumbnail tiles scrolling up, each at its own pace, like a library being
  // browsed. Every tile carries a small mark for what it holds (a picture, a sound, a model). The
  // pointer lights the tiles near it.
  tiles(s) {
    const lit = new Map(); // "column:row" -> eased pointer reaction, only while it is above zero
    const mark = (ctx, kind, x, y, w, h) => {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const u = Math.min(w, h) * 0.16;
      ctx.beginPath();
      if (kind === 0) {
        // A picture: a hill and a sun.
        ctx.moveTo(cx - u * 2, cy + u);
        ctx.lineTo(cx - u * 0.4, cy - u * 0.6);
        ctx.lineTo(cx + u * 0.6, cy + u * 0.3);
        ctx.lineTo(cx + u * 1.2, cy - u * 0.2);
        ctx.lineTo(cx + u * 2, cy + u);
        ctx.moveTo(cx + u * 1.3 + u * 0.45, cy - u * 1.2);
        ctx.arc(cx + u * 1.3, cy - u * 1.2, u * 0.45, 0, Math.PI * 2);
      } else if (kind === 1) {
        // A sound: a few bars of a waveform.
        for (let b = -3; b <= 3; b++) {
          const len = u * (0.5 + 1.3 * Math.abs(Math.sin(b * 1.9 + 0.7)));
          ctx.moveTo(cx + b * u * 0.55, cy - len);
          ctx.lineTo(cx + b * u * 0.55, cy + len);
        }
      } else {
        // A model: a wire cube.
        const d = u * 0.7;
        ctx.rect(cx - u - d / 2, cy - u + d / 2, u * 2, u * 2);
        ctx.moveTo(cx - u + d / 2, cy - u - d / 2);
        ctx.lineTo(cx + u + d / 2, cy - u - d / 2);
        ctx.lineTo(cx + u + d / 2, cy + u - d / 2);
        ctx.moveTo(cx - u - d / 2, cy - u + d / 2);
        ctx.lineTo(cx - u + d / 2, cy - u - d / 2);
        ctx.moveTo(cx + u - d / 2, cy - u + d / 2);
        ctx.lineTo(cx + u + d / 2, cy - u - d / 2);
        ctx.moveTo(cx + u - d / 2, cy + u + d / 2);
        ctx.lineTo(cx + u + d / 2, cy + u - d / 2);
      }
      ctx.stroke();
    };
    return {
      resize(rebuild) {
        if (rebuild) lit.clear();
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const tileW = 70 * size;
        const gapX = 26 / Math.sqrt(amount);
        const cols = Math.ceil(w / (tileW + gapX)) + 1;
        const x0 = (w - cols * (tileW + gapX) + gapX) / 2;
        const firstOf = [];
        ctx.lineCap = "round";
        for (let c = 0; c < cols; c++) {
          const tileH = tileW * (0.75 + hash(c, 1) * 0.55);
          const pitch = tileH + gapX * 0.8;
          const drift = t * 0.001 * (7 + hash(c, 2) * 9); // px this column has scrolled
          const first = Math.floor(drift / pitch) - 1;
          firstOf[c] = first;
          const x = x0 + c * (tileW + gapX);
          for (let row = first; row * pitch - drift < h + pitch; row++) {
            const y = row * pitch - drift;
            const key = `${c}:${row}`;
            const near = eased(s, lit.get(key), nearness(s, x + tileW / 2, y + tileH / 2, 150));
            if (near > 0.002) lit.set(key, near);
            else lit.delete(key);
            const k = near * strength;
            const col = s.colors[(c + row + 8) % 2];
            ctx.beginPath();
            ctx.roundRect(x, y, tileW, tileH, 10 * size);
            ctx.fillStyle = paint(s, col, 0.035 + 0.2 * k);
            ctx.fill();
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = paint(s, col, 0.1 + 0.45 * k);
            ctx.stroke();
            ctx.lineWidth = 1.5 * size;
            ctx.strokeStyle = paint(s, col, 0.12 + 0.55 * k);
            mark(ctx, Math.floor(hash(c, row, 3) * 3), x, y, tileW, tileH);
          }
        }
        // A tile that scrolled off the top is never visited again, so its light would stay forever.
        for (const key of lit.keys()) {
          const [c, row] = key.split(":").map(Number);
          if (!(row >= firstOf[c])) lit.delete(key);
        }
      },
    };
  },

  // Tracks of clips sliding left as a timeline does in playback: picture tracks cut into frames,
  // sound tracks with a waveform. The pointer is the playhead: a line follows it and the clips it
  // crosses light up. Without a pointer the playhead rests, unlit, a third of the way in.
  timeline(s) {
    const lit = new Map(); // "track:clip" -> eased reaction, only while it is above zero
    return {
      resize(rebuild) {
        if (rebuild) lit.clear();
      },
      frame(dt, t) {
        const { ctx, w, h } = s;
        const { size, strength, amount } = s.tune;
        const trackH = 30 * size;
        const pitch = (trackH + 18) / Math.sqrt(amount);
        const drift = t * 0.022; // px the timeline has moved, at 22 px a second of tuned time
        const pointed = s.mouse.x > -9000;
        const head = pointed ? s.mouse.x : w * 0.34;
        const firstOf = [];
        for (let k = 0; k * pitch < h + pitch; k++) {
          const y = k * pitch + 8;
          const slot = 170 + hash(k, 5) * 170; // px between the starts of two clips on this track
          const shift = hash(k, 6) * slot;
          const audio = k % 3 === 2;
          const first = Math.floor((drift - shift) / slot) - 1;
          firstOf[k] = first;
          for (let i = first; (i * slot + shift) - drift < w + slot; i++) {
            const x = i * slot + shift - drift;
            const len = slot * (0.45 + 0.5 * hash(k, i, 7));
            const key = `${k}:${i}`;
            const on = pointed && head >= x && head <= x + len ? 1 : 0;
            const near = eased(s, lit.get(key), on);
            if (near > 0.002) lit.set(key, near);
            else lit.delete(key);
            const q = near * strength;
            const col = s.colors[audio ? 1 : 0];
            ctx.beginPath();
            ctx.roundRect(x, y, len, trackH, 6 * size);
            ctx.fillStyle = paint(s, col, 0.04 + 0.2 * q);
            ctx.fill();
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = paint(s, col, 0.11 + 0.45 * q);
            ctx.stroke();
            ctx.beginPath();
            if (audio) {
              for (let px = x + 6; px < x + len - 6; px += 5) {
                const amp = trackH * 0.34 * Math.abs(Math.sin(px * 0.09 + i * 3.1) * Math.sin(px * 0.023 + k));
                ctx.moveTo(px, y + trackH / 2 - amp);
                ctx.lineTo(px, y + trackH / 2 + amp);
              }
            } else {
              for (let px = x + 30 * size; px < x + len - 4; px += 30 * size) {
                ctx.moveTo(px, y + 4);
                ctx.lineTo(px, y + trackH - 4);
              }
            }
            ctx.lineWidth = 1;
            ctx.strokeStyle = paint(s, col, 0.08 + 0.4 * q);
            ctx.stroke();
          }
        }
        for (const key of lit.keys()) {
          const [k, i] = key.split(":").map(Number);
          if (!(i >= firstOf[k])) lit.delete(key);
        }
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = paint(s, s.colors[0], pointed ? 0.4 : 0.14);
        ctx.beginPath();
        ctx.moveTo(head, 0);
        ctx.lineTo(head, h);
        ctx.stroke();
      },
    };
  },

  // Falling snow: bigger flakes fall faster and sit nearer, and the pointer blows them aside.
  snow(s) {
    let flakes = [];
    const make = (anywhere) => {
      const r = rand(0.9, 3.4);
      return { x: Math.random() * s.w, y: anywhere ? Math.random() * s.h : -10, r, vy: 14 + r * 11, phase: Math.random() * 6.28, sway: rand(8, 26), a: 0.35 + (r / 3.4) * 0.5 };
    };
    return {
      resize(rebuild) {
        if (flakes.length && !rebuild) return;
        flakes = Array.from({ length: countFor(s, 9000, 60, 190) }, () => make(true));
      },
      frame(dt, t) {
        const { ctx, h } = s;
        flakes.forEach((f, i) => {
          f.y += f.vy * dt;
          f.x += Math.sin(t * 0.0007 + f.phase) * f.sway * dt;
          f.near = eased(s, f.near, nearness(s, f.x, f.y, 150));
          f.x += shove(s, f.x, f.near, 150, 2);
          if (f.y > h + 10) flakes[i] = make(false);
          ctx.fillStyle = paint(s, [240, 246, 255], f.a);
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * s.tune.size, 0, Math.PI * 2);
          ctx.fill();
        });
      },
    };
  },
};

// The same lattice as `grid`, tuned into few, big, faint dots whose swell runs the other way.
painters.orbs = painters.grid;

// `tune` overrides the kind's own values. The returned handle lets a tuning page change them live:
// edit `handle.tune`, and call `rebuild()` after changing `amount`.
export function startBackground(canvas, theme, kind, tune = {}) {
  if (!canvas || !painters[kind]) return null;
  const ctx = canvas.getContext("2d");
  const s = { ctx, colors: [hexToRgb(theme.accent), hexToRgb(theme.accent2)], mouse: { x: -9999, y: -9999 }, w: 0, h: 0, dt: 0, scroll: 0, tune: { ...tuneFor(kind), ...tune } };
  const painter = painters[kind](s);
  const listeners = new AbortController();
  const { signal } = listeners;
  let lastW = 0;
  let raf = 0;
  let last = 0;
  let clock = 0; // runs at the tuned speed, so changing the speed never makes a painter jump

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    s.w = window.innerWidth;
    s.h = window.innerHeight;
    s.navH = document.querySelector(".lp-nav")?.offsetHeight || 64;
    canvas.width = Math.round(s.w * dpr);
    canvas.height = Math.round(s.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // A phone's URL bar changes only the height while scrolling, which must not reshuffle the scene.
    painter.resize(s.w !== lastW);
    lastW = s.w;
  };

  const frame = (t) => {
    s.dt = clamp((t - last) / 1000 || 0.016, 0, 0.05);
    last = t;
    const dt = s.dt * s.tune.speed;
    clock += dt * 1000;
    ctx.clearRect(0, 0, s.w, s.h);
    readScroll();
    painter.frame(dt, clock);
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  resize();
  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    },
    { signal }
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      s.mouse.x = e.clientX;
      s.mouse.y = e.clientY;
    },
    { passive: true, signal }
  );
  const readScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    s.scroll = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
  };
  window.addEventListener("scroll", readScroll, { passive: true, signal });
  window.addEventListener("resize", readScroll, { passive: true, signal });
  readScroll();
  window.addEventListener("pointerdown", (e) => painter.press?.(e.clientX, e.clientY), { passive: true, signal });
  window.addEventListener("pointerup", () => painter.release?.(), { passive: true, signal });
  window.addEventListener("pointercancel", () => painter.release?.(), { passive: true, signal });
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      s.mouse.x = s.mouse.y = -9999;
    },
    { signal }
  );
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()), { signal });
  start();

  return {
    tune: s.tune,
    rebuild: () => painter.resize(true),
    destroy() {
      stop();
      clearTimeout(resizeTimer);
      listeners.abort();
      ctx.clearRect(0, 0, s.w, s.h);
    },
  };
}
