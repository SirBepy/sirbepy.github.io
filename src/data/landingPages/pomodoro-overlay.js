const REPO = "SirBepy/pomodoro-overlay";
const DOWNLOAD = "/pomodoro-overlay/download/";

export const pomodoroOverlay = {
  slug: "pomodoro-overlay",
  name: "Pomodoro Overlay",
  icon: "/images/pomodoro-overlay/favicon.png",
  // Taken from the app's own focus red and break teal, which the screenshots show.
  theme: { accent: "#e0605a", accent2: "#3a878a" },
  // Slow waves for a timer. Conductor has constellation, Hubbub bubbles.
  background: "waves",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Try it", href: "#try" },
    { label: "Activity", href: `${DOWNLOAD}#activity` },
  ],
  cta: { label: "Download", href: DOWNLOAD },
  downloadPage: {
    nav: [
      { label: "Try it", href: "/pomodoro-overlay/#try" },
      { label: "Activity", href: "#activity" },
    ],
    cta: { label: "Download", href: "#get" },
  },
  activityOnHome: false,

  hero: {
    eyebrow: "A Pomodoro timer for Windows",
    title: ["A timer that stays on top.", "And out of your way."],
    primary: { label: "Download", href: DOWNLOAD, icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows",
  },

  features: [
    {
      id: "try",
      eyebrow: "Try it",
      title: "Small enough to forget it is there.",
      bullets: [
        { icon: "ph-push-pin", text: "Always on top, tucked in a corner", more: "A small overlay you can drag and resize. It snaps to a corner of the screen and stays above your work." },
        { icon: "ph-chart-bar", text: "Where the day went", more: "A week of focus time as bars, the rhythm of today and every session listed with how long it ran." },
        { icon: "ph-moon-stars", text: "Work, Sleep, Gaming", more: "Switch from the tray or Settings. Each mode sets Windows Do Not Disturb on its own, and Sleep can run on a daily schedule." },
      ],
      layout: "live",
      // This is the real app running in the page with invented data: press START, switch tabs, open the
      // dashboard's gear for Settings and Modes.
      media: [
        {
          w: 1000,
          h: 620,
          windows: [
            { src: "/demos/pomodoro-overlay/index.html", label: "The Pomodoro Overlay timer", w: 260, h: 180, x: 28, y: 28, bare: true },
            { src: "/demos/pomodoro-overlay/settings.html#dashboard", label: "The Pomodoro Overlay dashboard and settings", title: "Pomodoro Overlay", w: 620, h: 520, x: 340, y: 44 },
          ],
        },
      ],
    },
  ],

  // A snapshot taken on 2026-12-03 from the GitHub API and `git log origin/main`.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-03",
    commits: 348,
    lastCommit: "2026-11-14T17:15:16Z",
    since: "2026-04-29",
    weekly: [11, 10, 0, 0, 6, 10, 0, 1, 1, 0, 0, 0, 3, 0, 0, 0, 4, 4, 0, 0, 0, 0, 18, 0, 0, 0],
  },

  download: {
    title: "Get Pomodoro Overlay.",
    sub: "Free. Updates arrive inside the app.",
    items: [
      {
        id: "windows",
        icon: "ph-windows-logo",
        label: "Windows",
        detail: "64-bit installer",
        asset: "windows_x64-setup\\.exe$",
        fallback: `https://github.com/${REPO}/releases/latest`,
        os: "Win",
      },
    ],
    releasesTitle: "Latest releases",
    releases: [
      { title: "Pomodoro Overlay v0.3.36", date: "2026-11-14T17:24:17Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.3.36` },
      { title: "Pomodoro Overlay v0.3.35", date: "2026-09-30T15:50:51Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.3.35` },
      { title: "Pomodoro Overlay v0.3.34", date: "2026-09-02T15:05:16Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.3.34` },
      { title: "Pomodoro Overlay v0.3.33", date: "2026-08-05T14:12:19Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.3.33` },
    ],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
    ],
  },
};
