import "./bgcards.css";

// PROTOTYPE (?cards=h|v|d|g|p): the feature cards drift behind the hero as a very faint, very slow
// background. The middle (where the headline sits) is dead: invisible and not hoverable. Hovering a
// card outside it lights it up, clicking opens a small floating card beside it. The layer fades out
// as the page scrolls past the hero. Not shipped until a layout is chosen.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ico = (name) => `<i class="ph ${name}" aria-hidden="true"></i>`;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// The dead zone is an ellipse around the headline; CSS draws the fade from the same numbers.
const DEAD = { cx: 0.5, cy: 0.51, rx: 0.36, ry: 0.3 };
const inDead = (x, y) => {
  const dx = (x - DEAD.cx * innerWidth) / (DEAD.rx * innerWidth);
  const dy = (y - DEAD.cy * innerHeight) / (DEAD.ry * innerHeight);
  return dx * dx + dy * dy < 1;
};

export const BGCARD_MODES = ["h", "v", "d", "g", "p"];

export function initBgCards(root, data, mode) {
  const items = data.marquee;
  if (!items?.length || !BGCARD_MODES.includes(mode)) return;
  root.classList.add("lp--bgcards");
  const n = items.length;

  const card = (idx, hidden = false) => {
    const it = items[idx];
    const body = mode === "p" ? "" : `<span><b>${esc(it.title)}</b><small>${esc(it.text)}</small></span>`;
    return `<li class="lp-bgcard" data-i="${idx}" aria-label="${esc(it.title)}"${hidden ? ' aria-hidden="true"' : ""}>${ico(it.icon)}${body}</li>`;
  };

  // Lanes (h, v, d): each lane is one long list, doubled, sliding by half its length.
  const lane = (r, cls, dur) => {
    const shift = (r * 5) % n;
    const order = [...items.keys()].map((k) => (k + shift) % n);
    const once = (hidden) => order.map((i) => card(i, hidden)).join("");
    return `<ul class="${cls}" style="--r:${r};--dur:${dur}s;--dir:${r % 2 ? "reverse" : "normal"}"><li class="lp-bgtrack-wrap"><ul class="lp-bgtrack">${once(false)}${once(true)}</ul></li></ul>`;
  };

  // Grids (g, p): rows and columns line up, and the whole grid slides diagonally. The card at
  // (column c, row r) is item (3c - r) mod n (g) or (c - r) mod n (p), so the grid looks identical after
  // moving by one pitch along the diagonal and the loop has no seam.
  const grid = () => {
    const tiles = mode === "p";
    const pitchX = tiles ? 84 : 274;
    const pitchY = tiles ? 84 : 92;
    const stepR = tiles ? 1 : 3; // rows moved per column pitch so the path is 45 degrees
    const cols = Math.ceil(innerWidth / pitchX) + 2;
    const rows = Math.ceil(innerHeight / pitchY) + stepR + 1;
    let cells = "";
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) cells += card((((tiles ? c - r : 3 * c - r) % n) + n) % n);
    const dur = tiles ? 22 : 60;
    return `<ul class="lp-bggrid" style="--cols:${cols};--px:${pitchX}px;--py:${stepR * pitchY}px;--dur:${dur}s">${cells}</ul>`;
  };

  let inner = "";
  if (mode === "h") for (let r = 0; r < 5; r++) inner += lane(r, "lp-bglane lp-bglane--h", 380 + (r % 3) * 50);
  if (mode === "d") for (let r = 0; r < 9; r++) inner += lane(r, "lp-bglane lp-bglane--h", 380 + (r % 3) * 50);
  if (mode === "v") for (let c = 0; c < Math.ceil(innerWidth / 290) + 1; c++) inner += lane(c, "lp-bglane lp-bglane--v", 150 + (c % 3) * 25);
  if (mode === "g" || mode === "p") inner = grid();

  const layer = document.createElement("div");
  layer.className = `lp-bgcards lp-bgcards--${mode}`;
  layer.style.setProperty("--dead-x", `${DEAD.rx * 100}vw`);
  layer.style.setProperty("--dead-y", `${DEAD.ry * 100}vh`);
  layer.style.setProperty("--dead-cy", `${DEAD.cy * 100}%`);
  layer.innerHTML = `<div class="lp-bgrot">${inner}</div>`;
  root.querySelector(".lp-bg").after(layer);

  // Fade out as the hero scrolls away, and stop moving once it is gone.
  const fade = () => {
    const p = clamp(1 - scrollY / (innerHeight * 0.55), 0, 1);
    layer.style.opacity = p.toFixed(3);
    layer.classList.toggle("is-off", p < 0.02);
  };
  fade();
  addEventListener("scroll", fade, { passive: true });
  // Over the dead zone the cards ignore the pointer, so the headline area is never hover-lit.
  addEventListener("pointermove", (e) => layer.classList.toggle("is-dead", inDead(e.clientX, e.clientY)), { passive: true });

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
  addEventListener("click", (e) => {
    const el = e.target.closest?.(".lp-bgcard");
    if (el && !inDead(e.clientX, e.clientY) && !layer.classList.contains("is-off")) {
      if (anchor === el) close();
      else show(el);
    } else if (anchor && !open.contains(e.target)) close();
  });
  addEventListener("keydown", (e) => e.key === "Escape" && close());
}
