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

export const BACKGROUNDS = ["constellation", "embers", "waves", "grid", "bubbles", "snow"];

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
const countFor = (s, per, lo, hi) => clamp(Math.round((s.w * s.h) / per), lo, hi);
const nearness = (s, x, y, reach) => clamp(1 - Math.hypot(x - s.mouse.x, y - s.mouse.y) / reach, 0, 1);

const painters = {
  // Drifting dots joined by hairlines that light up near the pointer.
  constellation(s) {
    const REACH = 230;
    const LINK = 135;
    let dots = [];
    return {
      resize(widthChanged) {
        if (dots.length && !widthChanged) return;
        dots = Array.from({ length: countFor(s, 17000, 34, 90) }, (_, i) => {
          const a = Math.random() * Math.PI * 2;
          const v = rand(9, 25);
          return { x: Math.random() * s.w, y: Math.random() * s.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(1.1, 2.4), c: s.colors[i % 2] };
        });
      },
      frame(dt) {
        const { ctx, w, h } = s;
        for (const p of dots) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < -20) p.x = w + 20;
          else if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          else if (p.y > h + 20) p.y = -20;
          p.near = nearness(s, p.x, p.y, REACH);
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < dots.length; i++) {
          const p = dots[i];
          for (let j = i + 1; j < dots.length; j++) {
            const q = dots[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d > LINK) continue;
            ctx.strokeStyle = rgba(p.c, (1 - d / LINK) * (0.11 + 0.55 * Math.max(p.near, q.near)));
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        for (const p of dots) {
          ctx.fillStyle = rgba(p.c, 0.3 + 0.65 * p.near);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1 + 0.9 * p.near), 0, Math.PI * 2);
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
      resize(widthChanged) {
        if (sparks.length && !widthChanged) return;
        sparks = Array.from({ length: countFor(s, 24000, 26, 64) }, () => spawn(true));
      },
      frame(dt, t) {
        const { ctx } = s;
        sparks.forEach((p, i) => {
          p.y += p.vy * dt;
          p.x += Math.sin(t * 0.0006 + p.phase) * p.sway * dt;
          const near = nearness(s, p.x, p.y, 160);
          if (near > 0) p.x += (p.x - s.mouse.x) * near * dt * 1.4;
          if (p.y < -20) sparks[i] = spawn(false);
          const glow = 0.45 + 0.35 * Math.sin(t * 0.001 * p.flicker + p.phase) + near * 0.4;
          ctx.fillStyle = rgba(p.c, 0.08 * glow);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rgba(p.c, clamp(glow, 0.1, 1));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
      },
    };
  },

  // Slow layered ribbons that swell where the pointer passes.
  waves(s) {
    const lines = Array.from({ length: 6 }, (_, i) => ({
      base: 0.2 + i * 0.13,
      amp: rand(16, 34),
      k: rand(0.004, 0.009),
      speed: rand(0.00018, 0.0004) * (i % 2 ? -1 : 1),
      phase: Math.random() * 6.28,
      c: s.colors[i % 2],
      alpha: 0.1 + (i % 3) * 0.05,
    }));
    return {
      resize() {},
      frame(dt, t) {
        const { ctx, w, h } = s;
        ctx.lineWidth = 1.4;
        for (const l of lines) {
          ctx.strokeStyle = rgba(l.c, l.alpha);
          ctx.beginPath();
          for (let x = -10; x <= w + 10; x += 10) {
            const y0 = h * l.base + Math.sin(x * l.k + t * l.speed * 6 + l.phase) * l.amp;
            const near = nearness(s, x, y0, 200);
            const y = y0 + Math.sin(x * 0.02 + t * 0.002) * 14 * near;
            if (x === -10) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      },
    };
  },

  // A calm lattice of dots; a travelling swell passes through it and the pointer lifts the dots.
  grid(s) {
    const GAP = 38;
    return {
      resize() {},
      frame(dt, t) {
        const { ctx, w, h } = s;
        for (let y = GAP / 2; y < h; y += GAP) {
          for (let x = GAP / 2; x < w; x += GAP) {
            const swell = Math.sin(x * 0.011 + y * 0.009 - t * 0.0007) * 0.5 + 0.5;
            const near = nearness(s, x, y, 190);
            ctx.fillStyle = rgba(s.colors[(x / GAP + y / GAP) % 2 < 1 ? 0 : 1], 0.07 + 0.28 * swell * swell + 0.6 * near);
            ctx.beginPath();
            ctx.arc(x, y, 0.8 + 1.3 * swell + 1.9 * near, 0, Math.PI * 2);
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
      y: anywhere ? Math.random() * s.h : s.h + 60,
      r: rand(8, 48),
      vy: -rand(8, 26),
      phase: Math.random() * 6.28,
      drift: rand(4, 14),
      ring: Math.random() < 0.65,
      c: Math.random() < 0.5 ? s.colors[0] : s.colors[1],
    });
    return {
      resize(widthChanged) {
        if (items.length && !widthChanged) return;
        items = Array.from({ length: countFor(s, 30000, 14, 40) }, () => make(true));
      },
      frame(dt, t) {
        const { ctx } = s;
        items.forEach((b, i) => {
          b.y += b.vy * dt;
          b.x += Math.sin(t * 0.0005 + b.phase) * b.drift * dt;
          if (b.y < -b.r * 2) items[i] = make(false);
          const near = nearness(s, b.x, b.y, 220);
          const r = b.r * (1 + near * 0.45);
          if (b.ring) {
            ctx.strokeStyle = rgba(b.c, 0.16 + near * 0.4);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.fillStyle = rgba(b.c, 0.05 + near * 0.18);
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        });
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
      resize(widthChanged) {
        if (flakes.length && !widthChanged) return;
        flakes = Array.from({ length: countFor(s, 9000, 60, 190) }, () => make(true));
      },
      frame(dt, t) {
        const { ctx, h } = s;
        flakes.forEach((f, i) => {
          f.y += f.vy * dt;
          f.x += Math.sin(t * 0.0007 + f.phase) * f.sway * dt;
          const near = nearness(s, f.x, f.y, 150);
          if (near > 0) f.x += (f.x - s.mouse.x) * near * dt * 2;
          if (f.y > h + 10) flakes[i] = make(false);
          ctx.fillStyle = `rgba(240,246,255,${f.a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        });
      },
    };
  },
};

export function startBackground(canvas, theme, kind) {
  if (!canvas || !painters[kind]) return;
  const ctx = canvas.getContext("2d");
  const s = { ctx, colors: [hexToRgb(theme.accent), hexToRgb(theme.accent2)], mouse: { x: -9999, y: -9999 }, w: 0, h: 0 };
  const painter = painters[kind](s);
  let lastW = 0;
  let raf = 0;
  let last = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    s.w = window.innerWidth;
    s.h = window.innerHeight;
    canvas.width = Math.round(s.w * dpr);
    canvas.height = Math.round(s.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // A phone's URL bar changes only the height while scrolling, which must not reshuffle the scene.
    painter.resize(s.w !== lastW);
    lastW = s.w;
  };

  const frame = (t) => {
    const dt = Math.min((t - last) / 1000 || 0.016, 0.05);
    last = t;
    ctx.clearRect(0, 0, s.w, s.h);
    painter.frame(dt, t);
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
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      s.mouse.x = e.clientX;
      s.mouse.y = e.clientY;
    },
    { passive: true }
  );
  document.documentElement.addEventListener("pointerleave", () => {
    s.mouse.x = s.mouse.y = -9999;
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}
