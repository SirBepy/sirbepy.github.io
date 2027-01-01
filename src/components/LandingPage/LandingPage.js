import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/fill";
import "./LandingPage.css";
import { fetchProjectActivity, fetchRepoActivity, formatBytes, mergeReleases, relativeTime } from "../../utils/githubActivity.js";
import { sharedFooter } from "../../data/landingPages/footer.js";
import { pickBackground, startBackground } from "./backgrounds.js";
import { initFeatureBackdrop } from "./bgcards.js";
import { glideTo, moveTo, sizeOf } from "./glide.js";
import { showCommitChart } from "./chart-rule.js";
import { activityStatus } from "./activity-status.js";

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
const popAttr = (item) => {
  if (!item?.more) return "";
  return ` data-pop="${popStore.push(item) - 1}" tabindex="0"`;
};

function picture(media, { eager = false, sizes = "100vw", className = "" } = {}) {
  return `<img class="${className}" src="${esc(media.src)}" width="${media.w}" height="${media.h}" alt="${esc(media.alt)}" sizes="${sizes}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} />`;
}

// A phone shot sits inside an Android frame with its own status bar and gesture bar, so the
// app content clears the rounded corners instead of being clipped by them. Spans only, so the
// frame is valid anywhere, including inside a button.
// A frame's thickness is a stack of dark plates behind the glass, each a few pixels further back.
// Seen at an angle they read as a solid edge (CSS hides them under reduced motion).
const depthLayers = (cls, count) =>
  `<span class="${cls}" aria-hidden="true">${Array.from({ length: count }, (_, k) => `<i style="--k:${k + 1}"></i>`).join("")}</span>`;
const device = (media, sizes) => `<span class="lp-device">
  ${depthLayers("lp-device-depth", 12)}
  <span class="lp-device-screen">
    <span class="lp-device-status" aria-hidden="true"><span>12:45</span><span class="lp-device-icons">${icon("ph-wifi-high")}${icon("ph-cell-signal-full")}${icon("ph-battery-full")}</span></span>
    ${picture(media, { sizes })}
    <span class="lp-device-home" aria-hidden="true"></span>
  </span>
</span>`;

// A desktop shot sits on a monitor: square corners, a thin bezel and a stand.
const monitor = (media, opts) => `<span class="lp-monitor">
  ${depthLayers("lp-monitor-depth", 16)}
  <span class="lp-monitor-screen">${picture(media, opts)}</span>
</span>
<span class="lp-monitor-stand" aria-hidden="true"><i></i><b></b></span>`;

// .lp-tilt never moves: it is the pointer's hit target. Only .lp-tilt-body rotates, so the
// element under the cursor cannot slide away from it (that was the jitter on leaving).
// A shot has no viewer: pressing and holding it shows the bare picture full-window (see initHoldZoom).
const shot = (media, opts = {}) => {
  const phone = opts.kind === "phone";
  const zoom = opts.zoom === false ? "" : ` data-zoom tabindex="0" role="button" aria-label="Hold to zoom: ${esc(media.alt)}"`;
  return `<div class="lp-tilt${phone ? " lp-tilt--phone" : ""}"><figure class="lp-shot lp-shot--${phone ? "phone" : "desktop"}"${zoom}><span class="lp-tilt-body">${phone ? device(media, opts.sizes) : monitor(media, opts)}</span></figure></div>`;
};

// A row of small facts under a section title: an icon and a few words, and the longer story in a
// popover on hover. Only items with `more` get the popover.
const bullets = (list = []) =>
  list.length
    ? `<ul class="lp-bullets">${list
        .map(
          (b) =>
            `<li${popAttr({ ...b, title: b.title ?? b.text })}${b.more ? ' class="lp-has-pop"' : ""}>${icon(b.icon)}<span>${esc(b.text)}</span></li>`
        )
        .join("")}</ul>`
    : "";

// A section is its title and, when there is something to point at, the icon rows. No paragraph:
// the page is about the screenshots. `lede` is only for the few sections that need a sentence.
const head = (eyebrow, title, { lede = "", bullets: list = [], center = false } = {}) => `
  <div class="lp-head${center ? " lp-head--center" : ""}">
    ${eyebrow ? `<p class="lp-eyebrow">${esc(eyebrow)}</p>` : ""}
    <h2 class="lp-h2">${title}</h2>
    ${lede ? `<p class="lp-lede">${esc(lede)}</p>` : ""}
    ${bullets(list)}
  </div>`;

// A live demo: the project's real UI, running in iframes on a faux desktop. The stage is drawn at
// a fixed design size (w x h) and scaled down to fit by initLive, so window positions are plain
// design pixels. A window with `bare: true` has no title bar (an undecorated overlay).
const TASKBAR = 40;
const taskbar = () => `<div class="lp-live-taskbar" aria-hidden="true">
  <span class="lp-live-start">${icon("ph-windows-logo")}</span>
  <span class="lp-live-search">${icon("ph-magnifying-glass")}Search</span>
  <span class="lp-live-tray">${icon("ph-wifi-high")}${icon("ph-speaker-high")}<time>9:41</time></span>
</div>`;

function liveStage(s) {
  const wins = s.windows
    .map((win) => {
      const bar = win.bare
        ? ""
        : `<div class="lp-live-bar"><i></i><i></i><i></i><span>${esc(win.title ?? "")}</span></div>`;
      return `<div class="lp-live-win${win.bare ? " is-bare" : ""}" style="left:${win.x}px;top:${win.y}px;width:${win.w}px">
        ${bar}
        <iframe src="${esc(win.src)}" title="${esc(win.label)}" loading="lazy" style="width:${win.w}px;height:${win.h}px" allow="clipboard-write"></iframe>
      </div>`;
    })
    .join("");
  return `<div class="lp-live-wrap"><div class="lp-live" data-w="${s.w}" data-h="${s.h}" style="--w:${s.w};--h:${s.h}">
    <div class="lp-live-inner" style="width:${s.w}px;height:${s.h}px"${s.taskbar ? ` data-floor="${TASKBAR}"` : ""}>${wins}${s.taskbar ? taskbar() : ""}</div>
  </div>${s.note ? `<p class="lp-live-note">${esc(s.note)}</p>` : ""}</div>`;
}

function featureMedia(f) {
  const m = f.media;
  switch (f.layout) {
    case "live":
      return liveStage(m[0]);
    case "phones":
      return `<div class="lp-phones" style="--n:${m.length}">${m.map((p, i) => `<div class="lp-phones-item" style="--i:${i}">${shot(p, { kind: "phone", sizes: "(min-width: 900px) 30vw, 80vw" })}</div>`).join("")}</div>`;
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
  const text = head(f.eyebrow, esc(f.title), { bullets: f.bullets, center: centered });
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
      ${head(s.eyebrow, esc(s.title), { center: true })}
      <ol class="lp-steps-list">
        ${s.items.map((it, i) => `<li class="lp-spot" style="--i:${i}"><span class="lp-step-icon">${icon(it.icon)}</span><span class="lp-step-n">0${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join("")}
      </ol>
      <div class="lp-pair lp-pair--center">${shot(s.media.tv, { sizes: "(min-width: 900px) 62vw, 100vw" })}<div class="lp-pair-phone">${shot(s.media.phone, { kind: "phone", sizes: "(min-width: 900px) 14vw, 28vw" })}</div></div>
    </div>
  </section>`;
}

// A code excerpt in a window frame with a copy button (see initCopy). `source` (optional) links the
// file the excerpt came from.
const codeFigure = (c) => `<figure class="lp-code" aria-label="${esc(c.caption)}">
  <figcaption><span class="lp-code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="lp-code-file">${esc(c.file)}</span>${c.source ? `<a class="lp-code-src" href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">View source ${icon("ph-arrow-up-right")}</a>` : ""}<button class="lp-code-copy" type="button" aria-label="Copy ${esc(c.file)}">${icon("ph-copy")}<span>Copy</span></button><span class="lp-sr" role="status"></span></figcaption>
  <pre><code>${esc(c.text)}</code></pre>
</figure>`;

// Every project that takes outside games shows what writing one looks like.
function buildSection(b) {
  return `<section class="lp-section lp-build${b.flip ? " is-flipped" : ""}" id="${b.id}" data-reveal>
    <div class="lp-wrap lp-split">
      <div class="lp-split-text">
        ${head(b.eyebrow, esc(b.title), { lede: b.body, bullets: b.bullets })}
        ${b.link ? `<p class="lp-build-link"><a class="lp-btn lp-btn--ghost" href="${esc(b.link.href)}"${extAttrs(b.link.href)}>${icon("ph-book-open-text")}${esc(b.link.label)}</a></p>` : ""}
      </div>
      <div class="lp-split-media">${codeFigure(b.code)}</div>
    </div>
  </section>`;
}

// A ledger of what the project stands on. Each row is a native <details>, so it opens from the
// keyboard with no script, and `name` keeps one row open at a time.
function creditsSection(c, name) {
  const row = (r) => `<details class="lp-credit" name="credits">
    <summary>
      <span class="lp-credit-icon">${icon(r.icon)}</span>
      <span class="lp-credit-main">
        <span class="lp-credit-name">${esc(r.name)}<small>by ${esc(r.by)}</small></span>
        <span class="lp-credit-line">${esc(r.line)}</span>
      </span>
      <span class="lp-credit-tags"><span class="lp-credit-tag">${esc(r.tag)}</span>${r.license ? `<span class="lp-credit-lic">${esc(r.license)}</span>` : ""}</span>
      ${icon("ph-caret-down", "lp-credit-caret")}
    </summary>
    <div class="lp-credit-body">
      <p class="lp-credit-label">${r.license ? `What ${esc(name)} did` : `How ${esc(name)} uses it`}</p>
      <ul>${r.did.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${r.note ? `<p class="lp-credit-note">${esc(r.note)}</p>` : ""}
      <p class="lp-credit-links">${r.links.map((l) => `<a class="lp-link" href="${esc(l.href)}"${extAttrs(l.href)}>${esc(l.label)}${icon("ph-arrow-up-right")}</a>`).join("")}</p>
    </div>
  </details>`;
  return `<section class="lp-section lp-credits" id="${c.id}" data-reveal>
    <div class="lp-wrap lp-credits-grid">
      ${head(c.eyebrow, esc(c.title), { lede: c.lede })}
      <div class="lp-credit-list">${c.items.map(row).join("")}</div>
    </div>
  </section>`;
}

// One section of a documentation page: a title and lede, then whatever the section carries
// (three part cards, code excerpts, a field list, numbered steps, links). Each piece is optional.
function docSection(s, i) {
  const parts = s.parts?.length
    ? `<ol class="lp-steps-list lp-steps-list--parts">${s.parts.map((p, n) => `<li class="lp-spot" style="--i:${n}"><span class="lp-step-icon">${icon(p.icon)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join("")}</ol>`
    : "";
  const code = s.code?.length ? `<div class="lp-doc-code">${s.code.map(codeFigure).join("")}</div>` : "";
  const fields = s.fields?.length
    ? `<dl class="lp-fields">${s.fields.map((f) => `<div><dt><code>${esc(f.name)}</code></dt><dd>${esc(f.text)}</dd></div>`).join("")}</dl>`
    : "";
  const steps = s.steps?.length
    ? `<ol class="lp-doc-steps">${s.steps.map((t) => `<li><span>${esc(t)}</span></li>`).join("")}</ol>`
    : "";
  const links = s.links?.length
    ? `<p class="lp-doc-links">${s.links.map((l) => `<a class="lp-btn lp-btn--ghost" href="${esc(l.href)}"${extAttrs(l.href)}>${esc(l.label)}</a>`).join("")}</p>`
    : "";
  return `<section class="lp-section lp-doc" id="${s.id}" data-reveal>
    <div class="lp-wrap lp-wrap--doc">
      ${head(s.eyebrow, esc(s.title), { lede: s.lede, center: true })}
      ${parts}${code}${fields}${steps}${links}
    </div>
  </section>`;
}

function docPageHtml(d) {
  const p = d.docPage;
  return shell(
    { ...d, nav: p.nav, cta: p.cta ?? d.cta },
    `<section class="lp-section lp-download-page lp-page-top" id="top">
      <div class="lp-wrap">
        <div class="lp-head lp-head--center lp-rise" style="--i:0">
          <p class="lp-eyebrow">${esc(p.eyebrow)}</p>
          <h1 class="lp-h1 lp-h1--page">${esc(p.title)}</h1>
          <p class="lp-lede">${esc(p.sub)}</p>
        </div>
      </div>
    </section>
    ${p.sections.map(docSection).join("")}`
  );
}

// A card with no address yet (a private project before its first release) is a disabled link: it
// turns into a real one when the live data names a file (see applyDownloads).
function downloadCards(d) {
  return `<ul class="lp-download-grid">
    ${d.items.map((it) => {
      const href = it.href ?? it.fallback;
      return `<li><a class="lp-download-card lp-spot${it.primary ? " is-primary" : ""}${href ? "" : " is-off"}"${href ? ` href="${esc(href)}"` : ' aria-disabled="true" role="link"'} data-download="${esc(it.id)}"${it.os ? ` data-os="${esc(it.os)}"` : ""}${it.href && !it.href.startsWith("/") ? ' target="_blank" rel="noopener noreferrer"' : ""}>
      ${icon(it.icon, "lp-download-icon")}
      <span class="lp-download-label">${esc(it.label)}</span>
      <span class="lp-download-detail">${esc(href ? it.detail : d.pending ?? "Not available yet")}</span>
      <span class="lp-download-badge" hidden>For this device</span>
    </a></li>`;
    }).join("")}
  </ul>`;
}

// A release of a private repo has no page to open, so its row is plain text.
const listItem = (it) => {
  const row = `<span class="lp-list-title">${esc(it.title)}</span><time datetime="${esc(it.date)}">${esc(formatDate(it.date))}</time>`;
  return `<li>${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${row}</a>` : `<span class="lp-list-row">${row}</span>`}</li>`;
};
const emptyRow = (text) => `<li class="lp-list-empty">${esc(text)}</li>`;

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
      ${githubUrl ? `<p class="lp-download-more lp-rise" style="--i:3"><a class="lp-btn lp-btn--ghost" href="${esc(githubUrl)}" target="_blank" rel="noopener noreferrer">${icon("ph-github-logo")}View on GitHub</a></p>` : ""}
    </div>
  </section>`;
}

// A one-page project (`onePage: true`) puts the same cards in a section of the home page.
function downloadHomeSection(d, githubUrl) {
  return `<section class="lp-section lp-download-page" id="get" data-reveal>
    <div class="lp-wrap">
      ${head("Download", esc(d.title), { lede: d.sub, center: true })}
      ${downloadCards(d)}
      ${githubUrl ? `<p class="lp-download-more"><a class="lp-btn lp-btn--ghost" href="${esc(githubUrl)}" target="_blank" rel="noopener noreferrer">${icon("ph-github-logo")}View on GitHub</a></p>` : ""}
    </div>
  </section>`;
}

// The latest releases sit under the activity numbers (live from GitHub, snapshot as fallback).
function releasesCard(d, githubUrl) {
  return `<div class="lp-list-card lp-spot">
    <p class="lp-chart-title">${esc(d.releasesTitle)}</p>
    <ul class="lp-list" data-activity="list">${d.releases.length ? d.releases.map(listItem).join("") : emptyRow(d.noReleases ?? "No release published yet.")}</ul>
    ${githubUrl ? `<a class="lp-link" href="${esc(githubUrl)}/releases" target="_blank" rel="noopener noreferrer">All releases and older versions ${icon("ph-arrow-up-right")}</a>` : ""}
  </div>`;
}

// The bars, the title and the axis of the commit chart. Week i starts on the Monday `weeksAgo`
// weeks before the week of `asOf`. Kept apart from the tooltip so live data can swap it in place.
function chartHtml(weekly, asOf) {
  const max = Math.max(...weekly, 1);
  const monday = new Date(asOf);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const bars = weekly
    .map((n, i) => {
      const weeksAgo = weekly.length - 1 - i;
      const start = new Date(monday);
      start.setDate(start.getDate() - weeksAgo * 7);
      const when = `Week of ${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      const count = `${n} commit${n === 1 ? "" : "s"}`;
      return `<li class="lp-bar${n === 0 ? " is-empty" : ""}" style="--h:${(n / max).toFixed(3)};--i:${i}" data-when="${when}" data-count="${count}" tabindex="0" aria-label="${when}: ${count}"></li>`;
    })
    .join("");
  return `<p class="lp-chart-title">Commits per week, last ${weekly.length} weeks</p>
          <ol class="lp-chart" aria-label="Commits per week">${bars}</ol>
          <div class="lp-chart-axis"><span>${weekly.length} weeks ago</span><span>This week</span></div>`;
}

const statusLine = (lastCommit) => {
  const status = activityStatus(lastCommit);
  if (!status) return "";
  const { stable, text } = status;
  return `<span class="lp-status-dot${stable ? " is-stable" : ""}"></span><span>${esc(text)}</span>`;
};

// With `releases` (the download page) the first row is the numbers beside the latest releases and
// the commit chart takes the full width under them; without it the chart sits beside the numbers.
// The chart card is always there (hidden when the weeks are too thin) so live data can fill it, and
// a grid with nothing beside the numbers centres them.
function activitySection(a, releases = "") {
  const show = showCommitChart(a.weekly);
  const chart = `<div class="lp-chart-card lp-spot"${show ? "" : " hidden"}><div data-chart>${chartHtml(a.weekly, `${a.asOf}T00:00:00`)}</div><div class="lp-tip" aria-hidden="true"></div></div>`;
  return `<section class="lp-section lp-activity" id="activity" data-reveal>
    <div class="lp-wrap">
      ${head("Activity", esc(a.title), { center: true })}
      <div class="lp-activity-grid${releases || show ? "" : " is-solo"}">
        <div class="lp-activity-numbers lp-spot">
          <div class="lp-big"><span class="lp-big-value" data-activity="commits">${formatNumber(a.commits)}</span><span class="lp-big-label">commits in total</span></div>
          <div class="lp-big"><span class="lp-big-value lp-big-value--text" data-activity="last">${esc(relativeTime(a.lastCommit))}</span><span class="lp-big-label">since the last commit</span></div>
          <p class="lp-status" data-activity="status">${statusLine(a.lastCommit)}</p>
          <p class="lp-source" data-activity="source"><span class="lp-dot"></span><span>Snapshot from ${esc(formatDate(a.asOf))}</span></p>
        </div>
        ${releases || chart}
      </div>
      ${releases ? `<div class="lp-activity-wide">${chart}</div>` : ""}
    </div>
  </section>`;
}

// One bare line at the very bottom: the project's links on the left, the maker's on the right,
// and the project's name once, huge and nearly invisible, cut off by the page's last edge. A phone
// lays the links over the name instead, so the name is one span per word, the longest word sets its
// size (--word) and the maker's links carry icons.
function footerHtml(d) {
  const nav = (label, links, icons) =>
    `<nav aria-label="${esc(label)}">${links.map((l) => `<a href="${esc(l.href)}"${extAttrs(l.href)}>${icons ? icon(l.icon) : ""}${esc(l.label)}</a>`).join("")}</nav>`;
  const words = d.name.split(" ");
  return `<footer class="lp-footer" style="--word:${Math.max(...words.map((w) => w.length))}">
    <div class="lp-wrap lp-footer-bar">${nav(d.name, d.footer.links)}${nav("Maker", sharedFooter.links, true)}</div>
    <p class="lp-footer-mark" aria-hidden="true">${words.map((w) => `<span>${esc(w)}</span>`).join(" ")}</p>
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
  <div class="lp-pop" id="lp-pop" role="tooltip" aria-hidden="true"></div>`;
}

function pageHtml(d) {
  return shell(
    d,
    `
    <section class="lp-hero" id="top">
      <div class="lp-wrap lp-hero-copy">
        <p class="lp-eyebrow lp-rise" style="--i:0">${esc(d.hero.eyebrow)}</p>
        <h1 class="lp-h1">${d.hero.title.map((line, i) => `<span class="lp-rise" style="--i:${i + 1}">${esc(line)}</span>`).join("")}</h1>
        ${d.hero.sub ? `<p class="lp-sub lp-rise" style="--i:3">${esc(d.hero.sub)}</p>` : ""}
        <div class="lp-actions lp-rise" style="--i:4">
          <a class="lp-btn" href="${esc(d.hero.primary.href)}"${extAttrs(d.hero.primary.href)}>${icon(d.hero.primary.icon)}${esc(d.hero.primary.label)}</a>
          ${d.hero.secondary ? `<a class="lp-btn lp-btn--ghost" href="${esc(d.hero.secondary.href)}"${d.hero.secondary.href.startsWith("#") ? "" : ' target="_blank" rel="noopener noreferrer"'}>${icon(d.hero.secondary.icon)}${esc(d.hero.secondary.label)}</a>` : ""}
        </div>
        ${d.hero.meta ? `<p class="lp-meta lp-rise" style="--i:5">${esc(d.hero.meta)}</p>` : ""}
      </div>
    </section>

    ${d.steps ? stepsSection(d.steps) : ""}
    ${d.features.map(featureSection).join("")}
    ${d.build ? buildSection(d.build) : ""}
    ${d.credits ? creditsSection(d.credits, d.name) : ""}
    ${d.onePage ? downloadHomeSection(d.download, d.githubUrl) : ""}
    ${d.onePage ? activitySection(d.activity, releasesCard(d.download, d.githubUrl)) : d.activityOnHome === false ? "" : activitySection(d.activity)}`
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

  // Where a pw x ph popover sits beside the current anchor.
  const spot = (pw, ph) => {
    const a = anchor.getBoundingClientRect();
    // A stacked icon row opens beside itself, so the rows under it stay hoverable; it falls back to
    // the other side, then to above/below, where there is no room. Rows laid side by side (centred
    // heads, a phone-width wrap) and everything else open above/below, since a side popover would
    // cover the neighbour.
    const room = window.innerWidth - 12;
    const sharesRow = [...anchor.parentElement.children].some(
      (c) => c !== anchor && Math.abs(c.getBoundingClientRect().top - a.top) < a.height / 2
    );
    const side = !anchor.closest(".lp-bullets") || sharesRow
      ? ""
      : a.right + 14 + pw <= room
        ? "right"
        : a.left - 14 - pw >= 12
          ? "left"
          : "";
    if (side) {
      const x = side === "right" ? a.right + 14 : a.left - 14 - pw;
      const y = clamp(a.top + a.height / 2 - ph / 2, 12, window.innerHeight - ph - 12);
      pop.dataset.side = side;
      return { x, y };
    }
    const left = clamp(a.left + a.width / 2 - pw / 2, 12, window.innerWidth - pw - 12);
    const above = a.bottom + 14 + ph > window.innerHeight - 12 && a.top - ph - 14 > 12;
    const top = above ? a.top - ph - 14 : a.bottom + 14;
    pop.dataset.side = above ? "above" : "below";
    return { x: left, y: Math.max(12, top) };
  };
  // Follows the anchor every frame while open.
  const follow = () => {
    if (!anchor) return;
    const { w, h } = sizeOf(pop);
    moveTo(pop, spot(w, h));
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(follow);
  };

  const content = (it) =>
    `<span class="lp-pop-head">${it.icon ? icon(it.icon) : ""}<b>${esc(it.title)}</b></span>${it.more ? `<span class="lp-pop-text">${esc(it.more)}</span>` : ""}${it.shot ? `<img src="${esc(it.shot.src)}" width="${it.shot.w}" height="${it.shot.h}" alt="" decoding="async" />` : ""}`;

  const show = (el, touch) => {
    const it = popStore[Number(el.dataset.pop)];
    if (!it) return;
    // A pending hide from the previous item (Tab moves focusout before focusin) must not close this one.
    clearTimeout(timer);
    const wasOpen = pop.classList.contains("is-open");
    const same = wasOpen && anchor === el;
    anchor?.removeAttribute("aria-describedby");
    anchor = el;
    touchOpen = touch;
    pop.setAttribute("aria-hidden", "false");
    el.setAttribute("aria-describedby", "lp-pop");
    cancelAnimationFrame(raf);
    if (!same) glideTo(pop, content(it), spot);
    follow();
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
    // Long enough to cross the gap to the next item, so the card travels there instead of reopening.
    later(hide, 220);
  });
  pop.addEventListener("pointerenter", () => clearTimeout(timer));
  pop.addEventListener("pointerleave", () => {
    if (!touchOpen) later(hide, 140);
  });

  root.addEventListener("click", (e) => {
    const el = e.target.closest("[data-pop]");
    // A mouse click does nothing extra (hover already decides), and a keyboard activation has focus showing it.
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
      else follow();
    },
    { passive: true }
  );
}

// The commit chart's tooltip: one element that slides from bar to bar under the baseline. Its height
// there never changes, so bars of different heights don't make it jump. Hover, focus and touch all
// drive it; the hovered bar stays bright while the others dim.
function initChartTip(root) {
  const card = root.querySelector(".lp-chart-card");
  const tip = card?.querySelector(".lp-tip");
  if (!tip) return;
  let hot = null;
  const off = () => {
    hot?.classList.remove("is-hot");
    hot = null;
    tip.classList.remove("is-on");
  };
  const on = (bar) => {
    if (bar === hot) return;
    hot?.classList.remove("is-hot");
    hot = bar;
    bar.classList.add("is-hot");
    const below = (w) => {
      const c = card.getBoundingClientRect();
      const b = bar.getBoundingClientRect();
      const middle = clamp(b.left + b.width / 2 - c.left, w / 2 + 8, c.width - w / 2 - 8);
      return { x: middle - w / 2, y: b.bottom - c.top + 6 };
    };
    const html = `<span class="lp-tip-when">${esc(bar.dataset.when)}</span><b class="lp-tip-count">${esc(bar.dataset.count)}</b>`;
    glideTo(tip, html, below);
    tip.classList.add("is-on");
  };
  card.addEventListener("pointerover", (e) => {
    const bar = e.target.closest(".lp-bar");
    if (bar) on(bar);
  });
  // The gaps between bars keep the tooltip up, so it travels on to the next bar.
  card.addEventListener("pointerout", (e) => {
    // A lifting finger fires this too: after a tap the tooltip stays until a tap lands elsewhere.
    if (e.pointerType === "touch") return;
    if (e.target.closest(".lp-chart") && !e.relatedTarget?.closest?.(".lp-chart")) off();
  });
  document.addEventListener("pointerdown", (e) => e.target.closest?.(".lp-bar") || off());
  // A finger that turned out to be scrolling cancels the pointer; that was not a tap.
  card.addEventListener("pointercancel", off);
  // A new width strands the tooltip's pixel position. Height alone changes as a phone's toolbar hides.
  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== width) off();
    width = window.innerWidth;
  });
  card.addEventListener("focusin", (e) => e.target.matches(".lp-bar:focus-visible") && on(e.target));
  // Tabbing on to the next bar keeps it up, so the keyboard sees the same glide.
  card.addEventListener("focusout", (e) => e.relatedTarget?.closest?.(".lp-bar") || off());
}

// Pressing and holding a screenshot lifts the bare picture to fill the window; letting go (or losing
// the pointer) puts it away. The overlay never takes the pointer, so the release always reaches the
// window. There is no viewer to open and close. Space or Enter held on a focused shot does the same.
function initHoldZoom(root) {
  const peek = document.createElement("div");
  peek.className = "lp-peek";
  peek.setAttribute("aria-hidden", "true");
  peek.innerHTML = "<img alt=\"\" decoding=\"async\" />";
  root.append(peek);
  const peekImg = peek.firstElementChild;

  let held = null;
  const hold = (el) => {
    if (held === el) return;
    drop();
    held = el;
    const src = el.querySelector(".lp-monitor-screen img, .lp-device-screen img");
    peekImg.src = src.currentSrc || src.src;
    peekImg.style.setProperty("--ar", src.width / src.height);
    el.classList.add("is-held");
    peek.classList.add("is-open");
  };
  const drop = () => {
    held?.classList.remove("is-held");
    peek.classList.remove("is-open");
    held = null;
  };

  root.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = e.target.closest("figure[data-zoom]");
    if (el) hold(el);
  });
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);
  window.addEventListener("blur", drop);
  // A long press on a phone would open the image menu; the hold is the whole gesture here.
  root.addEventListener("contextmenu", (e) => e.target.closest("figure[data-zoom]") && e.preventDefault());
  root.addEventListener("dragstart", (e) => e.target.closest("figure[data-zoom]") && e.preventDefault());

  root.addEventListener("keydown", (e) => {
    const el = e.target.closest?.("figure[data-zoom]");
    if (!el || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    hold(el);
  });
  root.addEventListener("keyup", (e) => {
    if (e.key === "Enter" || e.key === " ") drop();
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

// Network URLs only become links when they point at GitHub over https, or at this site's own download
// redirect (worker/projects.mjs) for a private project.
const safeUrl = (u) => (/^https:\/\/(github\.com|objects\.githubusercontent\.com|sirbepy\.dev\/dl)\//.test(u ?? "") ? u : null);

// `byRepo` holds the live numbers of every extra repo a project ships from (see `download.releaseRepos`).
function applyDownloads(root, data, live, byRepo = {}) {
  for (const item of data.download?.items ?? []) {
    if (!item.asset) continue;
    const card = root.querySelector(`[data-download="${item.id}"]`);
    if (!card) continue;
    const re = new RegExp(item.asset);
    for (const release of (item.repo && byRepo[item.repo]?.releases) || live.releases || []) {
      const asset = release.assets.find((a) => re.test(a.name));
      const url = asset && safeUrl(asset.url);
      if (!url) continue;
      card.href = url;
      card.classList.remove("is-off");
      card.removeAttribute("aria-disabled");
      card.removeAttribute("role");
      const version = /(\d+\.\d+\.\d+)/.exec(release.tag)?.[1];
      card.querySelector(".lp-download-detail").textContent =
        `${item.detail}${version ? ` · v${version}` : ""} · ${formatBytes(asset.size)}`;
      break;
    }
  }
}

function applyReleases(root, data, live, byRepo = {}) {
  const list = root.querySelector('[data-activity="list"]');
  if (!list) return;
  // Apps that ship from separate repos list their releases together, newest first, each labelled.
  const groups = data.download?.releaseRepos;
  const all = groups ? mergeReleases(groups.map((g) => ({ label: g.label, releases: (g.repo === data.repo ? live : byRepo[g.repo])?.releases }))) : (live.releases ?? []).slice(0, 4);
  const releases = all.map((r) => ({ title: r.name, date: r.date, url: safeUrl(r.url) }));
  if (releases.length) list.innerHTML = releases.map(listItem).join("");
  // A project that knows it has no release yet says so instead of keeping a stale row.
  else if (live.releases && !data.download?.releases?.length) list.innerHTML = emptyRow(data.download?.noReleases ?? "No release published yet.");
}

// A grid with nothing beside the numbers centres them.
function syncActivityLayout(root) {
  const grid = root.querySelector(".lp-activity-grid");
  grid?.classList.toggle("is-solo", !grid.querySelector(":scope > :not(.lp-activity-numbers):not([hidden])"));
}

function applyActivity(root, data, live) {
  const set = (key, text) => {
    const el = root.querySelector(`[data-activity="${key}"]`);
    if (el) el.textContent = text;
  };
  if (live.commits) set("commits", formatNumber(live.commits));
  if (live.lastCommit) {
    set("last", relativeTime(live.lastCommit));
    const status = root.querySelector('[data-activity="status"]');
    if (status) status.innerHTML = statusLine(live.lastCommit);
  }
  // The chart card keeps its tooltip and listeners; only the bars are swapped.
  const card = root.querySelector(".lp-chart-card");
  if (card && live.weekly?.length && live.weekly.every(Number.isFinite)) {
    card.querySelector("[data-chart]").innerHTML = chartHtml(live.weekly, new Date());
    card.hidden = !showCommitChart(live.weekly);
    syncActivityLayout(root);
  }

  const source = root.querySelector('[data-activity="source"]');
  if (!source) return;
  source.classList.add("is-live");
  source.lastElementChild.textContent = "Live from GitHub";
}

async function initLiveData(root, data) {
  try {
    // A private project has no repo to ask: its numbers come from the site's Worker by key.
    const live = data.repo ? await fetchRepoActivity(data.repo, data.branch) : await fetchProjectActivity(data.liveSlug);
    if (!Object.keys(live).length) return;
    // A project that ships from more than one repo names the others in `download.releaseRepos`.
    const byRepo = {};
    await Promise.all(
      (data.download?.releaseRepos ?? [])
        .filter((g) => g.repo !== data.repo)
        .map(async (g) => {
          byRepo[g.repo] = await fetchRepoActivity(g.repo, g.branch ?? "main").catch(() => ({}));
        })
    );
    // Independent guards: a failure in one block must not cost the other its live data.
    for (const apply of [applyDownloads, applyReleases, applyActivity]) {
      try {
        apply(root, data, live, byRepo);
      } catch {
        /* the snapshot already on the page stays */
      }
    }
  } catch {
    /* the snapshot already on the page stays */
  }
}

// Copies a code block exactly as written. Where the clipboard is refused, the code is left selected
// so it can still be copied by hand.
function initCopy(root) {
  root.querySelectorAll(".lp-code-copy").forEach((button) => {
    const [mark, label] = button.children;
    // A button's children are not announced, so the result is spoken from a node beside it.
    const status = button.parentElement.querySelector('[role="status"]');
    let timer = 0;
    const say = (text, glyph) => {
      label.textContent = text;
      status.textContent = text === "Copy" ? "" : text;
      mark.className = `ph ${glyph}`;
      button.classList.toggle("is-done", text !== "Copy");
    };
    button.addEventListener("click", async () => {
      const code = button.closest(".lp-code").querySelector("pre code");
      let copied = true;
      try {
        await navigator.clipboard.writeText(code.textContent);
      } catch {
        window.getSelection().selectAllChildren(code);
        copied = document.execCommand("copy");
      }
      say(copied ? "Copied" : "Selected", copied ? "ph-check" : "ph-selection");
      clearTimeout(timer);
      timer = setTimeout(() => say("Copy", "ph-copy"), 1600);
    });
  });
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
  if (!prefersReducedMotion()) startBackground(root.querySelector(".lp-bg-canvas"), data.theme, pickBackground(data.background));
  initPopovers(root);
  initHoldZoom(root);
  initChartTip(root);
  initCopy(root);
  initFeatureBackdrop(root, data);
  initLive(root);
}

// Scales each live stage from its design size to exactly the width it has, so the taskbar and desktop fill it.
function initLive(root) {
  for (const stage of root.querySelectorAll(".lp-live")) {
    const w = Number(stage.dataset.w);
    const fit = () => stage.style.setProperty("--s", (stage.clientWidth / w).toFixed(4));
    new ResizeObserver(fit).observe(stage);
    fit();
  }

  const front = (win) => {
    for (const w of root.querySelectorAll(".lp-live-win")) w.style.zIndex = w === win ? "2" : "1";
  };

  // A drag is the pointer's TOTAL travel since the press, applied to where the window started. Adding
  // per-event deltas to offsetLeft (an integer) drifted and lagged behind a fast pointer.
  let drag = null;
  // `shield` turns the frames' own pointer handling off for a title-bar drag (the bar has pointer
  // capture); an app window dragged from inside its frame needs the frame to keep receiving moves.
  const startDrag = (win, shield = false) => {
    front(win);
    drag = { win, x: win.offsetLeft, y: win.offsetTop };
    if (shield) win.closest(".lp-live").classList.add("is-dragging");
  };
  const dragTo = (dx, dy) => {
    if (!drag) return;
    const { win } = drag;
    const stage = win.closest(".lp-live");
    const s = Number(getComputedStyle(stage).getPropertyValue("--s")) || 1;
    const inner = win.parentElement;
    const floor = Number(inner.dataset.floor) || 0; // the taskbar's height: windows stay above it
    win.style.left = `${clamp(drag.x + dx / s, 0, inner.offsetWidth - win.offsetWidth)}px`;
    win.style.top = `${clamp(drag.y + dy / s, 0, inner.offsetHeight - floor - win.offsetHeight)}px`;
  };
  const endDrag = () => {
    drag?.win.closest(".lp-live").classList.remove("is-dragging");
    drag = null;
  };

  // Title bars drag their window.
  root.addEventListener("pointerdown", (e) => {
    const bar = e.target.closest?.(".lp-live-bar");
    if (!bar) return;
    startDrag(bar.parentElement, true);
    bar.setPointerCapture(e.pointerId);
    const x = e.clientX;
    const y = e.clientY;
    const move = (m) => dragTo(m.clientX - x, m.clientY - y);
    const up = () => {
      endDrag();
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  });

  // An undecorated app window has no bar: its own page drags it by posting the pointer's travel up
  // (the demo's stand-in for the OS drag region), and a press anywhere in it brings it forward.
  window.addEventListener("message", (e) => {
    if (e.data?.lpDrag === undefined) return;
    const frame = [...root.querySelectorAll(".lp-live-win iframe")].find((f) => f.contentWindow === e.source);
    if (!frame) return;
    const win = frame.parentElement;
    if (e.data.lpDrag === "front") front(win);
    else if (e.data.lpDrag === "start") startDrag(win);
    else if (e.data.lpDrag === "move") dragTo(e.data.dx, e.data.dy);
    else if (e.data.lpDrag === "end") endDrag();
  });
}

export function renderLandingPage(root, data) {
  mount(root, data, pageHtml);
  // A private repo has no `repo` (the API would answer 404) and is read through `liveSlug` instead.
  if (data.repo || data.liveSlug) initLiveData(root, data);
}

export function renderDocPage(root, data) {
  mount(root, data, docPageHtml);
}

export function renderDownloadPage(root, data) {
  mount(root, data, downloadPageHtml);
  markCurrentOs(root);
  if (data.repo || data.liveSlug) initLiveData(root, data);
}
