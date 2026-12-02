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

// Zigzag grid: columns sit side by side, every other column is half a step lower, and the whole grid
// slides along one lattice vector (a column right, one and a half steps down), so the pattern after
// one loop is identical to the start and the loop has no seam.
// Rows also lean (skew px per half step) and every card sits a little off its slot, so it reads as hand-placed.
const GRID = { px: 380, py: 190, skew: 28 };
const jitter = (i) => [Math.round(Math.sin(i * 12.9898 + 1) * 38), Math.round(Math.sin(i * 78.233 + 2) * 26)];

export function initBgCards(root, data, mode) {
  root.__bgcardsOff?.();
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
    const { px, py, skew } = GRID;
    const slots = Math.ceil(innerHeight / (py / 2)) + 8;
    const cMin = -Math.ceil((skew * slots) / px) - 1;
    const cMax = Math.ceil((innerWidth + px + 3 * skew) / px) + 2;
    let cells = "";
    for (let c = cMin; c < cMax; c++)
      for (let q = ((c % 2) + 2) % 2; q < slots; q += 2) {
        // Each card keeps its own small offset, a function of the item alone, so the pattern still repeats exactly.
        const i = (((3 * c - q) % n) + n) % n;
        const [jx, jy] = jitter(i);
        cells += card(i, false, `left:${c * px + q * skew + jx}px;top:${(q * py) / 2 + jy}px`);
      }
    // The drift vector (a column right, three half-steps down) includes the skew, so it is still a lattice vector.
    return `<ul class="lp-bggrid" style="--px:${px + 3 * skew}px;--py:${1.5 * py}px;--dur:70s">${cells}</ul>`;
  };

  let inner = "";
  if (mode === "h") for (let r = 0; r < 4; r++) inner += lane(r, 420 + (r % 3) * 60);
  if (mode === "d") for (let r = 0; r < 7; r++) inner += lane(r, 420 + (r % 3) * 60);
  if (mode === "g") inner = grid();

  const layer = document.createElement("div");
  layer.className = `lp-bgcards lp-bgcards--${mode}`;
  layer.style.setProperty("--dead-x", `${DEAD.rx * 100}vw`);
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
