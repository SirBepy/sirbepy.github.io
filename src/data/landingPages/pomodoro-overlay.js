// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688). This app has no phone UI.
const img = (file, alt) => ({ src: `/images/pomodoro-overlay/${file}.webp`, w: 2400, h: 1350, alt });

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
    { label: "Overlay", href: "#overlay" },
    { label: "Stats", href: "#stats" },
    { label: "Modes", href: "#modes" },
    { label: "Activity", href: `${DOWNLOAD}#activity` },
  ],
  cta: { label: "Download", href: DOWNLOAD },
  downloadPage: {
    nav: [
      { label: "Overlay", href: "/pomodoro-overlay/#overlay" },
      { label: "Stats", href: "/pomodoro-overlay/#stats" },
      { label: "Modes", href: "/pomodoro-overlay/#modes" },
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
      id: "overlay",
      eyebrow: "Overlay",
      title: "Always in view, never in the way.",
      bullets: [
        { icon: "ph-push-pin", text: "Always on top", more: "A small overlay you can drag and resize. It snaps to a corner of the screen." },
        { icon: "ph-brain", text: "Focus, break, stopwatch", more: "Focus, Short Break and Long Break phases, with a stopwatch tab when you do not want a countdown." },
        { icon: "ph-fast-forward", text: "Starts the next phase for you", more: "Auto-start work and break phases, or turn it off and press START yourself." },
      ],
      layout: "wide",
      media: [img("overlay", "The overlay at full size on a red focus phase: phase tabs, a 25:00 countdown and a START button")],
    },
    {
      id: "stats",
      eyebrow: "Stats",
      title: "See where the day went.",
      bullets: [
        { icon: "ph-chart-bar", text: "Focus per day", more: "A week of focus time as bars, with the total and the daily average." },
        { icon: "ph-waveform", text: "The rhythm of a day", more: "Focus and breaks laid out along the day, so gaps and long runs stand out." },
        { icon: "ph-list-bullets", text: "Every session listed", more: "Latest sessions with start and end times and how long each ran." },
      ],
      layout: "split",
      media: [img("dashboard", "The dashboard with a week of focus bars, 1h 40m focused today, breaks and idle time, a day rhythm strip and the latest sessions")],
    },
    {
      id: "modes",
      eyebrow: "Modes",
      title: "One switch for the whole mood.",
      bullets: [
        { icon: "ph-moon-stars", text: "Work, Sleep, Gaming", more: "Switch from the tray or Settings. Sleep can run on a daily schedule." },
        { icon: "ph-bell-slash", text: "Do Not Disturb per mode", more: "Each mode sets Windows Do Not Disturb on its own, and Sleep and Gaming can close a list of apps." },
        { icon: "ph-coffee", text: "A break screen with snooze", more: "Breaks can take over the screen, with a snooze when you need five more minutes." },
      ],
      layout: "split",
      flip: true,
      media: [img("settings-modes", "The Modes settings page with the current mode, sleep schedule and per-mode Do Not Disturb toggles")],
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
