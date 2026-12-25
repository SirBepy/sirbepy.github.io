// Copy this file to <slug>.js and fill it in. Nothing imports it, so it never ships.
// Every landing page follows this one shape; the shared LandingPage component renders it.
//
// Images: the site has exactly two formats, desktop (16:9, 2400x1350) and phone (780x1688).
// `python _tools/landing/refresh.py <slug> <site root>` converts the shots the helpers below name.
const img = (file, alt) => ({ src: `/images/__SLUG__/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/__SLUG__/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "OWNER/REPO";

export const template = {
  slug: "__SLUG__",
  name: "Project name",
  icon: "/images/__SLUG__/favicon.png",
  // Both colours come from the app icon (and the app's own theme in the screenshots).
  theme: { accent: "#ff8800", accent2: "#cc5500" },
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Features", href: "#first-feature-id" },
    { label: "Activity", href: "#activity" },
  ],
  // A project with installers points at its download page; a web project at the live app.
  cta: { label: "Download", href: "/__SLUG__/download/" },

  hero: {
    eyebrow: "Free and open source", // never repeats the headline
    title: ["Line one in white.", "Line two in the accent."],
    sub: "One sentence that does not repeat the headline.", // optional: leave it out rather than pad
    primary: { label: "Download", href: "/__SLUG__/download/", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows, macOS and Android",
    // Nothing sits behind the headline: no backdrop image, no logo. The hero fills the first screen.
  },

  // A project with a download page keeps its activity there (activity, then the latest releases)
  // and says so here; the home page then has no activity section and nav links to the download page.
  // activityOnHome: false,
  // downloadPage: { nav: [{ label: "Features", href: "/__SLUG__/#first-feature-id" }, { label: "Activity", href: "#activity" }], cta: { label: "Download", href: "#get" } },

  // Ambient canvas behind the page. Pick one the other projects do not use (see BACKGROUNDS in
  // components/LandingPage/backgrounds.js: constellation | bubbles | embers | waves | grid | orbs | voice | counts | snow).
  // Add ?bg=<name> to a page's URL to preview one. From Dec 11 to Jan 8 every page shows snow.
  background: "embers",

  // OPTIONAL. Feature cards that drift as a faint background behind the hero (desktop only, scrolls
  // away with the hero): `text` is a few words on the card, `more` the longer story in the card that
  // opens on click. Keep it to the features worth a card: it is not a changelog. Leave it out and the
  // hero is just the headline.
  marquee: [
    { icon: "ph-gauge", title: "Feature", text: "A few words", more: "One or two sentences.", shot: img("some-shot", "alt") },
  ],

  // A section is its title, optional icon rows and the picture. Each row is an icon and a few words
  // that stay visible; `more` is the longer story in a popover on hover. No paragraph of body text.
  // Zigzag: alternate `flip` on text+picture layouts so the text switches sides down the page.
  // layout: wide (one big shot) | split (text + shot, `flip` swaps sides) | duo (two shots)
  //         | pair (desktop + phone overlapped, `flip` swaps sides) | stack (text + two overlapping shots)
  //         | phones (a row of phone frames)
  // Every block on this page is optional: a project may use a different mix (a chart or a table of
  // numbers is a new component in LandingPage.js, not a screenshot).
  features: [
    {
      id: "first-feature-id",
      eyebrow: "Eyebrow",
      title: "A claim, not a label.",
      bullets: [{ icon: "ph-swap", text: "Short line.", more: "The longer explanation." }],
      layout: "split",
      flip: false,
      media: [img("some-shot", "alt")],
    },
  ],

  // Only for a project other people extend (an SDK, a plugin API). `link` goes to its own page:
  // build: { id, flip, eyebrow, title, body, link: { label, href: "/__SLUG__/sdk/" }, code: { file, caption, text } },
  // and that page is a `docPage` below, with its own hubbub/sdk/index.html-style entry in vite.config.js
  // and a src/pages/<slug>-sdk.js that calls renderDocPage (see hubbub.js).
  // docPage: { nav, cta, eyebrow, title, sub, sections: [{ id, eyebrow, title, lede, parts, code: [{ file, caption, source, text }], fields: [{ name, text }], steps: [string], links }] },

  // A snapshot from the GitHub API and `git log`; the page swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "YYYY-MM-DD",
    commits: 0,
    lastCommit: "YYYY-MM-DDTHH:MM:SSZ",
    since: "YYYY-MM-DD",
    weekly: [], // 26 numbers, oldest first
  },

  // Only the download page (/<slug>/download/) reads this block.
  // download: { title, sub, items: [{ id, icon, label, detail, asset: "regex", fallback, os }], releasesTitle, releases: [{ title, date, url }] },

  // Joined with the shared "Made by" block from footer.js. Same order on every project: Source first,
  // then Releases (or Play for a web app), then Privacy if there is one, then anything else.
  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
    ],
  },
};
