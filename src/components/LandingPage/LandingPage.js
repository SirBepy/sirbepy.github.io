import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/fill";
import "./LandingPage.css";
import { fetchRepoActivity, formatBytes, relativeTime } from "../../utils/githubActivity.js";
import { sharedFooter } from "../../data/landingPages/footer.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const formatNumber = (n) => Math.round(n).toLocaleString("en-US");
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const icon = (name, extra = "") => `<i class="ph ${name} ${extra}" aria-hidden="true"></i>`;
const isExternal = (href) => href.startsWith("http");
const extAttrs = (href) => (isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : "");

/* ------------------------------------------------------------------ markup */

// Items with a longer description get a popover. The registry is read back by index when the
// popover opens, so the markup only carries a number.
let popStore = [];
const popRegister = (item) => popStore.push(item) - 1;
const popAttr = (item) => {
  if (!item?.more) return "";
  return ` data-pop="${popRegister(item)}" tabindex="0" role="button" aria-haspopup="true"`;
};

function picture(media, { eager = false, sizes = "100vw", className = "" } = {}) {
  return `<img class="${className}" src="${esc(media.src)}" width="${media.w}" height="${media.h}" alt="${esc(media.alt)}" sizes="${sizes}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`;
}

// A phone shot sits inside an Android frame with its own status bar and gesture bar, so the
// app content clears the rounded corners instead of being clipped by them. Spans only, so the
// frame is valid anywhere, including inside a button.
const DEPTH_LAYERS = 12;
// The phone's thickness is a stack of dark rounded plates behind the glass, each a few pixels
// further back. Seen at an angle they read as a solid edge (CSS hides them where nothing tilts).
const depthLayers = `<span class="lp-device-depth" aria-hidden="true">${Array.from({ length: DEPTH_LAYERS }, (_, k) => `<i style="--k:${k + 1}"></i>`).join("")}</span>`;
const device = (media, sizes) => `<span class="lp-device">
  ${depthLayers}
  <span class="lp-device-screen">
    <span class="lp-device-status" aria-hidden="true"><span>12:45</span><span class="lp-device-icons">${icon("ph-wifi-high")}${icon("ph-cell-signal-full")}${icon("ph-battery-full")}</span></span>
    ${picture(media, { sizes })}
    <span class="lp-device-home" aria-hidden="true"></span>
  </span>
</span>`;

// A desktop shot sits on a monitor: square corners, a thin bezel and a stand.
const monitor = (media, opts) => `<span class="lp-monitor">
  <span class="lp-monitor-screen">${picture(media, opts)}</span>
</span>
<span class="lp-monitor-stand" aria-hidden="true"><i></i><b></b></span>`;

const zoomData = (m, kind) =>
  `data-zoom data-src="${esc(m.src)}" data-alt="${esc(m.alt)}" data-w="${m.w}" data-h="${m.h}" data-kind="${kind}"`;

// .lp-tilt never moves: it is the pointer's hit target. Only .lp-tilt-body rotates, so the
// element under the cursor cannot slide away from it (that was the jitter on leaving).
const shot = (media, opts = {}) => {
  const phone = opts.kind === "phone";
  const zoom =
    opts.zoom === false
      ? ""
      : ` ${zoomData(media, phone ? "phone" : "desktop")} tabindex="0" role="button" aria-label="Open full screen: ${esc(media.alt)}"`;
  return `<div class="lp-tilt${phone ? " lp-tilt--phone" : ""}"><figure class="lp-shot lp-shot--${phone ? "phone" : "desktop"}"${zoom}><span class="lp-tilt-body">${phone ? device(media, opts.sizes) : monitor(media, opts)}</span></figure></div>`;
};

// Shots only the full screen viewer shows, so a section can offer more than its layout fits.
const extraShots = (list = []) =>
  list.map((m) => `<i hidden ${zoomData(m, m.kind === "phone" ? "phone" : "desktop")}></i>`).join("");

// A section is a title and one small info button. Everything a section used to say in a
// paragraph and a bullet list sits in the popover that button opens on hover, so the page stays
// about the screenshots. The text also rides on the head (data-body) for the full screen viewer.
const head = (eyebrow, title, { body = "", bullets = [], center = false } = {}) => {
  const points = bullets.map((b) => ({ icon: b.icon, text: b.text, more: b.more }));
  const hint =
    body || points.length
      ? `<button class="lp-hint" type="button" aria-label="More about ${esc(eyebrow || "this section")}" aria-haspopup="true" data-pop="${popRegister({ icon: "ph-info", title: eyebrow || "About this", more: body, points })}">${icon("ph-info")}</button>`
      : "";
  return `
  <div class="lp-head${center ? " lp-head--center" : ""}" data-body="${esc(body)}">
    ${eyebrow ? `<p class="lp-eyebrow">${esc(eyebrow)}</p>` : ""}
    <h2 class="lp-h2">${title}${hint ? `&nbsp;${hint}` : ""}</h2>
  </div>`;
};

function featureMedia(f) {
  const m = f.media;
  switch (f.layout) {
    case "phones":
      return `<div class="lp-phones">${m.map((p, i) => `<div class="lp-phones-item" style="--i:${i}">${shot(p, { kind: "phone", sizes: "(min-width: 900px) 30vw, 80vw" })}</div>`).join("")}</div>`;
    case "duo":
      return `<div class="lp-duo">${m.map((p) => shot(p, { sizes: "(min-width: 900px) 55vw, 100vw" })).join("")}</div>`;
    case "stack":
      return `<div class="lp-stack">${shot(m[0], { sizes: "(min-width: 900px) 56vw, 100vw" })}<div class="lp-stack-b">${shot(m[1], { sizes: "(min-width: 900px) 38vw, 70vw" })}</div></div>`;
    case "pair":
      return `<div class="lp-pair">${shot(m[0], { sizes: "(min-width: 900px) 60vw, 100vw" })}<div class="lp-pair-phone">${shot(m[1], { kind: "phone", sizes: "(min-width: 900px) 14vw, 28vw" })}</div></div>`;
    default:
      return shot(m[0], { sizes: f.layout === "wide" ? "(min-width: 1200px) 1120px, 100vw" : "(min-width: 900px) 58vw, 100vw" });
  }
}

function featureSection(f) {
  const centered = f.layout === "wide" || f.layout === "duo" || f.layout === "phones";
  const text = head(f.eyebrow, esc(f.title), { body: f.body, bullets: f.bullets, center: centered });
  if (centered) {
    return `<section class="lp-section lp-feature lp-feature--${f.layout}" id="${f.id}" data-reveal>
      <div class="lp-wrap">${text}</div>
      <div class="lp-wrap lp-wrap--media">${featureMedia(f)}</div>
      ${extraShots(f.extra)}
    </section>`;
  }
  return `<section class="lp-section lp-feature lp-feature--${f.layout}${f.flip ? " is-flipped" : ""}" id="${f.id}" data-reveal>
    <div class="lp-wrap lp-split">
      <div class="lp-split-text">${text}</div>
      <div class="lp-split-media">${featureMedia(f)}</div>
    </div>
    ${extraShots(f.extra)}
  </section>`;
}

function stepsSection(s) {
  return `<section class="lp-section lp-steps" id="${s.id}" data-reveal>
    <div class="lp-wrap">
      ${head(s.eyebrow, esc(s.title), { center: true })}
      <ol class="lp-steps-list">
        ${s.items.map((it, i) => `<li class="lp-spot" style="--i:${i}"><span class="lp-step-icon">${icon(it.icon)}</span><span class="lp-step-n">0${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join("")}
      </ol>
      <div class="lp-pair lp-pair--center">${shot(s.media.tv, { sizes: "(min-width: 900px) 62vw, 100vw" })}<div class="lp-pair-phone">${shot(s.media.phone, { kind: "phone", sizes: "(min-width: 900px) 14vw, 28vw" })}</div></div>
    </div>
  </section>`;
}

// Every project that takes outside games shows what writing one looks like.
function buildSection(b) {
  return `<section class="lp-section lp-build${b.flip ? " is-flipped" : ""}" id="${b.id}" data-reveal>
    <div class="lp-wrap lp-split">
      <div class="lp-split-text">
        ${head(b.eyebrow, esc(b.title), { body: b.body })}
        <p class="lp-build-link"><a class="lp-btn lp-btn--ghost" href="${esc(b.link.href)}"${extAttrs(b.link.href)}>${icon("ph-book-open-text")}${esc(b.link.label)}</a></p>
      </div>
      <div class="lp-split-media">
        <figure class="lp-code" aria-label="${esc(b.code.caption)}">
          <figcaption><span class="lp-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>${esc(b.code.file)}</figcaption>
          <pre><code>${esc(b.code.text)}</code></pre>
        </figure>
      </div>
    </div>
  </section>`;
}

// A conveyor of feature cards. The script clones the list to loop it and moves the track itself,
// which is what lets it ease to a stop on hover and be dragged; without the script the cards simply wrap.
function marquee(items) {
  const cards = items
    .map(
      (it) =>
        `<li class="lp-marquee-item lp-spot"${popAttr({ ...it, title: it.title })}>${icon(it.icon)}<span><b>${esc(it.title)}</b><small>${esc(it.text)}</small></span></li>`
    )
    .join("");
  return `<div class="lp-marquee lp-rise" style="--i:7"><ul class="lp-marquee-track" aria-label="More features">${cards}</ul></div>`;
}

function downloadCards(d) {
  return `<ul class="lp-download-grid">
    ${d.items.map((it) => `<li><a class="lp-download-card lp-spot${it.primary ? " is-primary" : ""}" href="${esc(it.href ?? it.fallback)}" data-download="${esc(it.id)}"${it.os ? ` data-os="${esc(it.os)}"` : ""}${it.href && !it.href.startsWith("/") ? ' target="_blank" rel="noopener noreferrer"' : ""}>
      ${icon(it.icon, "lp-download-icon")}
      <span class="lp-download-label">${esc(it.label)}</span>
      <span class="lp-download-detail">${esc(it.detail)}</span>
      <span class="lp-download-badge" hidden>For this device</span>
    </a></li>`).join("")}
  </ul>`;
}

const listItem = (it) =>
  `<li><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer"><span class="lp-list-title">${esc(it.title)}</span><time datetime="${esc(it.date)}">${esc(formatDate(it.date))}</time></a></li>`;

// The download page opens with the cards; the GitHub link sits under them, not in the top bar.
function downloadPageSection(d, githubUrl) {
  return `<section class="lp-section lp-download-page" id="top">
    <div class="lp-wrap">
      <div class="lp-head lp-head--center lp-rise" style="--i:0" id="get">
        <p class="lp-eyebrow">Download</p>
        <h1 class="lp-h1 lp-h1--page">${esc(d.title)}</h1>
        <p class="lp-lede">${esc(d.sub)}</p>
      </div>
      <div class="lp-rise" style="--i:2">${downloadCards(d)}</div>
      <p class="lp-download-more lp-rise" style="--i:3"><a class="lp-btn lp-btn--ghost" href="${esc(githubUrl)}" target="_blank" rel="noopener noreferrer">${icon("ph-github-logo")}View on GitHub</a></p>
    </div>
  </section>`;
}

// The latest releases sit under the activity numbers (live from GitHub, snapshot as fallback).
function releasesCard(d, githubUrl) {
  return `<div class="lp-list-card">
    <p class="lp-chart-title">${esc(d.releasesTitle)}</p>
    <ul class="lp-list" data-activity="list">${d.releases.map(listItem).join("")}</ul>
    <a class="lp-link" href="${esc(githubUrl)}/releases" target="_blank" rel="noopener noreferrer">All releases and older versions ${icon("ph-arrow-up-right")}</a>
  </div>`;
}

function activitySection(a, below = "") {
  const max = Math.max(...a.weekly, 1);
  const bars = a.weekly
    .map((n, i) => {
      const weeksAgo = a.weekly.length - 1 - i;
      const label = weeksAgo === 0 ? "This week" : `${weeksAgo} week${weeksAgo === 1 ? "" : "s"} ago`;
      return `<li class="lp-bar${n === 0 ? " is-empty" : ""}" style="--h:${(n / max).toFixed(3)};--i:${i}" title="${label}: ${n} commit${n === 1 ? "" : "s"}"><span class="lp-sr">${label}: ${n}</span></li>`;
    })
    .join("");
  return `<section class="lp-section lp-activity" id="activity" data-reveal>
    <div class="lp-wrap">
      ${head("Activity", esc(a.title), { center: true })}
      <div class="lp-activity-grid">
        <div class="lp-activity-numbers lp-spot">
          <div class="lp-big"><span class="lp-big-value" data-activity="commits">${formatNumber(a.commits)}</span><span class="lp-big-label">commits in total</span></div>
          <div class="lp-big"><span class="lp-big-value lp-big-value--text" data-activity="last">${esc(relativeTime(a.lastCommit))}</span><span class="lp-big-label">since the last commit</span></div>
          <p class="lp-source" data-activity="source"><span class="lp-dot"></span><span>Snapshot from ${esc(formatDate(a.asOf))}</span></p>
        </div>
        <div class="lp-chart-card lp-spot">
          <p class="lp-chart-title">Commits per week, last ${a.weekly.length} weeks</p>
          <ol class="lp-chart" aria-label="Commits per week">${bars}</ol>
          <div class="lp-chart-axis"><span>${a.weekly.length} weeks ago</span><span>This week</span></div>
        </div>
      </div>
      ${below}
    </div>
  </section>`;
}

// One bare line at the very bottom: the project's links on the left, the maker's on the right,
// and the project's name once, huge and nearly invisible, cut off by the page's last edge.
function footerHtml(d) {
  const nav = (label, links) =>
    `<nav aria-label="${esc(label)}">${links.map((l) => `<a href="${esc(l.href)}"${extAttrs(l.href)}>${esc(l.label)}</a>`).join("")}</nav>`;
  return `<footer class="lp-footer">
    <div class="lp-wrap lp-footer-bar">${nav(d.name, d.footer.links)}${nav("Maker", sharedFooter.links)}</div>
    <p class="lp-footer-mark" aria-hidden="true">${esc(d.name)}</p>
  </footer>`;
}

function shell(d, main) {
  const home = d.homeHref ?? "#top";
  return `
  <a class="lp-skip" href="#main">Skip to content</a>
  <div class="lp-bg" aria-hidden="true"><i></i><i></i><i></i><canvas class="lp-bg-canvas"></canvas></div>
  <header class="lp-nav">
    <div class="lp-nav-inner">
      <a class="lp-brand" href="${esc(home)}" aria-label="${esc(d.name)}, ${home === "#top" ? "back to top" : "home"}"><img src="${esc(d.icon)}" width="28" height="28" alt="" />${esc(d.name)}</a>
      <nav class="lp-nav-links" aria-label="Sections">${d.nav.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join("")}</nav>
      <a class="lp-btn lp-btn--small" href="${esc(d.cta.href)}"${extAttrs(d.cta.href)}>${esc(d.cta.label)}</a>
    </div>
  </header>
  <main id="main">${main}</main>
  ${footerHtml(d)}
  <div class="lp-pop" id="lp-pop" role="tooltip" aria-hidden="true"></div>
  <dialog class="lp-lightbox" aria-label="Screenshot viewer">
    <button class="lp-lb-close" type="button" aria-label="Close">${icon("ph-x")}</button>
    <div class="lp-lb-main">
      <button class="lp-lb-nav lp-lb-nav--prev" type="button" aria-label="Previous screenshot">${icon("ph-caret-left")}</button>
      <div class="lp-lb-stage"></div>
      <button class="lp-lb-nav lp-lb-nav--next" type="button" aria-label="Next screenshot">${icon("ph-caret-right")}</button>
    </div>
    <div class="lp-lb-text">
      <p class="lp-lb-count"></p>
      <p class="lp-eyebrow"></p>
      <h3 class="lp-lb-title"></h3>
      <p class="lp-lb-body"></p>
    </div>
  </dialog>`;
}

function pageHtml(d) {
  return shell(
    d,
    `
    <section class="lp-hero" id="top">
      <div class="lp-wrap lp-hero-copy">
        <p class="lp-eyebrow lp-rise" style="--i:0">${esc(d.hero.eyebrow)}</p>
        <h1 class="lp-h1">${d.hero.title.map((line, i) => `<span class="lp-rise" style="--i:${i + 1}">${esc(line)}</span>`).join("")}</h1>
        <p class="lp-sub lp-rise" style="--i:3">${esc(d.hero.sub)}</p>
        <div class="lp-actions lp-rise" style="--i:4">
          <a class="lp-btn" href="${esc(d.hero.primary.href)}"${extAttrs(d.hero.primary.href)}>${icon(d.hero.primary.icon)}${esc(d.hero.primary.label)}</a>
          <a class="lp-btn lp-btn--ghost" href="${esc(d.hero.secondary.href)}" target="_blank" rel="noopener noreferrer">${icon(d.hero.secondary.icon)}${esc(d.hero.secondary.label)}</a>
        </div>
        ${d.hero.meta ? `<p class="lp-meta lp-rise" style="--i:5">${esc(d.hero.meta)}</p>` : ""}
      </div>
      ${marquee(d.marquee)}
    </section>

    ${d.steps ? stepsSection(d.steps) : ""}
    ${d.gamesIntro ? `<section class="lp-section lp-intro" id="${d.gamesIntro.id}" data-reveal><div class="lp-wrap">${head(d.gamesIntro.eyebrow, esc(d.gamesIntro.title), { body: d.gamesIntro.body, center: true })}</div></section>` : ""}
    ${d.features.map(featureSection).join("")}
    ${d.build ? buildSection(d.build) : ""}
    ${d.activityOnHome === false ? "" : activitySection(d.activity)}`
  );
}

function downloadPageHtml(d) {
  return shell(d, `${downloadPageSection(d.download, d.githubUrl)}${activitySection(d.activity, releasesCard(d.download, d.githubUrl))}`);
}

/* ------------------------------------------------------------------ behaviour */

function initNav(root) {
  const nav = root.querySelector(".lp-nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Native scroll with a computed offset: the portfolio forbids scrollIntoView.
  root.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : document.body;
    if (!target) return;
    e.preventDefault();
    const offset = id === "top" || !id ? 0 : nav.offsetHeight + 8;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    history.replaceState(null, "", id ? `#${id}` : location.pathname);
    // Moving focus makes the skip link and the anchors work for keyboard users too.
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
}

// Sections animate in and back out, so scrolling up and down replays the motion every time.
function initReveal(root) {
  const items = [...root.querySelectorAll("[data-reveal]")];
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // The gap between 0 and 0.12 keeps a section from flickering at the edge of the viewport.
        if (entry.intersectionRatio >= 0.12) entry.target.classList.add("is-in");
        else if (!entry.isIntersecting) entry.target.classList.remove("is-in");
      }
    },
    { threshold: [0, 0.12], rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => io.observe(el));
}

// Mouse-driven touches: a highlight on cards and a lean on screenshots. Only for a real pointer.
function initPointer(root) {
  if (prefersReducedMotion() || !hasHover()) return;
  root.addEventListener("pointermove", (e) => {
    const spot = e.target.closest(".lp-spot");
    if (spot) {
      const r = spot.getBoundingClientRect();
      spot.style.setProperty("--sx", `${e.clientX - r.left}px`);
      spot.style.setProperty("--sy", `${e.clientY - r.top}px`);
    }
    const tilt = e.target.closest(".lp-tilt");
    if (tilt) {
      const r = tilt.getBoundingClientRect();
      tilt.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      tilt.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
    }
  });
  root.addEventListener("pointerout", (e) => {
    const tilt = e.target.closest(".lp-tilt");
    if (!tilt || tilt.contains(e.relatedTarget)) return;
    tilt.style.removeProperty("--px");
    tilt.style.removeProperty("--py");
  });
}

const hexToRgb = (hex) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// A drifting field of dots and hairlines that is always moving and brightens near the pointer.
function initAmbient(root, theme) {
  const canvas = root.querySelector(".lp-bg-canvas");
  if (!canvas || prefersReducedMotion()) return;
  const ctx = canvas.getContext("2d");
  const colors = [hexToRgb(theme.accent), hexToRgb(theme.accent2)];
  const mouse = { x: -9999, y: -9999 };
  const REACH = 230;
  const LINK = 135;
  let w = 0;
  let h = 0;
  let dots = [];
  let lastW = 0;
  let raf = 0;
  let last = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (dots.length && w === lastW) return;
    lastW = w;
    const count = clamp(Math.round((w * h) / 17000), 34, 90);
    dots = Array.from({ length: count }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const v = 9 + Math.random() * 16;
      return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.1 + Math.random() * 1.3, c: colors[i % 2] };
    });
  };

  const frame = (t) => {
    const dt = Math.min((t - last) / 1000 || 0.016, 0.05);
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (const p of dots) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -20) p.x = w + 20;
      else if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      else if (p.y > h + 20) p.y = -20;
      p.near = clamp(1 - Math.hypot(p.x - mouse.x, p.y - mouse.y) / REACH, 0, 1);
    }
    for (let i = 0; i < dots.length; i++) {
      const p = dots[i];
      for (let j = i + 1; j < dots.length; j++) {
        const q = dots[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d > LINK) continue;
        const alpha = (1 - d / LINK) * (0.11 + 0.55 * Math.max(p.near, q.near));
        ctx.strokeStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
    for (const p of dots) {
      ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${(0.3 + 0.65 * p.near).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 + 0.9 * p.near), 0, Math.PI * 2);
      ctx.fill();
    }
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
  // A phone's URL bar changes only the height while scrolling, which must not reshuffle the dots.
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    },
    { passive: true }
  );
  document.documentElement.addEventListener("pointerleave", () => {
    mouse.x = mouse.y = -9999;
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}

// The conveyor: drifts left on its own, eases to a stop under the pointer, and can be dragged
// and flicked in either direction.
function initMarquee(root) {
  const wrap = root.querySelector(".lp-marquee");
  if (!wrap || prefersReducedMotion()) return;
  const track = wrap.querySelector(".lp-marquee-track");
  const items = [...track.children];
  const cycle = () => track.children[items.length].offsetLeft - track.children[0].offsetLeft;

  // Clone enough copies that the track always covers the viewport, whatever its width.
  const copies = Math.ceil(Math.max(window.innerWidth, window.screen.width) / (items.length * 274)) + 1;
  for (let c = 0; c < copies; c++) {
    for (const li of items) {
      const clone = li.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.removeAttribute("tabindex");
      track.append(clone);
    }
  }
  wrap.classList.add("is-js");

  const BASE = 26;
  let x = 0;
  let speed = BASE;
  let hovering = false;
  let dragging = false;
  let flick = 0;
  let raf = 0;
  let last = 0;
  let dragStart = 0;
  let dragFrom = 0;
  let samples = [];
  let moved = false;

  const frame = (t) => {
    const dt = Math.min((t - last) / 1000 || 0.016, 0.05);
    last = t;
    if (!dragging) {
      // An exponential ease: the slow-down and the pick-up both take a few tenths of a second.
      speed += ((hovering ? 0 : BASE) - speed) * (1 - Math.exp(-dt / 0.42));
      x += flick * dt - speed * dt;
      flick *= Math.exp(-dt * 2.6);
    }
    const len = cycle();
    if (len > 0) {
      x %= len;
      if (x > 0) x -= len;
    }
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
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

  let inView = false;
  const sync = () => (document.hidden || !inView ? stop() : start());
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(wrap);
  document.addEventListener("visibilitychange", sync);

  wrap.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") hovering = true;
  });
  wrap.addEventListener("pointerleave", () => {
    hovering = false;
    release();
  });
  // A keyboard-focused card stops the conveyor too, so its popover does not chase it.
  wrap.addEventListener("focusin", () => (hovering = true));
  wrap.addEventListener("focusout", () => (hovering = false));

  wrap.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragStart = e.clientX;
    dragFrom = x;
    samples = [{ t: performance.now(), x: e.clientX }];
    moved = false;
    dragging = true;
    flick = 0;
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      // Capture only once it is a drag, so a plain click still reaches the card under it.
      wrap.setPointerCapture(e.pointerId);
      wrap.classList.add("is-dragging");
      root.dispatchEvent(new CustomEvent("lp-drag"));
    }
    if (!moved) return;
    x = dragFrom + dx;
    samples.push({ t: performance.now(), x: e.clientX });
    if (samples.length > 6) samples.shift();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove("is-dragging");
    if (moved && samples.length > 1) {
      const a = samples[0];
      const b = samples[samples.length - 1];
      flick = clamp(((b.x - a.x) / Math.max(b.t - a.t, 16)) * 1000, -1800, 1800);
    }
    // The click that follows a drag must not open a popover.
    setTimeout(() => (moved = false), 0);
  };
  wrap.addEventListener("pointerup", release);
  wrap.addEventListener("pointercancel", release);
  wrap.addEventListener("click", (e) => {
    if (moved) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);
}

// One popover for every item with a longer description. A mouse sees it only while hovering:
// it fades in after a short delay and fades out when the pointer leaves, and a click does not
// pin it. Keyboard focus shows it too. A finger has no hover, so a tap toggles it there.
function initPopovers(root) {
  const pop = root.querySelector(".lp-pop");
  if (!pop || !popStore.length) return;
  let anchor = null;
  let touchOpen = false;
  let timer = 0;
  let raf = 0;

  const place = () => {
    if (!anchor) return;
    const a = anchor.getBoundingClientRect();
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    const left = clamp(a.left + a.width / 2 - pw / 2, 12, window.innerWidth - pw - 12);
    const above = a.bottom + 14 + ph > window.innerHeight - 12 && a.top - ph - 14 > 12;
    const top = above ? a.top - ph - 14 : a.bottom + 14;
    pop.dataset.side = above ? "above" : "below";
    pop.style.translate = `${left.toFixed(1)}px ${Math.max(12, top).toFixed(1)}px`;
    raf = requestAnimationFrame(place);
  };

  const fill = (it) => {
    const points = (it.points ?? [])
      .map((p) => `<span class="lp-pop-point">${p.icon ? icon(p.icon) : ""}<span><b>${esc(p.text)}</b>${p.more ? `<small>${esc(p.more)}</small>` : ""}</span></span>`)
      .join("");
    pop.innerHTML = `<span class="lp-pop-head">${it.icon ? icon(it.icon) : ""}<b>${esc(it.title)}</b></span>${it.more ? `<span class="lp-pop-text">${esc(it.more)}</span>` : ""}${points ? `<span class="lp-pop-points">${points}</span>` : ""}${it.shot ? `<img src="${esc(it.shot.src)}" width="${it.shot.w}" height="${it.shot.h}" alt="" loading="lazy" decoding="async" />` : ""}`;
  };

  const show = (el, touch) => {
    const it = popStore[Number(el.dataset.pop)];
    if (!it) return;
    // A pending hide from the previous item (Tab moves focusout before focusin) must not close this one.
    clearTimeout(timer);
    const wasOpen = pop.classList.contains("is-open");
    anchor?.removeAttribute("aria-describedby");
    anchor = el;
    touchOpen = touch;
    fill(it);
    pop.setAttribute("aria-hidden", "false");
    el.setAttribute("aria-describedby", "lp-pop");
    cancelAnimationFrame(raf);
    place();
    // Opening from closed: the box is measured and placed first, then the class change animates it in.
    if (wasOpen) pop.classList.add("is-open");
    else requestAnimationFrame(() => anchor === el && pop.classList.add("is-open"));
  };
  const hide = () => {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    anchor?.removeAttribute("aria-describedby");
    anchor = null;
    touchOpen = false;
    pop.classList.remove("is-open");
    pop.setAttribute("aria-hidden", "true");
  };
  const later = (fn, ms) => {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  };

  root.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.target.closest("[data-pop]");
    if (!el) return;
    if (el === anchor) clearTimeout(timer);
    else later(() => show(el, false), anchor ? 60 : 140);
  });
  root.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.target.closest("[data-pop]");
    if (!el || el.contains(e.relatedTarget) || pop.contains(e.relatedTarget)) return;
    later(hide, 140);
  });
  pop.addEventListener("pointerenter", () => clearTimeout(timer));
  pop.addEventListener("pointerleave", () => {
    if (!touchOpen) later(hide, 140);
  });

  root.addEventListener("click", (e) => {
    const el = e.target.closest("[data-pop]");
    // A mouse click does nothing extra (hover already decides), and a keyboard activation has focus showing it.
    // Only a real touch or pen tap pins; browsers whose click carries no pointerType fall on the safe side.
    // Only a real touch or pen tap pins; browsers whose click carries no pointerType fall on the safe side.
    if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
    if (el) {
      if (anchor === el && touchOpen) hide();
      else show(el, true);
    } else if (!pop.contains(e.target)) hide();
  });
  root.addEventListener("focusin", (e) => {
    const el = e.target.closest("[data-pop]");
    // A touch tap focuses its target too; the tap handler owns that case.
    if (el && !touchOpen && e.target.matches(":focus-visible")) show(el, false);
  });
  root.addEventListener("focusout", (e) => {
    if (e.target.closest("[data-pop]") && !touchOpen) later(hide, 80);
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
  root.addEventListener("lp-drag", hide);
  // Scrolling carries the anchor away from the pointer, so a hover popover goes with it. A popover
  // held by touch or keyboard focus stays (focusing an item scrolls it into view, and that scroll
  // must not close what the focus just opened) and follows its anchor until it leaves the screen.
  window.addEventListener(
    "scroll",
    () => {
      if (!anchor) return;
      if (!touchOpen && anchor !== document.activeElement) return hide();
      const r = anchor.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) hide();
      else place();
    },
    { passive: true }
  );
}

// Full screen viewer for a section's screenshots: arrows, keys and swipe move through that
// section's images only, and the section's own text stays underneath.
function initLightbox(root) {
  const dlg = root.querySelector(".lp-lightbox");
  const stage = dlg.querySelector(".lp-lb-stage");
  const count = dlg.querySelector(".lp-lb-count");
  const navs = dlg.querySelectorAll(".lp-lb-nav");
  let list = [];
  let cur = 0;

  const media = (el) => ({ src: el.dataset.src, alt: el.dataset.alt, w: Number(el.dataset.w), h: Number(el.dataset.h) });
  const render = () => {
    const el = list[cur];
    const m = media(el);
    stage.innerHTML =
      el.dataset.kind === "phone" ? device(m, "40vw") : `<span class="lp-lb-frame">${picture(m, { sizes: "92vw" })}</span>`;
    stage.classList.toggle("is-phone", el.dataset.kind === "phone");
    count.textContent = list.length > 1 ? `${cur + 1} / ${list.length}` : "";
    navs.forEach((n) => (n.hidden = list.length < 2));
  };
  const go = (step) => {
    if (list.length < 2) return;
    cur = (cur + step + list.length) % list.length;
    render();
  };
  const open = (el) => {
    const section = el.closest("section");
    list = [...section.querySelectorAll("[data-zoom]")];
    cur = list.indexOf(el);
    dlg.querySelector(".lp-eyebrow").textContent = section.querySelector(".lp-eyebrow")?.textContent ?? "";
    dlg.querySelector(".lp-lb-title").textContent = section.querySelector(".lp-h2")?.textContent.trim() ?? "";
    dlg.querySelector(".lp-lb-body").textContent = section.querySelector(".lp-head")?.dataset.body ?? "";
    render();
    dlg.showModal();
    // The gutter stays so the page does not shift sideways when the scrollbar goes away.
    document.documentElement.style.scrollbarGutter = "stable";
    document.body.style.overflow = "hidden";
  };

  root.addEventListener("click", (e) => {
    const el = e.target.closest("figure[data-zoom]");
    if (el) open(el);
  });
  root.addEventListener("keydown", (e) => {
    const el = e.target.closest?.("figure[data-zoom]");
    if (el && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      open(el);
    }
  });
  dlg.addEventListener("close", () => {
    document.body.style.overflow = "";
    document.documentElement.style.scrollbarGutter = "";
  });
  dlg.querySelector(".lp-lb-close").addEventListener("click", () => dlg.close());
  dlg.querySelector(".lp-lb-nav--prev").addEventListener("click", () => go(-1));
  dlg.querySelector(".lp-lb-nav--next").addEventListener("click", () => go(1));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.classList.contains("lp-lb-stage") || e.target.classList.contains("lp-lb-main")) dlg.close();
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  });

  let swipeX = null;
  stage.addEventListener("pointerdown", (e) => {
    swipeX = e.clientX;
  });
  stage.addEventListener("pointerup", (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
}

function detectOs() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "Android";
  if (/Windows/i.test(ua)) return "Win";
  if (/Mac/i.test(ua) && !/iPhone|iPad/i.test(ua)) return "Mac";
  return "";
}

function markCurrentOs(root) {
  const os = detectOs();
  if (!os) return;
  const card = root.querySelector(`[data-download][data-os="${os}"]`);
  if (!card) return;
  card.classList.add("is-current");
  card.querySelector(".lp-download-badge").hidden = false;
}

// Network URLs only become links when they point at GitHub over https.
const safeUrl = (u) => (/^https:\/\/(github\.com|objects\.githubusercontent\.com)\//.test(u ?? "") ? u : null);

function applyDownloads(root, data, live) {
  for (const item of data.download?.items ?? []) {
    if (!item.asset) continue;
    const card = root.querySelector(`[data-download="${item.id}"]`);
    if (!card) continue;
    const re = new RegExp(item.asset);
    for (const release of live.releases ?? []) {
      const asset = release.assets.find((a) => re.test(a.name));
      const url = asset && safeUrl(asset.url);
      if (!url) continue;
      card.href = url;
      const version = /(\d+\.\d+\.\d+)/.exec(release.tag)?.[1];
      card.querySelector(".lp-download-detail").textContent =
        `${item.detail}${version ? ` · v${version}` : ""} · ${formatBytes(asset.size)}`;
      break;
    }
  }
}

function applyReleases(root, data, live) {
  const list = root.querySelector('[data-activity="list"]');
  if (!list) return;
  const releases = (live.releases ?? []).slice(0, 4).map((r) => ({ title: r.name, date: r.date, url: safeUrl(r.url) }));
  if (releases.length && releases.every((it) => it.url)) list.innerHTML = releases.map(listItem).join("");
}

function applyActivity(root, data, live) {
  const set = (key, text) => {
    const el = root.querySelector(`[data-activity="${key}"]`);
    if (el) el.textContent = text;
  };
  if (live.commits) set("commits", formatNumber(live.commits));
  if (live.lastCommit) set("last", relativeTime(live.lastCommit));

  const source = root.querySelector('[data-activity="source"]');
  if (!source) return;
  source.classList.add("is-live");
  source.lastElementChild.textContent = "Live from GitHub";
}

async function initLiveData(root, data) {
  try {
    const live = await fetchRepoActivity(data.repo, data.branch);
    if (!Object.keys(live).length) return;
    // Independent guards: a failure in one block must not cost the other its live data.
    for (const apply of [applyDownloads, applyReleases, applyActivity]) {
      try {
        apply(root, data, live);
      } catch {
        /* the snapshot already on the page stays */
      }
    }
  } catch {
    /* the snapshot already on the page stays */
  }
}

function mount(root, data, build) {
  popStore = [];
  root.className = `lp lp--${data.slug}`;
  root.style.setProperty("--lp-accent", data.theme.accent);
  root.style.setProperty("--lp-accent-2", data.theme.accent2);
  root.innerHTML = build(data);
  initNav(root);
  initReveal(root);
  initPointer(root);
  initAmbient(root, data.theme);
  initMarquee(root);
  initPopovers(root);
  initLightbox(root);
}

export function renderLandingPage(root, data) {
  mount(root, data, pageHtml);
  initLiveData(root, data);
}

export function renderDownloadPage(root, data) {
  mount(root, data, downloadPageHtml);
  markCurrentOs(root);
  initLiveData(root, data);
}
