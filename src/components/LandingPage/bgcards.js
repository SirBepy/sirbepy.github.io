import "./bgcards.css";
import { glideTo } from "./glide.js";

// The feature cards (data.marquee) drift behind the hero as a faint, slow background. It is part of the
// hero: it scrolls away with the page and fades as it goes. The middle, where the headline sits, is dead
// (invisible and not hoverable), so the words stay clean. Hovering a card elsewhere lights it up and a
// click opens a small floating card beside it. Decorative: the same features are written out below, so
// the layer is hidden from assistive tech and takes no keyboard focus.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ico = (name) => `<i class="ph ${name}" aria-hidden="true"></i>`;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// Grid of cards 260 x 78. Card (c, r) sits at x = c*px + r*LEAN, y = r*py, so rows lean. The whole grid
// slides by one lattice vector (two columns, TILT rows), after which it is identical to the start: the
// loop has no seam. For that the item at (c, r) is (TILT*c - 2*r) mod n, which the same vector maps onto
// itself. Values were tuned by eye in the preview.
const COL_GAP = 65;
const ROW_GAP = 50;
const LEAN = -120;
const TILT = 3;
const SPEED = 7; // px per second
const OPACITY = 0.14;
const CARD_W = 260;
const CARD_H = 78;
const MIN_WIDTH = 900; // a phone is too narrow to leave the words clear, so it keeps the plain hero

// The dead zone is an ellipse around the headline; CSS draws the fade from the same numbers.
// Its centre is measured from the top of the page, so scrolling carries it away with the layer.
const DEAD = { cx: 0.5, cy: 0.51, rx: 0.32 * 0.7, ry: 0.27 * 0.7 };
const inDead = (x, y) => {
  const dx = (x - DEAD.cx * innerWidth) / (DEAD.rx * innerWidth);
  const dy = (y + scrollY - DEAD.cy * innerHeight) / (DEAD.ry * innerHeight);
  return dx * dx + dy * dy < 1;
};

export function initFeatureBackdrop(root, data) {
  root.__backdropOff?.();
  const items = data.marquee;
  const bg = root.querySelector(".lp-bg");
  const builtW = innerWidth;
  const builtH = innerHeight;

  // The grid is built for the window it was mounted in, so a resize builds it again. That also
  // brings it back when a narrow window widens past MIN_WIDTH, so the listener outlives the early
  // return below. A phone's address bar changes the height by a little: only a new width, or a
  // taller window than the grid was built for, counts.
  let timer = 0;
  const resize = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (innerWidth !== builtW || innerHeight > builtH + 120) initFeatureBackdrop(root, data);
    }, 250);
  };
  addEventListener("resize", resize);

  // Only a page with a hero has the empty middle this is tuned for.
  if (!items?.length || !bg || !root.querySelector(".lp-hero") || innerWidth < MIN_WIDTH) {
    root.__backdropOff = () => {
      clearTimeout(timer);
      removeEventListener("resize", resize);
      root.__backdropOff = null;
    };
    return;
  }
  root.classList.add("lp--bgcards");
  const n = items.length;

  const card = (i, x, y) => {
    const it = items[i];
    return `<li class="lp-bgcard" data-i="${i}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px">${ico(it.icon)}<span><b>${esc(it.title)}</b><small>${esc(it.text)}</small></span></li>`;
  };

  const px = CARD_W + COL_GAP;
  const py = CARD_H + ROW_GAP;
  const vx = 2 * px + TILT * LEAN;
  const vy = TILT * py;
  // The grid-space window the viewport sweeps during one loop.
  const x0 = Math.min(0, vx) - 300;
  const x1 = innerWidth + Math.max(0, vx) + 60;
  const y0 = Math.min(0, vy) - 120;
  const y1 = innerHeight + Math.max(0, vy) + 60;
  let cells = "";
  for (let r = Math.floor(y0 / py) - 1; r <= Math.ceil(y1 / py); r++) {
    const cLo = Math.floor((x0 - r * LEAN) / px) - 1;
    const cHi = Math.ceil((x1 - r * LEAN) / px);
    for (let c = cLo; c <= cHi; c++) {
      const x = c * px + r * LEAN;
      const y = r * py;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      cells += card((((TILT * c - 2 * r) % n) + n) % n, x, y);
    }
  }

  const layer = document.createElement("div");
  layer.className = "lp-bgcards";
  layer.setAttribute("aria-hidden", "true");
  layer.style.setProperty("--card-o", String(OPACITY));
  layer.style.setProperty("--dead-x", `${DEAD.rx * 100}vw`);
  layer.style.setProperty("--dead-y", `${DEAD.ry * 100}vh`);
  layer.style.setProperty("--dead-cy", `${DEAD.cy * 100}%`);
  layer.innerHTML = `<ul class="lp-bggrid" style="--px:${vx}px;--py:${vy}px;--dur:${(Math.hypot(vx, vy) / SPEED).toFixed(1)}s">${cells}</ul>`;
  bg.after(layer);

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
    const html = `<p class="lp-cardopen-head">${ico(it.icon)}<b>${esc(it.title)}</b></p>
      <p class="lp-cardopen-text">${esc(it.more ?? it.text)}</p>
      ${it.shot ? `<img src="${esc(it.shot.src)}" width="${it.shot.w}" height="${it.shot.h}" alt="" decoding="async" />` : ""}`;
    layer.classList.add("is-held");
    open.setAttribute("aria-hidden", "false");
    // Below the clicked card, or above it when short of room. Already open, it glides over.
    const spot = (w, h) => {
      const a = el.getBoundingClientRect();
      const left = clamp(a.left + a.width / 2 - w / 2, 12, innerWidth - w - 12);
      const below = a.bottom + 10 + h <= innerHeight - 12;
      open.style.transformOrigin = `${(a.left + a.width / 2 - left).toFixed(0)}px ${below ? "0" : "100%"}`;
      return { x: left, y: below ? a.bottom + 10 : Math.max(12, a.top - 10 - h) };
    };
    glideTo(open, html, spot, open.classList.contains("is-open"));
    open.classList.add("is-open");
  };

  // Over the dead zone the cards ignore the pointer, so the headline area is never hover-lit.
  let pointer = null;
  const syncDead = () => pointer && layer.classList.toggle("is-dead", inDead(pointer.x, pointer.y));
  const move = (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    syncDead();
  };
  // The layer scrolls away with the hero it belongs to, fading as it goes, and stops moving once it is gone.
  // The opened card is fixed to the window, so it closes rather than hang there while its card moves off.
  const fade = () => {
    const p = clamp(1 - scrollY / (innerHeight * 0.75), 0, 1);
    layer.style.opacity = p.toFixed(3);
    layer.classList.toggle("is-off", p < 0.02);
    if (anchor) close();
    syncDead();
  };
  fade();
  const click = (e) => {
    const el = e.target.closest?.(".lp-bgcard");
    if (el && !inDead(e.clientX, e.clientY) && !layer.classList.contains("is-off")) {
      if (anchor === el) close();
      else show(el);
    } else if (anchor && !open.contains(e.target)) close();
  };
  const key = (e) => e.key === "Escape" && close();
  addEventListener("scroll", fade, { passive: true });
  // A resize too small to rebuild still moves the fade point, and can strand an opened card.
  addEventListener("resize", fade);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("click", click);
  addEventListener("keydown", key);

  root.__backdropOff = () => {
    clearTimeout(timer);
    removeEventListener("scroll", fade);
    removeEventListener("resize", fade);
    removeEventListener("pointermove", move);
    removeEventListener("click", click);
    removeEventListener("keydown", key);
    removeEventListener("resize", resize);
    layer.remove();
    open.remove();
    root.classList.remove("lp--bgcards");
    root.__backdropOff = null;
  };
}
