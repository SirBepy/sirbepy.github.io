import "./bgcards.css";

// PROTOTYPE (?cards=h|d|g): the feature cards drift behind the hero as a very faint, very slow
// background that is part of the hero: it scrolls away with the page and fades as it goes. The middle
// (where the headline sits) is dead: invisible and not hoverable. Hovering a card outside it lights it
// up, clicking opens a small floating card beside it. Not shipped until a layout is chosen.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ico = (name) => `<i class="ph ${name}" aria-hidden="true"></i>`;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// The dead zone is an ellipse around the headline; CSS draws the fade from the same numbers.
// Its centre is measured from the top of the page, so scrolling carries it away with the layer.
const DEAD = { cx: 0.5, cy: 0.51, rx: 0.32, ry: 0.27 };
const inDead = (x, y) => {
  const dx = (x - DEAD.cx * innerWidth) / (DEAD.rx * innerWidth);
  const dy = (y + scrollY - DEAD.cy * innerHeight) / (DEAD.ry * innerHeight);
  return dx * dx + dy * dy < 1;
};

export const BGCARD_MODES = ["h", "d", "g"];

// Zigzag grid. Column c, row r sits at x = c*px + r*lean, y = r*py + (c odd ? zig*py : 0), nudged by a
// per-item offset so it reads as hand-placed. The whole grid slides by one lattice vector
// (two columns and `tilt` rows), so after one loop it is identical to the start and has no seam.
// Item at (c, r) is (tilt*c - 2*r) mod n, which that same vector maps onto itself.
export const GRID_DEFAULTS = {
  colGap: 120, // px between a card and the next column (card is 260 wide)
  rowGap: 112, // px between a card and the next row (card is 78 tall)
  zig: 50, // % of the row pitch that odd columns sit lower
  lean: 56, // px each row is pushed right
  jitter: 38, // px of random-looking offset per card
  speed: 8, // px per second
  tilt: 3, // rows of drift per two columns: sets the drift angle
  opacity: 20, // % idle card opacity
  calm: 100, // % size of the empty zone around the headline
};
const jitter = (i, amp) => [Math.sin(i * 12.9898 + 1) * amp, Math.sin(i * 78.233 + 2) * amp * 0.7];

export function initBgCards(root, data, mode, opts = {}) {
  root.__bgcardsOff?.();
  const o = { ...GRID_DEFAULTS, ...opts };
  DEAD.rx = 0.32 * (o.calm / 100);
  DEAD.ry = 0.27 * (o.calm / 100);
  const items = data.marquee;
  if (!items?.length || !BGCARD_MODES.includes(mode)) return;
  root.classList.add("lp--bgcards");
  const n = items.length;

  const card = (idx, hidden = false, pos = "") => {
    const it = items[idx];
    const body = `<span><b>${esc(it.title)}</b><small>${esc(it.text)}</small></span>`;
    return `<li class="lp-bgcard" data-i="${idx}" aria-label="${esc(it.title)}"${hidden ? ' aria-hidden="true"' : ""}${pos ? ` style="${pos}"` : ""}>${ico(it.icon)}${body}</li>`;
  };

  // Lanes (h, d): each lane is one long list, doubled, sliding by half its length.
  const lane = (r, dur) => {
    const shift = (r * 5) % n;
    const order = [...items.keys()].map((k) => (k + shift) % n);
    const once = (hidden) => order.map((i) => card(i, hidden)).join("");
    return `<ul class="lp-bglane" style="--r:${r};--dur:${dur}s;--dir:${r % 2 ? "reverse" : "normal"}"><li class="lp-bgtrack-wrap"><ul class="lp-bgtrack">${once(false)}${once(true)}</ul></li></ul>`;
  };

  const grid = () => {
    const px = 260 + o.colGap;
    const py = 78 + o.rowGap;
    const k = Math.round(o.tilt);
    const vx = 2 * px + k * o.lean;
    const vy = k * py;
    const W = innerWidth;
    const H = innerHeight;
    // The grid-space window the viewport sweeps during one loop.
    const x0 = Math.min(0, vx) - 300;
    const x1 = W + Math.max(0, vx) + 60;
    const y0 = Math.min(0, vy) - 120;
    const y1 = H + Math.max(0, vy) + 60;
    const half = o.jitter + 4;
    let cells = "";
    for (let r = Math.floor((y0 - half) / py) - 1; r <= Math.ceil((y1 + half) / py); r++) {
      const cLo = Math.floor((x0 - r * o.lean - half) / px) - 1;
      const cHi = Math.ceil((x1 - r * o.lean + half) / px);
      for (let c = cLo; c <= cHi; c++) {
        const y = r * py + (((c % 2) + 2) % 2) * (o.zig / 100) * py;
        const i = (((k * c - 2 * r) % n) + n) % n;
        const [jx, jy] = jitter(i, o.jitter);
        const x = c * px + r * o.lean;
        if (x + jx < x0 || x + jx > x1 || y + jy < y0 || y + jy > y1) continue;
        cells += card(i, false, `left:${(x + jx).toFixed(1)}px;top:${(y + jy).toFixed(1)}px`);
      }
    }
    const dur = Math.max(10, Math.hypot(vx, vy) / Math.max(0.5, o.speed));
    return `<ul class="lp-bggrid" style="--px:${vx}px;--py:${vy}px;--dur:${dur.toFixed(1)}s">${cells}</ul>`;
  };

  let inner = "";
  if (mode === "h") for (let r = 0; r < 4; r++) inner += lane(r, 420 + (r % 3) * 60);
  if (mode === "d") for (let r = 0; r < 7; r++) inner += lane(r, 420 + (r % 3) * 60);
  if (mode === "g") inner = grid();

  const layer = document.createElement("div");
  layer.className = `lp-bgcards lp-bgcards--${mode}`;
  layer.style.setProperty("--card-o", String(o.opacity / 100));
  layer.style.setProperty("--dead-x",`${DEAD.rx * 100}vw`);
  layer.style.setProperty("--dead-y", `${DEAD.ry * 100}vh`);
  layer.style.setProperty("--dead-cy", `${DEAD.cy * 100}%`);
  layer.innerHTML = `<div class="lp-bgrot">${inner}</div>`;
  const bg = root.querySelector(".lp-bg");
  if (bg) bg.after(layer);
  else root.prepend(layer);

  // The layer scrolls away with the hero it belongs to, fading as it goes, and stops moving once it is gone.
  const fade = () => {
    const p = clamp(1 - scrollY / (innerHeight * 0.75), 0, 1);
    layer.style.opacity = p.toFixed(3);
    layer.classList.toggle("is-off", p < 0.02);
  };
  fade();
  // Over the dead zone the cards ignore the pointer, so the headline area is never hover-lit.
  const move = (e) => layer.classList.toggle("is-dead", inDead(e.clientX, e.clientY));

  // The opened card: small, floating beside the card that was clicked, no scrim.
  const open = document.createElement("div");
  open.className = "lp-cardopen";
  open.setAttribute("role", "dialog");
  open.setAttribute("aria-hidden", "true");
  root.append(open);
  let anchor = null;
  const close = () => {
    anchor = null;
    layer.classList.remove("is-held");
    open.classList.remove("is-open");
    open.setAttribute("aria-hidden", "true");
  };
  const show = (el) => {
    const it = items[Number(el.dataset.i)];
    anchor = el;
    open.innerHTML = `<p class="lp-cardopen-head">${ico(it.icon)}<b>${esc(it.title)}</b></p>
      <p class="lp-cardopen-text">${esc(it.more ?? it.text)}</p>
      ${it.shot ? `<img src="${esc(it.shot.src)}" width="${it.shot.w}" height="${it.shot.h}" alt="" decoding="async" />` : ""}`;
    layer.classList.add("is-held");
    open.setAttribute("aria-hidden", "false");
    // Placed before the class change so it opens at its spot, below the card or above when short of room.
    const a = el.getBoundingClientRect();
    const w = open.offsetWidth;
    const h = open.offsetHeight;
    const left = clamp(a.left + a.width / 2 - w / 2, 12, innerWidth - w - 12);
    const below = a.bottom + 10 + h <= innerHeight - 12;
    const top = below ? a.bottom + 10 : Math.max(12, a.top - 10 - h);
    open.style.translate = `${left.toFixed(1)}px ${top.toFixed(1)}px`;
    open.style.transformOrigin = `${(a.left + a.width / 2 - left).toFixed(0)}px ${below ? "0" : "100%"}`;
    open.classList.add("is-open");
  };
  const click = (e) => {
    const el = e.target.closest?.(".lp-bgcard");
    if (el && !inDead(e.clientX, e.clientY) && !layer.classList.contains("is-off")) {
      if (anchor === el) close();
      else show(el);
    } else if (anchor && !open.contains(e.target)) close();
  };
  const key = (e) => e.key === "Escape" && close();
  addEventListener("scroll", fade, { passive: true });
  addEventListener("pointermove", move, { passive: true });
  addEventListener("click", click);
  addEventListener("keydown", key);

  // Lets the preview page switch layouts without a reload.
  root.__bgcardsOff = () => {
    removeEventListener("scroll", fade);
    removeEventListener("pointermove", move);
    removeEventListener("click", click);
    removeEventListener("keydown", key);
    layer.remove();
    open.remove();
    root.classList.remove("lp--bgcards");
    root.__bgcardsOff = null;
  };
}
