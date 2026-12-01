const img = (file, w, h, alt) => ({ src: `/images/conductor/${file}.webp`, w, h, alt });

const REPO = "SirBepy/claude_conductor";

export const conductor = {
  slug: "conductor",
  name: "Claude Conductor",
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
  cta: { label: "Download", href: "#download" },

  hero: {
    eyebrow: "A desktop cockpit for Claude Code",
    title: ["Every Claude Code chat.", "One cockpit."],
    sub: "Watch your usage limits, run a dozen sessions side by side and answer from your phone. Free and open source.",
    primary: { label: "Download", href: "#download", icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows, macOS (Apple Silicon) and Android",
    desktop: img("chat-messages", 2400, 1500, "Claude Conductor showing a chat with an answer card, a blocker card and the live plan"),
    phone: img("phone-chat", 780, 1688, "The Conductor phone app showing a finished report card"),
  },

  stats: [
    { id: "commits", label: "commits", live: "commits", value: 7114, format: "number" },
    { id: "version", label: "current version", live: "version", text: "0.2.165" },
    { id: "platforms", label: "platforms", value: 3, format: "number" },
    { id: "license", label: "license", text: "MIT" },
  ],

  features: [
    {
      id: "usage",
      eyebrow: "Dashboard",
      title: "Know your limits before they know you.",
      body: "The 5-hour and weekly windows for every account, live in the tray and a floating overlay. See which skills spend the tokens, and what is scheduled to run next.",
      bullets: [
        { icon: "ph-gauge", text: "Personal and Work accounts side by side" },
        { icon: "ph-chart-pie-slice", text: "Skill usage by tokens, runs and chats" },
        { icon: "ph-calendar-check", text: "Queue a message or a whole new chat for later" },
      ],
      layout: "wide",
      media: [img("home-dashboard", 2400, 1833, "The Conductor dashboard with usage rings for two accounts, a skills table, a schedule and bar charts")],
    },
    {
      id: "chats",
      eyebrow: "Chats",
      title: "Chats that outlive the window.",
      body: "Every Claude Code session is a real chat that keeps running when the app is closed. Open one and the dashboard shows Claude's newest answer, anything waiting on you, and the plan with its live status.",
      bullets: [
        { icon: "ph-chats-circle", text: "Chat heads keep every session one click away" },
        { icon: "ph-list-checks", text: "A plan that ticks off as Claude works" },
        { icon: "ph-paperclip", text: "Files, images and links gathered per chat" },
      ],
      layout: "split",
      media: [img("chat-dashboard", 2400, 1500, "A chat opened as a dashboard with a feed of answers, a plan and attachments")],
    },
    {
      id: "cards",
      eyebrow: "Cards",
      title: "Answers that read like answers.",
      body: "Claude's result lands as a card: a verdict, the numbers in a table, and exactly what is left for you. Questions arrive as choices, with the recommended pick already marked.",
      bullets: [
        { icon: "ph-seal-check", text: "Verdict first, detail on demand" },
        { icon: "ph-table", text: "Tables and charts drawn inside the card" },
        { icon: "ph-star", text: "Recommended, long-term and short-term picks flagged" },
      ],
      layout: "duo",
      media: [
        img("chat-report-card", 2400, 1500, "A report card with a verdict, a checks table and a your-move row"),
        img("question-card", 1770, 1000, "A question card with three options and recommended and long-term badges"),
      ],
    },
    {
      id: "preview",
      eyebrow: "Preview panel",
      title: "See what Claude built, right beside the chat.",
      body: "Pages and mockups open in a panel next to the conversation. Keep iterating in the chat, or turn any preview into a private claude.ai link to share.",
      bullets: [
        { icon: "ph-monitor-play", text: "Live preview next to the transcript" },
        { icon: "ph-link", text: "One click to a private claude.ai/artifact link" },
      ],
      layout: "split",
      flip: true,
      media: [img("preview-panel", 2400, 1500, "A chat on the left and a rendered streak card preview in the panel on the right")],
    },
    {
      id: "phone",
      eyebrow: "Phone",
      title: "Your phone is the remote.",
      body: "The Android app drives your PC's chats peer to peer. Answer a question from the couch, check a finished report, glance at your limits. No VPN, no port forwarding.",
      bullets: [
        { icon: "ph-device-mobile", text: "The same chats, the same cards" },
        { icon: "ph-plugs-connected", text: "Peer to peer, nothing to expose" },
      ],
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
      body: "Todos, chats, ship state, usage and your own cards, gathered where the work happens instead of scattered across terminals.",
      layout: "wide",
      media: [img("project-dashboard", 2400, 2000, "A project dashboard with todos, recent chats, ship state, a usage graph and project settings")],
    },
  ],

  more: {
    title: "And the rest of the cockpit.",
    items: [
      { icon: "ph-users-three", title: "Multi-account", text: "Personal and Work side by side, each fully isolated." },
      { icon: "ph-desktop-tower", title: "Multi-machine", text: "Pair a PC and a Mac and see both machines' chats in one list." },
      { icon: "ph-clock-countdown", title: "Scheduling", text: "Queue a message or a whole new chat, once or recurring." },
      { icon: "ph-moon-stars", title: "Sleep when done", text: "Waits for every chat to go idle, then sleeps or shuts down the PC." },
      { icon: "ph-game-controller", title: "Gaming mode", text: "One switch parks every chat and dev server, and brings them back after." },
      { icon: "ph-globe-hemisphere-west", title: "Claude's own browser", text: "Chats can drive a browser of their own, or one of yours." },
    ],
  },

  gallery: {
    title: "Take a closer look.",
    note: "Every screen shows an invented project, not real work.",
    items: [
      { ...img("home-dashboard", 2400, 1833, "Dashboard"), caption: "Dashboard" },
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

  download: {
    title: "Get Claude Conductor.",
    sub: "Free, MIT licensed, no account. Updates arrive inside the app.",
    releasesUrl: `https://github.com/${REPO}/releases`,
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
    listTitle: "Latest releases",
    list: [
      { title: "Claude Conductor v0.2.165", date: "2026-11-29T21:14:52Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.165` },
      { title: "Claude Conductor v0.2.164", date: "2026-11-29T20:24:20Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.164` },
      { title: "Claude Conductor v0.2.163", date: "2026-11-28T13:48:17Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.163` },
      { title: "Claude Conductor v0.2.162", date: "2026-11-26T21:10:02Z", url: `https://github.com/${REPO}/releases/tag/tauri-v0.2.162` },
    ],
    listFrom: "releases",
  },

  footer: {
    line: "Made by Josip Mužić.",
    links: [
      { label: "GitHub", href: `https://github.com/${REPO}` },
      { label: "Releases", href: `https://github.com/${REPO}/releases` },
      { label: "Privacy", href: "https://sirbepy.github.io/claude_conductor/privacy-policy.html" },
      { label: "Portfolio", href: "/" },
    ],
  },
};
