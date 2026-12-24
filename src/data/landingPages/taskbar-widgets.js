const img = (file, alt) => ({ src: `/images/taskbar-widgets/${file}.webp`, w: 2400, h: 1350, alt });

const REPO = "SirBepy/windows_taskbar_widgets";

export const taskbarWidgets = {
  slug: "taskbar-widgets",
  name: "Taskbar Widgets",
  icon: "/images/taskbar-widgets/favicon.png",
  // The teal of the README's accent and the violet of the Work account ring in the shots.
  theme: { accent: "#63dac7", accent2: "#9d7dfc" },
  background: "orbs",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Taskbar", href: "#taskbar" },
    { label: "Claude usage", href: "#usage" },
    { label: "Download", href: "#get" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: "#get" },
  onePage: true,

  hero: {
    eyebrow: "Live widgets for Windows 11",
    title: ["Your taskbar has room.", "Put it to work."],
    primary: { label: "Download", href: "#get", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows 11",
  },

  features: [
    {
      id: "taskbar",
      eyebrow: "Widgets",
      title: "Stats, music and a timer, always in view.",
      bullets: [
        { icon: "ph-cpu", text: "CPU, RAM, GPU and disk", more: "Load, plus temperature when your PC reports it, VRAM on NVIDIA cards and free space per drive." },
        { icon: "ph-music-notes", text: "Spotify and Pomodoro", more: "What is playing with play and pause, and the live timer from Pomodoro Overlay." },
        { icon: "ph-monitor", text: "Per monitor, in your order", more: "Pick which taskbar gets which widgets and drag them into order in the settings preview." },
      ],
      layout: "wide",
      media: [img("01-taskbar-strip", "The widget strip on a Windows 11 taskbar: CPU, RAM, GPU, disk, two Claude usage rings, a Pomodoro timer and Spotify")],
    },
    {
      id: "usage",
      eyebrow: "Claude usage",
      title: "See your limit before it sees you.",
      bullets: [
        { icon: "ph-circle-notch", text: "Two rings per account", more: "The outer ring is the 5-hour window, the inner ring the weekly one. The flyout shows each with the time left until it resets." },
        { icon: "ph-gauge", text: "Coloured by safe pace", more: "Every ring is compared with how far through its window you are. Green means room to spare, red means you will run out before the reset." },
        { icon: "ph-lock-simple", text: "Read-only", more: "It reads Claude Conductor's usage data and never writes it. Conductor does not need to be running." },
      ],
      layout: "split",
      flip: true,
      media: [img("03-claude-usage-safe-pace", "The Claude usage flyout with Work and Personal accounts, each with a 5-hour and a weekly ring")],
    },
    {
      id: "flyouts",
      eyebrow: "Flyouts",
      title: "Hover for the detail.",
      bullets: [
        { icon: "ph-memory", text: "Top processes on hover", more: "Hover RAM for a usage bar and the processes using the most memory." },
        { icon: "ph-play-pause", text: "Transport on the taskbar", more: "The Spotify flyout carries the art, progress and play, pause, skip, shuffle and repeat." },
      ],
      layout: "duo",
      media: [
        img("02-system-flyout", "The RAM flyout with a usage bar and the top five processes"),
        img("04-spotify-now-playing", "The Spotify flyout with album art, progress and transport controls"),
      ],
    },
    {
      id: "overlays",
      eyebrow: "Overlays and settings",
      title: "Float a widget anywhere.",
      bullets: [
        { icon: "ph-picture-in-picture", text: "Floating overlays", more: "Take a widget off the taskbar and float it on screen. Overlays snap to edges, resize from a grip and each has its own opacity." },
        { icon: "ph-monitor-play", text: "Fullscreen aware", more: "Widgets can hide whenever the taskbar does, and move to the other monitor while one goes fullscreen." },
      ],
      layout: "duo",
      flip: true,
      media: [
        img("05-overlays-pomodoro", "Spotify, Claude usage and Pomodoro as floating overlays above the taskbar"),
        img("06-settings", "The settings window on its Widgets page, with a lane per monitor"),
      ],
    },
  ],

  // A snapshot taken on 2026-12-24 from `git log` and the GitHub API.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-24",
    commits: 223,
    lastCommit: "2026-12-24T01:37:07Z",
    since: "2026-08-01",
    weekly: [0, 0, 0, 0, 0, 55, 72, 0, 0, 36, 10, 0, 0, 3, 4, 0, 22, 1, 0, 4, 0, 15, 0, 0, 0, 1],
  },

  download: {
    title: "Get Taskbar Widgets.",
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
      { title: "Taskbar Widgets v0.1.22", date: "2026-11-24T20:40:49Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.1.22` },
      { title: "Taskbar Widgets v0.1.21", date: "2026-11-23T21:52:32Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.1.21` },
      { title: "Taskbar Widgets v0.1.20", date: "2026-11-23T15:31:09Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.1.20` },
      { title: "Taskbar Widgets v0.1.19", date: "2026-11-09T12:54:38Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.1.19` },
    ],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
    ],
  },
};
