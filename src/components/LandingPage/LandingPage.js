import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/fill";
import "./LandingPage.css";
import { fetchRepoActivity, formatBytes, relativeTime } from "../../utils/githubActivity.js";
import { sharedFooter } from "../../data/landingPages/footer.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const formatNumber = (n) => Math.round(n).toLocaleString("en-US");
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const icon = (name, extra = "") => `<i class="ph ${name} ${extra}" aria-hidden="true"></i>`;
const isExternal = (href) => href.startsWith("http");
const extAttrs = (href) => (isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : "");

function picture(media, { eager = false, sizes = "100vw", className = "" } = {}) {
  return `<img class="${className}" src="${esc(media.src)}" width="${media.w}" height="${media.h}" alt="${esc(media.alt)}" sizes="${sizes}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`;
}

// A phone shot sits inside an Android frame with its own status bar and gesture bar, so the
// app content clears the rounded corners instead of being clipped by them. Spans only, because
// the gallery rail puts this inside a button.
const device = (media, sizes) => `<span class="lp-device">
  <span class="lp-device-screen">
    <span class="lp-device-status" aria-hidden="true"><span>12:45</span><span class="lp-device-icons">${icon("ph-wifi-high")}${icon("ph-cell-signal-full")}${icon("ph-battery-full")}</span></span>
    ${picture(media, { sizes })}
    <span class="lp-device-home" aria-hidden="true"></span>
  </span>
</span>`;

const shot = (media, opts = {}) => {
  if (opts.kind === "phone") return `<div class="lp-tilt"><figure class="lp-shot lp-shot--phone">${device(media, opts.sizes)}</figure></div>`;
  const figure = `<figure class="lp-shot lp-shot--desktop">${picture(media, opts)}</figure>`;
  return opts.tilt === false ? figure : `<div class="lp-tilt">${figure}</div>`;
};

const bullets = (list = []) =>
  list.length
    ? `<ul class="lp-bullets">${list.map((b) => `<li>${icon(b.icon)}<span>${esc(b.text)}</span></li>`).join("")}</ul>`
    : "";

const head = (eyebrow, title, body, center = false) => `
  <div class="lp-head${center ? " lp-head--center" : ""}">
    ${eyebrow ? `<p class="lp-eyebrow">${esc(eyebrow)}</p>` : ""}
    <h2 class="lp-h2">${title}</h2>
    ${body ? `<p class="lp-lede">${esc(body)}</p>` : ""}
  </div>`;

function featureMedia(f) {
  const m = f.media;
  switch (f.layout) {
    case "phones":
      return `<div class="lp-phones">${m.map((p, i) => `<div class="lp-phones-item" style="--i:${i}">${shot(p, { kind: "phone", sizes: "(min-width: 900px) 30vw, 80vw" })}</div>`).join("")}</div>`;
    case "duo":
      return `<div class="lp-duo">${m.map((p) => shot(p, { sizes: "(min-width: 900px) 55vw, 100vw" })).join("")}</div>`;
    case "pair":
      return `<div class="lp-pair">${shot(m[0], { sizes: "(min-width: 900px) 60vw, 100vw" })}<div class="lp-pair-phone">${shot(m[1], { kind: "phone", sizes: "(min-width: 900px) 14vw, 28vw" })}</div></div>`;
    default:
      return shot(m[0], { sizes: f.layout === "wide" ? "(min-width: 1200px) 1120px, 100vw" : "(min-width: 900px) 58vw, 100vw" });
  }
}

function featureSection(f) {
  const centered = f.layout === "wide" || f.layout === "duo" || f.layout === "phones";
  const text = `${head(f.eyebrow, esc(f.title), f.body, centered)}${bullets(f.bullets)}`;
  if (centered) {
    return `<section class="lp-section lp-feature lp-feature--${f.layout}" id="${f.id}" data-reveal>
      <div class="lp-wrap">${text}</div>
      <div class="lp-wrap lp-wrap--media">${featureMedia(f)}</div>
    </section>`;
  }
  return `<section class="lp-section lp-feature lp-feature--${f.layout}${f.flip ? " is-flipped" : ""}" id="${f.id}" data-reveal>
    <div class="lp-wrap lp-split">
      <div class="lp-split-text">${text}</div>
      <div class="lp-split-media">${featureMedia(f)}</div>
    </div>
  </section>`;
}

function stepsSection(s) {
  return `<section class="lp-section lp-steps" id="${s.id}" data-reveal>
    <div class="lp-wrap">
      ${head(s.eyebrow, esc(s.title), "", true)}
      <ol class="lp-steps-list">
        ${s.items.map((it, i) => `<li class="lp-spot" style="--i:${i}"><span class="lp-step-icon">${icon(it.icon)}</span><span class="lp-step-n">0${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join("")}
      </ol>
      <div class="lp-pair lp-pair--center">${shot(s.media.tv, { sizes: "(min-width: 900px) 62vw, 100vw" })}<div class="lp-pair-phone">${shot(s.media.phone, { kind: "phone", sizes: "(min-width: 900px) 14vw, 28vw" })}</div></div>
    </div>
  </section>`;
}

// Every project that takes outside games shows what writing one looks like.
function buildSection(b) {
  return `<section class="lp-section lp-build" id="${b.id}" data-reveal>
    <div class="lp-wrap lp-split">
      <div class="lp-split-text">
        ${head(b.eyebrow, esc(b.title), b.body)}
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

// A conveyor of feature cards. The second copy is hidden from assistive tech and makes the loop seamless.
function marquee(items) {
  const cards = (hidden) =>
    items
      .map((it) => `<li class="lp-marquee-item lp-spot"${hidden ? ' aria-hidden="true"' : ""}>${icon(it.icon)}<span><b>${esc(it.title)}</b><small>${esc(it.text)}</small></span></li>`)
      .join("");
  return `<div class="lp-marquee lp-rise" style="--i:7"><ul class="lp-marquee-track" aria-label="More features">${cards(false)}${cards(true)}</ul></div>`;
}

function gallerySection(g) {
  return `<section class="lp-section lp-gallery" id="gallery" data-reveal>
    <div class="lp-wrap">${head("Gallery", esc(g.title), g.note, true)}</div>
    <div class="lp-rail-wrap">
      <div class="lp-rail" tabindex="0" aria-label="Screenshots">
        ${g.items.map((it, i) => `<button class="lp-rail-item lp-rail-item--${it.kind ?? "desktop"}" type="button" data-open="${i}">
          ${it.kind === "phone" ? device(it, "240px") : `<span class="lp-rail-frame">${picture(it, { sizes: "560px" })}</span>`}
          <span class="lp-rail-caption">${esc(it.caption)}</span>
        </button>`).join("")}
      </div>
      <button class="lp-rail-btn lp-rail-btn--prev" type="button" aria-label="Previous screenshots">${icon("ph-caret-left")}</button>
      <button class="lp-rail-btn lp-rail-btn--next" type="button" aria-label="Next screenshots">${icon("ph-caret-right")}</button>
    </div>
    <dialog class="lp-lightbox" aria-label="Screenshot viewer">
      <button class="lp-lightbox-close" type="button" aria-label="Close">${icon("ph-x")}</button>
      <button class="lp-lightbox-nav lp-lightbox-nav--prev" type="button" aria-label="Previous">${icon("ph-caret-left")}</button>
      <figure><img alt="" /><figcaption></figcaption></figure>
      <button class="lp-lightbox-nav lp-lightbox-nav--next" type="button" aria-label="Next">${icon("ph-caret-right")}</button>
    </dialog>
  </section>`;
}

function closingSection(c) {
  return `<section class="lp-section lp-closing" data-reveal>
    <div class="lp-wrap">
      ${head("", esc(c.title), c.sub, true)}
      <p class="lp-actions"><a class="lp-btn" href="${esc(c.primary.href)}"${extAttrs(c.primary.href)}>${icon(c.primary.icon)}${esc(c.primary.label)}</a></p>
    </div>
  </section>`;
}

function downloadCards(d) {
  return `<ul class="lp-download-grid">
    ${d.items.map((it) => `<li><a class="lp-download-card lp-spot${it.primary ? " is-primary" : ""}" href="${esc(it.href ?? it.fallback)}" data-download="${esc(it.id)}"${it.os ? ` data-os="${esc(it.os)}"` : ""}${it.href && !it.href.startsWith("/") ? ' target="_blank" rel="noopener noreferrer"' : ""}>
      ${icon(it.icon, "lp-download-icon")}
      <span class="lp-download-label">${esc(it.label)}</span>
      <span class="lp-download-detail" data-detail="${esc(it.detail)}">${esc(it.detail)}</span>
      <span class="lp-download-badge" hidden>For this device</span>
    </a></li>`).join("")}
  </ul>`;
}

const listItem = (it) =>
  `<li><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer"><span class="lp-list-title">${esc(it.title)}</span><time datetime="${esc(it.date)}">${esc(formatDate(it.date))}</time></a></li>`;

// The download page: the cards, then the latest releases (live from GitHub, snapshot as fallback).
function downloadPageSection(d, githubUrl) {
  return `<section class="lp-section lp-download-page" id="top">
    <div class="lp-wrap">
      <div class="lp-head lp-head--center lp-rise" style="--i:0">
        <p class="lp-eyebrow">Download</p>
        <h1 class="lp-h1 lp-h1--page">${esc(d.title)}</h1>
        <p class="lp-lede">${esc(d.sub)}</p>
      </div>
      <div class="lp-rise" style="--i:2">${downloadCards(d)}</div>
      <div class="lp-list-card lp-rise" style="--i:3">
        <p class="lp-chart-title">${esc(d.releasesTitle)}</p>
        <ul class="lp-list" data-activity="list">${d.releases.map(listItem).join("")}</ul>
        <a class="lp-link" href="${esc(githubUrl)}/releases" target="_blank" rel="noopener noreferrer">All releases and older versions ${icon("ph-arrow-up-right")}</a>
      </div>
    </div>
  </section>`;
}

function activitySection(a) {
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
      ${head("Activity", esc(a.title), "", true)}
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
    </div>
  </section>`;
}

function footerHtml(d) {
  const link = (l) => `<a href="${esc(l.href)}"${extAttrs(l.href)}>${l.icon ? icon(l.icon) : ""}<span>${esc(l.label)}</span></a>`;
  return `<footer class="lp-footer">
    <div class="lp-wrap lp-footer-inner">
      <div class="lp-footer-made">
        <p>Made by ${esc(sharedFooter.name)}</p>
        <nav aria-label="Creator">${sharedFooter.links.map(link).join("")}</nav>
      </div>
      <nav class="lp-footer-project" aria-label="${esc(d.name)}">${d.footer.links.map(link).join("")}</nav>
    </div>
  </footer>`;
}

function shell(d, main) {
  const home = d.homeHref ?? "#top";
  return `
  <a class="lp-skip" href="#main">Skip to content</a>
  <div class="lp-bg" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="lp-glow" aria-hidden="true"></div>
  <header class="lp-nav">
    <div class="lp-nav-inner">
      <a class="lp-brand" href="${esc(home)}" aria-label="${esc(d.name)}, ${home === "#top" ? "back to top" : "home"}"><img src="${esc(d.icon)}" width="28" height="28" alt="" />${esc(d.name)}</a>
      <nav class="lp-nav-links" aria-label="Sections">${d.nav.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join("")}</nav>
      <a class="lp-btn lp-btn--small" href="${esc(d.cta.href)}"${extAttrs(d.cta.href)}>${esc(d.cta.label)}</a>
    </div>
  </header>
  <main id="main">${main}</main>
  ${footerHtml(d)}`;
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
      <div class="lp-hero-media lp-rise" style="--i:6">
        ${shot(d.hero.desktop, { eager: true, tilt: false, sizes: "(min-width: 1200px) 1120px, 94vw" })}
      </div>
      ${marquee(d.marquee)}
    </section>

    ${d.steps ? stepsSection(d.steps) : ""}
    ${d.gamesIntro ? `<section class="lp-section lp-intro" id="${d.gamesIntro.id}" data-reveal><div class="lp-wrap">${head(d.gamesIntro.eyebrow, esc(d.gamesIntro.title), d.gamesIntro.body, true)}</div></section>` : ""}
    ${d.features.map(featureSection).join("")}
    ${d.build ? buildSection(d.build) : ""}
    ${gallerySection(d.gallery)}
    ${activitySection(d.activity)}
    ${closingSection(d.closing)}`
  );
}

function downloadPageHtml(d) {
  return shell(d, downloadPageSection(d.download, d.githubUrl));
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

// Mouse-driven touches: a soft spotlight that trails the cursor, a highlight on cards and a
// slight 3D tilt on screenshots. Only for a real pointer; touch devices and reduced motion skip it.
function initPointer(root) {
  if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const glow = root.querySelector(".lp-glow");
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let raf = 0;
  const follow = () => {
    x += (tx - x) * 0.14;
    y += (ty - y) * 0.14;
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    raf = Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5 ? requestAnimationFrame(follow) : 0;
  };
  window.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!glow.classList.contains("is-on")) {
        x = tx;
        y = ty;
        glow.classList.add("is-on");
      }
      if (!raf) raf = requestAnimationFrame(follow);
    },
    { passive: true }
  );
  document.documentElement.addEventListener("pointerleave", () => glow.classList.remove("is-on"));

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
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tilt.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
      tilt.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
      tilt.style.setProperty("--gx", `${(px * 100).toFixed(0)}%`);
      tilt.style.setProperty("--gy", `${(py * 100).toFixed(0)}%`);
      tilt.classList.add("is-tilting");
    }
  });
  root.addEventListener("pointerout", (e) => {
    const tilt = e.target.closest(".lp-tilt");
    if (!tilt || tilt.contains(e.relatedTarget)) return;
    tilt.classList.remove("is-tilting");
    tilt.style.removeProperty("--rx");
    tilt.style.removeProperty("--ry");
  });
}

function initGallery(root, items) {
  const rail = root.querySelector(".lp-rail");
  const dialog = root.querySelector(".lp-lightbox");
  const lbImg = dialog.querySelector("img");
  const lbCap = dialog.querySelector("figcaption");
  let current = 0;

  const scrollBy = (dir) =>
    rail.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  root.querySelector(".lp-rail-btn--prev").addEventListener("click", () => scrollBy(-1));
  root.querySelector(".lp-rail-btn--next").addEventListener("click", () => scrollBy(1));

  const show = (i) => {
    current = (i + items.length) % items.length;
    const it = items[current];
    lbImg.src = it.src;
    lbImg.alt = it.alt;
    lbImg.width = it.w;
    lbImg.height = it.h;
    lbCap.textContent = it.caption;
    dialog.dataset.kind = it.kind ?? "desktop";
  };

  rail.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open]");
    if (!btn) return;
    show(Number(btn.dataset.open));
    dialog.showModal();
    document.body.style.overflow = "hidden";
  });
  dialog.addEventListener("close", () => {
    document.body.style.overflow = "";
  });
  dialog.querySelector(".lp-lightbox-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".lp-lightbox-nav--prev").addEventListener("click", () => show(current - 1));
  dialog.querySelector(".lp-lightbox-nav--next").addEventListener("click", () => show(current + 1));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") e.preventDefault();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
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

function mount(root, data, html) {
  root.className = `lp lp--${data.slug}`;
  root.style.setProperty("--lp-accent", data.theme.accent);
  root.style.setProperty("--lp-accent-2", data.theme.accent2);
  root.innerHTML = html;
  initNav(root);
  initReveal(root);
  initPointer(root);
}

export function renderLandingPage(root, data) {
  mount(root, data, pageHtml(data));
  initGallery(root, data.gallery.items);
  initLiveData(root, data);
}

export function renderDownloadPage(root, data) {
  mount(root, data, downloadPageHtml(data));
  markCurrentOs(root);
  initLiveData(root, data);
}
