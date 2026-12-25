// Mod Updater is a tray icon with a native menu and toasts, and has no window to screenshot. The
// pictures are drawn illustrations of its menu, toast and sync (each carries an "Illustration"
// badge); their labels are the app's own text, the instance and mod names are invented.
const img = (file, alt) => ({ src: `/images/mod-updater/${file}.webp`, w: 2400, h: 1350, alt });

const REPO = "SirBepy/mod-updater";

export const modUpdater = {
  slug: "mod-updater",
  name: "Mod Updater",
  icon: "/images/mod-updater/favicon.png",
  // The green of the up-to-date tray icon (src/main.rs tip_color) and a deeper green beside it.
  theme: { accent: "#2ea043", accent2: "#1a7f37" },
  // Blocks lighting up as a sync sweeps through, a few missing ones filling in behind it.
  background: "blocks",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Tray", href: "#tray" },
    { label: "Sync", href: "#sync" },
    { label: "Download", href: "#get" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: "#get" },
  onePage: true,

  hero: {
    eyebrow: "A Minecraft modpack updater for Windows",
    title: ["One click and your mods", "match the server."],
    primary: { label: "Download", href: "#get", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows 10 and 11",
  },

  features: [
    {
      id: "tray",
      eyebrow: "Tray",
      title: "No window. Just an icon that knows.",
      bullets: [
        { icon: "ph-cursor-click", text: "Left-click to check", more: "A click checks the manifest, downloads what is new and swaps it in. It also checks once when it starts." },
        { icon: "ph-list", text: "Everything else in one menu", more: "Right-click for the last update, the folder it works on, a folder picker, the mods folder, the log, settings and Start with Windows." },
        { icon: "ph-feather", text: "About 1 MB of RAM idle", more: "One 330 KB EXE with no installer and no runtime. There is no timer and no polling: it sleeps until you click it. Measured on Windows 11 at 0.8 MB working set and 0 ms of CPU over 30 seconds." },
      ],
      layout: "wide",
      media: [img("tray", "Illustration of the Mod Updater tray menu on a Windows 11 taskbar, with the Game folder submenu open")],
    },
    {
      id: "status",
      eyebrow: "Status",
      title: "Green means you can play.",
      bullets: [
        { icon: "ph-traffic-signal", text: "Four colours, four states", more: "Green is up to date, orange is an update waiting, blue is updating and red is a failed check. The tooltip says the same in words." },
        { icon: "ph-chat-text", text: "A toast says what changed", more: "After an update a toast names the pack, the version and the folder, and tells you to restart the game." },
        { icon: "ph-lock-key", text: "A running game is left alone", more: "If the game holds a jar open, nothing is changed, the menu names the file in the way and the next click tries again." },
      ],
      layout: "split",
      flip: true,
      media: [img("toast", "Illustration of the four Mod Updater icon colours with their tooltips, and the toast after an update")],
    },
    {
      id: "sync",
      eyebrow: "Sync",
      title: "The manifest decides. Every file is checked.",
      bullets: [
        { icon: "ph-file-code", text: "Any modpack, one manifest URL", more: "Point it at a manifest.json on any HTTPS host, a GitHub raw link included. The manifest lists each file with its URL, SHA-256 and size, and the old files to remove." },
        { icon: "ph-seal-check", text: "Verified before it goes live", more: "Downloads land in a staging folder, are checked against size and SHA-256, and only then swap in together. A mismatch deletes the download and leaves your files alone." },
        { icon: "ph-arrow-counter-clockwise", text: "A broken mod comes back", more: "Every check compares what is on disk, so a deleted or corrupted mod is restored even when the version did not change." },
      ],
      layout: "wide",
      media: [img("sync", "Illustration of one check: a manifest, the four steps of a sync, and the mods folder with one mod added, one removed and one restored")],
    },
    {
      id: "folder",
      eyebrow: "Game folder",
      title: "It finds the instance you play.",
      bullets: [
        { icon: "ph-cube", text: "Four launchers", more: "Modrinth App, Prism Launcher, CurseForge and the official launcher. It reads what each records about loader, Minecraft version and last played." },
        { icon: "ph-clock-counter-clockwise", text: "The one played last that fits", more: "Each check picks the most recently played instance that runs the pack's loader and version, or already holds its mods. It is not written to the config, so it follows what you play." },
        { icon: "ph-shield-check", text: "Writes only mods, config and resource packs", more: "Paths are checked when the manifest is read: only jars in mods, config files in config and zips in resourcepacks. Nothing it downloads is ever executed." },
      ],
      layout: "split",
      media: [img("folder", "Illustration of the automatic game folder: instances from four launchers, with the Fabric 26.3 instance played last picked")],
    },
  ],

  // A snapshot taken on 2026-12-25 from `git log origin/main` and the GitHub API.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-25",
    commits: 6,
    lastCommit: "2026-12-02T22:46:38Z",
    since: "2026-12-01",
    weekly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0],
  },

  download: {
    title: "Get Mod Updater.",
    sub: "Free. One EXE, nothing to install. It is not code-signed, so SmartScreen may ask once.",
    items: [
      {
        id: "windows",
        icon: "ph-windows-logo",
        label: "Windows",
        detail: "Single EXE, no installer",
        asset: "^mod-updater\\.exe$",
        fallback: `https://github.com/${REPO}/releases/latest`,
        os: "Win",
      },
    ],
    releasesTitle: "Latest releases",
    releases: [
      { title: "v0.1.1", date: "2026-12-02T22:48:29Z", url: `https://github.com/${REPO}/releases/tag/v0.1.1` },
      { title: "v0.1.0", date: "2026-12-01T19:13:19Z", url: `https://github.com/${REPO}/releases/tag/v0.1.0` },
    ],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
    ],
  },
};
