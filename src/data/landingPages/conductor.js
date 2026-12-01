const img = (file, w, h, alt) => ({ src: `/images/conductor/${file}.webp`, w, h, alt });

const REPO = "SirBepy/claude_conductor";
const DOWNLOAD = "/conductor/download/";

export const conductor = {
  slug: "conductor",
  name: "Claude Conductor",
  icon: "/images/conductor/favicon.png",
  // Brand colours of the app itself, fed to the page as CSS variables.
  theme: { accent: "#9d7dfc", accent2: "#6e8fff" },
  repo: REPO,
  branch: "master",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Features", href: "#usage" },
    { label: "Phone", href: "#phone" },
    { label: "Gallery", href: "#gallery" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: DOWNLOAD },

  hero: {
    eyebrow: "Free and open source",
    title: ["Every Claude Code chat.", "One cockpit."],
    sub: "Watch your usage limits, run a dozen sessions side by side and answer from your phone.",
    primary: { label: "Download", href: DOWNLOAD, icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows, macOS and Android",
    desktop: img("chat-dashboard", 2400, 1500, "Claude Conductor with a row of project icons on the left and a chat opened as a dashboard of answers and a plan"),
  },

  // The conveyor under the hero: short, one line each.
  marquee: [
    { icon: "ph-gauge", title: "Live usage limits", text: "5-hour and weekly windows" },
    { icon: "ph-chats-circle", title: "Chat heads", text: "One icon per project" },
    { icon: "ph-cards", title: "Answer cards", text: "Verdict first" },
    { icon: "ph-list-checks", title: "Live plan", text: "Ticks off as Claude works" },
    { icon: "ph-monitor-play", title: "Preview panel", text: "Beside the chat" },
    { icon: "ph-device-mobile", title: "Phone remote", text: "Peer to peer" },
    { icon: "ph-users-three", title: "Multi-account", text: "Personal and Work" },
    { icon: "ph-desktop-tower", title: "Multi-machine", text: "PC and Mac in one list" },
    { icon: "ph-clock-countdown", title: "Scheduling", text: "Once or recurring" },
    { icon: "ph-moon-stars", title: "Sleep when done", text: "After every chat idles" },
    { icon: "ph-game-controller", title: "Gaming mode", text: "Parks everything" },
    { icon: "ph-globe-hemisphere-west", title: "Claude's own browser", text: "Chats can drive it" },
  ],

  features: [
    {
      id: "usage",
      eyebrow: "Dashboard",
      title: "Know your limits before they know you.",
      body: "Both accounts' 5-hour and weekly windows, what is scheduled next and what each skill costs.",
      layout: "wide",
      media: [img("home-dashboard-clean", 2400, 1200, "The Conductor dashboard with usage rings for a Personal and a Work account, a schedule and two charts of skill usage")],
    },
    {
      id: "chats",
      eyebrow: "Chats",
      title: "Chats that outlive the window.",
      body: "Sessions keep running when the app is closed. Open one to see the newest answer and a plan that ticks off.",
      bullets: [{ icon: "ph-swap", text: "Prefer a transcript? Switch any chat to chat view." }],
      layout: "split",
      media: [img("chat-dashboard-done", 2400, 1500, "Dashboard view of a finished chat: the newest answers in a feed and an empty plan")],
    },
    {
      id: "cards",
      eyebrow: "Cards",
      title: "Answers that read like answers.",
      body: "A verdict, a table and what is left for you. Questions come as choices with the best pick marked.",
      layout: "duo",
      media: [
        img("chat-report-card", 2400, 1500, "A report card with a verdict, a checks table and a your-move row"),
        img("question-card", 1770, 1000, "A question card with three options and recommended and long-term badges"),
      ],
    },
    {
      id: "preview",
      eyebrow: "Preview panel",
      title: "See what Claude built, beside the chat.",
      body: "Pages and mockups open next to the conversation. Share any of them as a private claude.ai link.",
      layout: "split",
      flip: true,
      media: [img("preview-panel", 2400, 1500, "A chat on the left and a rendered streak card preview in the panel on the right")],
    },
    {
      id: "phone",
      eyebrow: "Phone",
      title: "Your phone is the remote.",
      body: "Answer a question from the couch or check a finished report. Peer to peer: no VPN, no port forwarding.",
      layout: "phones",
      media: [
        img("phone-chat", 780, 1688, "The phone app showing a finished report card"),
        img("phone-question", 780, 1688, "The phone app asking which streak freeze option to pick"),
        img("phone-dashboard", 780, 1688, "The phone app dashboard with usage rings and the schedule"),
      ],
    },
    {
      id: "projects",
      eyebrow: "Projects",
      title: "One dashboard per project.",
      body: "Todos, chats, ship state and usage where the work happens.",
      layout: "wide",
      media: [img("project-dashboard", 2400, 2000, "A project dashboard with todos, recent chats, ship state, a usage graph and project settings")],
    },
  ],

  gallery: {
    title: "Take a closer look.",
    note: "Every screen shows an invented project, not real work.",
    items: [
      { ...img("home-dashboard-clean", 2400, 1200, "Dashboard"), caption: "Dashboard" },
      { ...img("chat-dashboard", 2400, 1500, "Chat dashboard"), caption: "Chat dashboard" },
      { ...img("chat-messages", 2400, 1500, "Messages"), caption: "Answer and blocker cards" },
      { ...img("chat-report-card", 2400, 1500, "Report card"), caption: "Report card" },
      { ...img("question-card", 1770, 1000, "Question card"), caption: "Question card" },
      { ...img("preview-panel", 2400, 1500, "Preview panel"), caption: "Preview panel" },
      { ...img("chat-dashboard-done", 2400, 1500, "Finished chat"), caption: "A finished chat" },
      { ...img("project-dashboard", 2400, 2000, "Project dashboard"), caption: "Project dashboard" },
      { ...img("phone-chat", 780, 1688, "Phone chat"), caption: "Phone: report", kind: "phone" },
      { ...img("phone-question", 780, 1688, "Phone question"), caption: "Phone: question", kind: "phone" },
      { ...img("phone-dashboard", 780, 1688, "Phone dashboard"), caption: "Phone: dashboard", kind: "phone" },
    ],
  },

  // A snapshot taken on 2026-12-01 from the GitHub API and `git log origin/master`.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open, every day.",
    asOf: "2026-12-01",
    commits: 7114,
    lastCommit: "2026-11-29T20:56:14Z",
    since: "2026-03-06",
    weekly: [85, 231, 163, 109, 47, 137, 98, 79, 156, 158, 184, 222, 101, 139, 40, 27, 123, 182, 68, 354, 634, 576, 550, 830, 417, 142],
  },

  closing: {
    title: "Take the cockpit.",
    sub: "Free for Windows, macOS and Android.",
    primary: { label: "Download", href: DOWNLOAD, icon: "ph-download-simple" },
  },

  // The download page (/conductor/download/) reads this block; the main page does not.
  download: {
    title: "Get Claude Conductor.",
    sub: "Free, no account. Updates arrive inside the app.",
    items: [
      {
        id: "windows",
        icon: "ph-windows-logo",
        label: "Windows",
        detail: "64-bit installer",
        asset: "windows_x64\\.exe$",
        fallback: `https://github.com/${REPO}/releases/latest`,
        os: "Win",
      },
      {
        id: "mac",
        icon: "ph-apple-logo",
        label: "macOS",
        detail: "Apple Silicon",
        asset: "macos_arm64\\.dmg$",
        fallback: `https://github.com/${REPO}/releases/latest`,
        os: "Mac",
      },
      {
        id: "android",
        icon: "ph-android-logo",
        label: "Android",
        detail: "Phone remote",
        asset: "android_arm64\\.apk$",
        fallback: `https://github.com/${REPO}/releases`,
        os: "Android",
      },
    ],
    releasesTitle: "Latest releases",
    releases: [
      { title: "Claude Conductor v0.2.165", date: "2026-11-29T21:14:52Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.165` },
      { title: "Claude Conductor v0.2.164", date: "2026-11-29T20:24:20Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.164` },
      { title: "Claude Conductor v0.2.163", date: "2026-11-28T13:48:17Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.163` },
      { title: "Claude Conductor v0.2.162", date: "2026-11-26T21:10:02Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.162` },
    ],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "Releases", href: `https://github.com/${REPO}/releases`, icon: "ph-tag" },
      { label: "Privacy", href: "https://sirbepy.github.io/claude_conductor/privacy-policy.html", icon: "ph-shield-check" },
    ],
  },
};
