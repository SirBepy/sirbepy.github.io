import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/fill";
import "./LandingPage.css";
import { fetchRepoActivity, formatBytes, relativeTime } from "../../utils/githubActivity.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const formatNumber = (n) => Math.round(n).toLocaleString("en-US");
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const icon = (name, extra = "") => `<i class="ph ${name} ${extra}" aria-hidden="true"></i>`;

function picture(media, { eager = false, sizes = "100vw", className = "" } = {}) {
  return `<img class="${className}" src="${esc(media.src)}" width="${media.w}" height="${media.h}" alt="${esc(media.alt)}" sizes="${sizes}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`;
}

const shot = (media, opts = {}) =>
  `<figure class="lp-shot lp-shot--${opts.kind ?? "desktop"}">${picture(media, opts)}</figure>`;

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
        ${s.items.map((it, i) => `<li style="--i:${i}"><span class="lp-step-icon">${icon(it.icon)}</span><span class="lp-step-n">0${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join("")}
      </ol>
      <div class="lp-pair lp-pair--center">${shot(s.media.tv, { sizes: "(min-width: 900px) 62vw, 100vw" })}<div class="lp-pair-phone">${shot(s.media.phone, { kind: "phone", sizes: "(min-width: 900px) 14vw, 28vw" })}</div></div>
    </div>
  </section>`;
}

function moreSection(m) {
  return `<section class="lp-section lp-more" data-reveal>
    <div class="lp-wrap">
      ${head("", esc(m.title), "", true)}
      <ul class="lp-more-grid">
        ${m.items.map((it, i) => `<li class="lp-card" style="--i:${i}">${icon(it.icon, "lp-card-icon")}<h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join("")}
      </ul>
    </div>
  </section>`;
}

function gallerySection(g) {
  return `<section class="lp-section lp-gallery" id="gallery" data-reveal>
    <div class="lp-wrap">${head("Gallery", esc(g.title), g.note, true)}</div>
    <div class="lp-rail-wrap">
      <div class="lp-rail" tabindex="0" aria-label="Screenshots">
        ${g.items.map((it, i) => `<button class="lp-rail-item lp-rail-item--${it.kind ?? "desktop"}" type="button" data-open="${i}">
          <span class="lp-rail-frame">${picture(it, { sizes: it.kind === "phone" ? "240px" : "560px" })}</span>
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

function downloadSection(d) {
  return `<section class="lp-section lp-download" id="${d.id ?? "download"}" data-reveal>
    <div class="lp-wrap">
      ${head("", esc(d.title), d.sub, true)}
      <ul class="lp-download-grid">
        ${d.items.map((it) => `<li><a class="lp-download-card${it.primary ? " is-primary" : ""}" href="${esc(it.href ?? it.fallback)}" data-download="${esc(it.id)}"${it.os ? ` data-os="${esc(it.os)}"` : ""}${it.href && !it.href.startsWith("/") ? ' target="_blank" rel="noopener noreferrer"' : ""}>
          ${icon(it.icon, "lp-download-icon")}
          <span class="lp-download-label">${esc(it.label)}</span>
          <span class="lp-download-detail" data-detail="${esc(it.detail)}">${esc(it.detail)}</span>
          <span class="lp-download-badge" hidden>For this device</span>
        </a></li>`).join("")}
      </ul>
      ${d.releasesUrl ? `<p class="lp-fineprint"><a href="${esc(d.releasesUrl)}" target="_blank" rel="noopener noreferrer">All releases and older versions</a></p>` : ""}
    </div>
  </section>`;
}

function activitySection(a, githubUrl) {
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
        <div class="lp-activity-numbers">
          <div class="lp-big"><span class="lp-big-value" data-activity="commits">${formatNumber(a.commits)}</span><span class="lp-big-label">commits in total</span></div>
          <div class="lp-big"><span class="lp-big-value lp-big-value--text" data-activity="last">${esc(relativeTime(a.lastCommit))}</span><span class="lp-big-label">since the last commit</span></div>
          <div class="lp-big"><span class="lp-big-value lp-big-value--text">${esc(new Date(a.since).toLocaleDateString("en", { month: "short", year: "numeric" }))}</span><span class="lp-big-label">first commit</span></div>
          <p class="lp-source" data-activity="source"><span class="lp-dot"></span><span>Snapshot from ${esc(formatDate(a.asOf))}</span></p>
        </div>
        <div class="lp-chart-card">
          <p class="lp-chart-title">Commits per week, last ${a.weekly.length} weeks</p>
          <ol class="lp-chart" aria-label="Commits per week">${bars}</ol>
          <div class="lp-chart-axis"><span>${a.weekly.length} weeks ago</span><span>This week</span></div>
        </div>
        <div class="lp-list-card">
          <p class="lp-chart-title">${esc(a.listTitle)}</p>
          <ul class="lp-list" data-activity="list">${a.list.map(listItem).join("")}</ul>
          <a class="lp-link" href="${esc(githubUrl)}" target="_blank" rel="noopener noreferrer">See everything on GitHub ${icon("ph-arrow-up-right")}</a>
        </div>
      </div>
    </div>
  </section>`;
}

const listItem = (it) =>
  `<li><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer"><span class="lp-list-title">${esc(it.title)}</span><time datetime="${esc(it.date)}">${esc(formatDate(it.date))}</time></a></li>`;

function statValue(s) {
  if (s.text !== undefined) return esc(s.text);
  return formatNumber(s.value);
}

function pageHtml(d) {
  return `
  <a class="lp-skip" href="#main">Skip to content</a>
  <header class="lp-nav">
    <div class="lp-nav-inner">
      <a class="lp-brand" href="#top" aria-label="${esc(d.name)}, back to top">${esc(d.name)}</a>
      <nav class="lp-nav-links" aria-label="Sections">${d.nav.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join("")}</nav>
      <a class="lp-btn lp-btn--small" href="${esc(d.cta.href)}"${d.cta.href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${esc(d.cta.label)}</a>
    </div>
  </header>
  <main id="main">
    <section class="lp-hero" id="top">
      <div class="lp-wrap lp-hero-copy">
        <p class="lp-eyebrow lp-rise" style="--i:0">${esc(d.hero.eyebrow)}</p>
        <h1 class="lp-h1">${d.hero.title.map((line, i) => `<span class="lp-rise" style="--i:${i + 1}">${esc(line)}</span>`).join("")}</h1>
        <p class="lp-sub lp-rise" style="--i:3">${esc(d.hero.sub)}</p>
        <div class="lp-actions lp-rise" style="--i:4">
          <a class="lp-btn" href="${esc(d.hero.primary.href)}"${d.hero.primary.href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${icon(d.hero.primary.icon)}${esc(d.hero.primary.label)}</a>
          <a class="lp-btn lp-btn--ghost" href="${esc(d.hero.secondary.href)}" target="_blank" rel="noopener noreferrer">${icon(d.hero.secondary.icon)}${esc(d.hero.secondary.label)}</a>
        </div>
        <p class="lp-meta lp-rise" style="--i:5">${esc(d.hero.meta)}</p>
      </div>
      <div class="lp-hero-media lp-rise" style="--i:6">
        ${shot(d.hero.desktop, { eager: true, sizes: "(min-width: 1200px) 1120px, 94vw" })}
        <div class="lp-hero-phone">${shot(d.hero.phone, { kind: "phone", eager: true, sizes: "(min-width: 900px) 15vw, 26vw" })}</div>
      </div>
    </section>

    <section class="lp-stats" aria-label="At a glance">
      <ul class="lp-wrap lp-stats-list">
        ${d.stats.map((s) => `<li><span class="lp-stat-value" data-stat="${esc(s.id)}"${s.value !== undefined ? ` data-count="${s.value}"` : ""}>${statValue(s)}</span><span class="lp-stat-label">${esc(s.label)}</span></li>`).join("")}
      </ul>
    </section>

    ${d.steps ? stepsSection(d.steps) : ""}
    ${d.gamesIntro ? `<section class="lp-section lp-intro" id="${d.gamesIntro.id}" data-reveal><div class="lp-wrap">${head(d.gamesIntro.eyebrow, esc(d.gamesIntro.title), d.gamesIntro.body, true)}</div></section>` : ""}
    ${d.features.map(featureSection).join("")}
    ${moreSection(d.more)}
    ${gallerySection(d.gallery)}
    ${downloadSection(d.download)}
    ${activitySection(d.activity, d.githubUrl)}
  </main>
  <footer class="lp-footer">
    <div class="lp-wrap lp-footer-inner">
      <p>${esc(d.footer.line)}</p>
      <nav aria-label="Footer">${d.footer.links.map((l) => `<a href="${esc(l.href)}"${l.href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${esc(l.label)}</a>`).join("")}</nav>
    </div>
  </footer>`;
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

function initReveal(root) {
  const items = [...root.querySelectorAll("[data-reveal]")];
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => io.observe(el));
}

function countUp(el, to) {
  if (prefersReducedMotion()) return;
  const start = performance.now();
  const duration = 1100;
  // Critically damped ease-out: fast response, no overshoot.
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  const tick = (now) => {
    // Live GitHub data may land mid-animation and must not be overwritten.
    if (el.dataset.live) return;
    const t = Math.min(1, (now - start) / duration);
    el.textContent = formatNumber(to * ease(t));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initCounters(root) {
  const els = [...root.querySelectorAll("[data-count]")];
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      io.unobserve(el);
      if (el.dataset.live) continue;
      countUp(el, Number(el.dataset.count));
    }
  });
  els.forEach((el) => io.observe(el));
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
  for (const item of data.download.items) {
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

function applyActivity(root, data, live) {
  const set = (key, text) => {
    const el = root.querySelector(`[data-activity="${key}"]`);
    if (el) el.textContent = text;
  };
  if (live.commits) {
    set("commits", formatNumber(live.commits));
    const stat = root.querySelector('[data-stat="commits"]');
    if (stat) {
      stat.dataset.live = "1";
      stat.textContent = formatNumber(live.commits);
    }
  }
  if (live.lastCommit) set("last", relativeTime(live.lastCommit));

  const version = /(\d+\.\d+\.\d+)/.exec(live.releases?.[0]?.tag ?? "")?.[1];
  const versionStat = root.querySelector('[data-stat="version"]');
  if (version && versionStat) versionStat.textContent = version;

  const list =
    data.activity.listFrom === "releases"
      ? (live.releases ?? []).slice(0, 4).map((r) => ({ title: r.name, date: r.date, url: safeUrl(r.url) }))
      : (live.recentCommits ?? []).slice(0, 4).map((c) => ({ title: c.title, date: c.date, url: safeUrl(c.url) }));
  if (list.length && list.every((it) => it.url)) root.querySelector('[data-activity="list"]').innerHTML = list.map(listItem).join("");

  const source = root.querySelector('[data-activity="source"]');
  source.classList.add("is-live");
  source.lastElementChild.textContent = "Live from GitHub";
}

async function initLiveData(root, data) {
  try {
    const live = await fetchRepoActivity(data.repo, data.branch);
    if (!Object.keys(live).length) return;
    // Independent guards: a failure in one block must not cost the other its live data.
    for (const apply of [applyDownloads, applyActivity]) {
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

export function renderLandingPage(root, data) {
  root.className = `lp lp--${data.slug}`;
  root.style.setProperty("--lp-accent", data.theme.accent);
  root.style.setProperty("--lp-accent-2", data.theme.accent2);
  root.innerHTML = pageHtml(data);

  initNav(root);
  initReveal(root);
  initCounters(root);
  initGallery(root, data.gallery.items);
  markCurrentOs(root);
  initLiveData(root, data);
}
