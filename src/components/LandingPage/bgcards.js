import "./bgcards.css";

// PROTOTYPE (?cards=h|v|d): the feature cards drift across the whole page as a very faint background.
// Hovering one lights it up and pauses its lane; clicking it opens the full card. Not shipped until chosen.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ico = (name) => `<i class="ph ${name}" aria-hidden="true"></i>`;

export function initBgCards(root, data, mode) {
  const items = data.marquee;
  if (!items?.length || !["h", "v", "d"].includes(mode)) return;
  root.classList.add("lp--bgcards");

  const card = (it, idx, hidden) =>
    `<li class="lp-bgcard" data-i="${idx}"${hidden ? ' aria-hidden="true"' : ""}>${ico(it.icon)}<span><b>${esc(it.title)}</b><small>${esc(it.text)}</small></span></li>`;
  const lane = (r, cls) => {
    const shift = (r * 5) % items.length;
    const order = [...items.keys()].map((k) => (k + shift) % items.length);
    const once = (hidden) => order.map((i) => card(items[i], i, hidden)).join("");
    const dur = 70 + (r % 3) * 14;
    return `<ul class="${cls}" style="--r:${r};--dur:${dur}s;--dir:${r % 2 ? "reverse" : "normal"}"><li class="lp-bgtrack-wrap"><ul class="lp-bgtrack">${once(false)}${once(true)}</ul></li></ul>`;
  };

  let lanes = "";
  if (mode === "h") for (let r = 0; r < 5; r++) lanes += lane(r, "lp-bglane lp-bglane--h");
  if (mode === "d") for (let r = 0; r < 9; r++) lanes += lane(r, "lp-bglane lp-bglane--h");
  if (mode === "v") for (let c = 0; c < Math.ceil(window.innerWidth / 290) + 1; c++) lanes += lane(c, "lp-bglane lp-bglane--v");

  const layer = document.createElement("div");
  layer.className = `lp-bgcards lp-bgcards--${mode}`;
  layer.innerHTML = `<div class="lp-bgrot">${lanes}</div>`;
  root.querySelector(".lp-bg").after(layer);

  const open = document.createElement("div");
  open.className = "lp-cardopen";
  open.setAttribute("role", "dialog");
  open.setAttribute("aria-modal", "true");
  open.setAttribute("aria-hidden", "true");
  root.append(open);
  const close = () => {
    open.classList.remove("is-open");
    open.setAttribute("aria-hidden", "true");
  };
  layer.addEventListener("click", (e) => {
    const el = e.target.closest(".lp-bgcard");
    if (!el) return;
    const it = items[Number(el.dataset.i)];
    open.innerHTML = `<div class="lp-cardopen-card">
      <button class="lp-cardopen-x" type="button" aria-label="Close">${ico("ph-x")}</button>
      <p class="lp-cardopen-head">${ico(it.icon)}<b>${esc(it.title)}</b></p>
      <p class="lp-cardopen-text">${esc(it.more ?? it.text)}</p>
      ${it.shot ? `<img src="${esc(it.shot.src)}" width="${it.shot.w}" height="${it.shot.h}" alt="${esc(it.shot.alt ?? "")}" decoding="async" />` : ""}
    </div>`;
    open.setAttribute("aria-hidden", "false");
    open.classList.add("is-open");
    open.querySelector("button").focus({ preventScroll: true });
  });
  open.addEventListener("click", (e) => (!e.target.closest(".lp-cardopen-card") || e.target.closest(".lp-cardopen-x")) && close());
  window.addEventListener("keydown", (e) => e.key === "Escape" && close());
}
