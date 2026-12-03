const REPO = "SirBepy/pomodoro-overlay";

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
    { label: "Overlay", href: "#overlay" },
    { label: "Dashboard", href: "#dashboard" },
    { label: "Download", href: "#get" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: "#get" },
  // A small app: the download cards and the activity sit on this page, there is no second page.
  onePage: true,

  hero: {
    eyebrow: "A Pomodoro timer for Windows",
    title: ["A timer that stays on top.", "And out of your way."],
    primary: { label: "Download", href: "#get", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows",
  },

  features: [
    {
      id: "overlay",
      eyebrow: "Overlay",
      title: "Small enough to forget it is there.",
      bullets: [
        { icon: "ph-push-pin", text: "Always on top, tucked in a corner", more: "A small overlay you can drag and resize. It snaps to a corner of the screen and stays above your work." },
        { icon: "ph-eye-slash", text: "Vanishes when you point at it", more: "While a timer runs it fades back and disappears under the pointer, so it never blocks what is behind it. Hold Alt to grab it." },
        { icon: "ph-brain", text: "Focus, break, stopwatch", more: "Focus, Short Break and Long Break phases, plus a stopwatch tab for when you do not want a countdown." },
      ],
      layout: "live",
      // The real app running in the page with invented data. Press START, then point at it, then hold Alt.
      media: [
        {
          w: 560,
          h: 340,
          taskbar: true,
          note: "Press START, point at it, hold Alt to drag it.",
          windows: [{ src: "/demos/pomodoro-overlay/index.html", label: "The Pomodoro Overlay timer", w: 260, h: 180, x: 24, y: 24, bare: true }],
        },
      ],
    },
    {
      id: "dashboard",
      eyebrow: "Dashboard",
      title: "See where the day went.",
      bullets: [
        { icon: "ph-chart-bar", text: "Focus per day", more: "A week of focus time as bars, with the total and the daily average." },
        { icon: "ph-moon-stars", text: "Work, Sleep, Gaming modes", more: "Switch from the tray or Settings. Each mode sets Windows Do Not Disturb on its own, and Sleep can run on a daily schedule." },
        { icon: "ph-list-bullets", text: "Every session listed", more: "The rhythm of today and every session with when it started and how long it ran." },
      ],
      layout: "live",
      flip: true,
      media: [
        {
          w: 560,
          h: 600,
          note: "Open the gear for Settings and Modes.",
          windows: [{ src: "/demos/pomodoro-overlay/settings.html#dashboard", label: "The Pomodoro Overlay dashboard and settings", title: "Pomodoro Overlay", w: 500, h: 520, x: 30, y: 24 }],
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
