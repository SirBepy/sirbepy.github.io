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
    sub: "One sentence that does not repeat the headline.",
    primary: { label: "Download", href: "/__SLUG__/download/", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows, macOS and Android",
    // Shown very faint behind the headline.
    desktop: img("hero-shot", "What the shot shows"),
  },

  // The conveyor under the hero: `text` is a few words on the card, `more` the longer story in its
  // popover (hover, focus or click). `shot` is optional and shows inside the popover.
  marquee: [
    { icon: "ph-gauge", title: "Feature", text: "A few words", more: "One or two sentences.", shot: img("some-shot", "alt") },
  ],

  // layout: wide (one big shot) | split (text + shot, `flip` swaps sides) | duo (two shots)
  //         | pair (desktop + phone overlapped) | phones (a row of phone frames)
  // `extra` shots are not shown but join this section's lightbox. `bullets` are optional, at most one,
  // and `more` makes the bullet open the same popover as a marquee card.
  features: [
    {
      id: "first-feature-id",
      eyebrow: "Eyebrow",
      title: "A claim, not a label.",
      body: "One sentence.",
      bullets: [{ icon: "ph-swap", text: "Short line.", more: "The longer explanation." }],
      layout: "split",
      flip: false,
      media: [img("some-shot", "alt")],
      extra: [],
    },
  ],

  // Only for a project other people extend (an SDK, a plugin API).
  // build: { id, eyebrow, title, body, link: { label, href }, code: { file, caption, text } },

  // Only for a project whose features are a list of things to pick from (Hubbub's games).
  // gamesIntro: { id, eyebrow, title, body },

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

  // Joined with the shared "Made by" block from footer.js.
  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
    ],
  },
};
