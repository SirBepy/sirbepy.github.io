const img = (file, alt) => ({ src: `/images/server-supervisor/${file}.webp`, w: 2400, h: 1350, alt });

const REPO = "SirBepy/server_supervisor";

export const serverSupervisor = {
  slug: "server-supervisor",
  name: "Server Supervisor",
  icon: "/images/server-supervisor/favicon.png",
  // The sky blue of the app's own accent (running counts, FE badges) and a deeper teal from its panels.
  theme: { accent: "#38bdf8", accent2: "#0e7490" },
  background: "grid",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Dashboard", href: "#dashboard" },
    { label: "Projects", href: "#projects" },
    { label: "Download", href: "#get" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: "#get" },
  onePage: true,

  hero: {
    eyebrow: "A dev-server supervisor for Windows",
    title: ["Your dev servers outlive", "every session."],
    primary: { label: "Download", href: "#get", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows",
  },

  features: [
    {
      id: "dashboard",
      eyebrow: "Dashboard",
      title: "Everything running, at a glance.",
      bullets: [
        { icon: "ph-gauge", text: "RAM and port per process", more: "Every running process shows its memory and the port it actually bound, read from the OS, plus the total RAM and CPU of your apps." },
        { icon: "ph-tray", text: "Close the window, keep the servers", more: "The window hides to the system tray and your servers keep running. Quitting and self-updating leave them running too, and the next launch re-adopts them." },
        { icon: "ph-target", text: "Flutter aware", more: "Flutter processes run through flutter run --machine, so hot reload and restart use the real daemon protocol." },
      ],
      layout: "wide",
      media: [img("dashboard", "Two Server Supervisor dashboard windows: seven running servers with RAM and port, and the project list")],
    },
    {
      id: "projects",
      eyebrow: "Projects",
      title: "One place for every command.",
      bullets: [
        { icon: "ph-terminal-window", text: "Commands and live logs", more: "Each project lists its commands with start, stop and restart, and streams the log of whatever is running." },
        { icon: "ph-arrows-split", text: "A proxy hub with presets", more: "Point a project at local, staging or production with a preset. Risky targets carry a DANGER badge." },
        { icon: "ph-robot", text: "Drivable by an AI agent", more: "A bearer-token HTTP API on 127.0.0.1 lets Claude Code, Cursor or any agent list, start, stop and restart processes and read logs. Two switches decide what an agent may create." },
      ],
      layout: "wide",
      media: [img("project", "Server Supervisor project pages: aurora-web with its commands, proxy presets and log, and ledger-api")],
    },
  ],

  // A snapshot taken on 2026-12-24 from `git log` and the GitHub API.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-24",
    commits: 334,
    lastCommit: "2026-11-13T00:49:01Z",
    since: "2026-05-28",
    weekly: [10, 0, 0, 9, 10, 16, 0, 0, 0, 0, 32, 0, 0, 17, 38, 3, 0, 0, 0, 4, 1, 0, 0, 0, 0, 0],
  },

  download: {
    title: "Get Server Supervisor.",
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
      { title: "Server Supervisor v0.1.41", date: "2026-10-13T18:11:17Z", url: `https://github.com/${REPO}/releases/tag/v0.1.41` },
      { title: "Server Supervisor v0.1.40", date: "2026-10-06T20:06:16Z", url: `https://github.com/${REPO}/releases/tag/v0.1.40` },
      { title: "Server Supervisor v0.1.39", date: "2026-10-02T17:29:48Z", url: `https://github.com/${REPO}/releases/tag/v0.1.39` },
      { title: "Server Supervisor v0.1.38", date: "2026-09-26T11:16:48Z", url: `https://github.com/${REPO}/releases/tag/v0.1.38` },
    ],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
    ],
  },
};
