// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688).
const img = (file, alt) => ({ src: `/images/conductor/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/conductor/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/claude_conductor";
const DOWNLOAD = "/conductor/download/";

const homeDashboard = img("home-dashboard", "The Conductor dashboard with usage rings for a Personal and a Work account, the skills table and the schedule");
const chatDashboard = img("chat-dashboard", "Claude Conductor with a row of project icons on the left and a chat opened as a dashboard of answers and a plan");
const chatDone = img("chat-dashboard-done", "Dashboard view of a finished chat: the newest answers in a feed and an empty plan");
const chatMessages = img("chat-messages", "The same chat as a transcript, with an answer card and a blocker card");
const reportCard = img("chat-report-card", "A report card with a verdict, a checks table and a your-move row");
const questionCard = img("question-card", "A question card with three options and recommended and long-term badges");
const previewPanel = img("preview-panel", "A chat on the left and a rendered streak card preview in the panel on the right");

export const conductor = {
  slug: "conductor",
  name: "Claude Conductor",
  icon: "/images/conductor/favicon.png",
  // Taken from the app icon and the app's Gruvbox theme, which every screenshot is shot in.
  theme: { accent: "#fe8019", accent2: "#e0704f" },
  repo: REPO,
  branch: "master",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Features", href: "#usage" },
    { label: "Phone", href: "#phone" },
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
    desktop: chatDashboard,
  },

  // The conveyor under the hero: a short line on the card, the longer story in its popover.
  marquee: [
    { icon: "ph-gauge", title: "Live usage limits", text: "5-hour and weekly windows", more: "Both windows of every account as rings, with the time each one resets.", shot: homeDashboard },
    { icon: "ph-chats-circle", title: "Chat heads", text: "One icon per project", more: "Each project gets its own icon down the side, and a badge counts the chats waiting on you.", shot: chatDashboard },
    { icon: "ph-cards", title: "Answer cards", text: "Verdict first", more: "An answer opens with its verdict, then the detail. A question arrives as choices with the best pick marked.", shot: questionCard },
    { icon: "ph-list-checks", title: "Live plan", text: "Ticks off as Claude works", more: "The plan Claude is working through ticks off in the chat as each step finishes." },
    { icon: "ph-monitor-play", title: "Preview panel", text: "Beside the chat", more: "Pages and mockups open next to the conversation. Share any of them as a private claude.ai link.", shot: previewPanel },
    { icon: "ph-device-mobile", title: "Phone remote", text: "Peer to peer", more: "Pair the Android app with your PC. It connects peer to peer: no VPN and no port forwarding." },
    { icon: "ph-users-three", title: "Multi-account", text: "Personal and Work", more: "Run several Claude accounts side by side, each with its own colour and its own usage rings." },
    { icon: "ph-desktop-tower", title: "Multi-machine", text: "PC and Mac in one list", more: "Chats running on your PC and on your Mac show up together in one list." },
    { icon: "ph-clock-countdown", title: "Scheduling", text: "Once or recurring", more: "Send a message to a chat, or start a new one, at a set time. Once, or on a repeat." },
    { icon: "ph-moon-stars", title: "Sleep when done", text: "After every chat idles", more: "Put the computer to sleep once every chat has gone idle." },
    { icon: "ph-game-controller", title: "Gaming mode", text: "Parks everything", more: "Parks every running chat while you play." },
    { icon: "ph-globe-hemisphere-west", title: "Claude's own browser", text: "Chats can drive it", more: "Chats can open and drive a browser that belongs to Claude." },
  ],

  features: [
    {
      id: "usage",
      eyebrow: "Dashboard",
      title: "Know your limits before they know you.",
      body: "Both accounts' 5-hour and weekly windows, what is scheduled next and what each skill costs.",
      layout: "wide",
      media: [homeDashboard],
    },
    {
      id: "chats",
      eyebrow: "Chats",
      title: "Chats that outlive the window.",
      body: "Sessions keep running when the app is closed. Open one to see the newest answer and a plan that ticks off.",
      bullets: [
        {
          icon: "ph-swap",
          text: "Prefer a transcript? Switch any chat to chat view.",
          more: "The dashboard view shows the newest answers and the plan. Chat view shows the whole transcript. Switch a chat between them whenever you like; the default is set in Settings.",
        },
      ],
      layout: "split",
      media: [chatDone],
      extra: [chatDashboard, chatMessages],
    },
    {
      id: "cards",
      eyebrow: "Cards",
      title: "Answers that read like answers.",
      body: "A verdict, a table and what is left for you. Questions come as choices with the best pick marked.",
      layout: "duo",
      media: [reportCard, questionCard],
    },
    {
      id: "preview",
      eyebrow: "Preview panel",
      title: "See what Claude built, beside the chat.",
      body: "Pages and mockups open next to the conversation. Share any of them as a private claude.ai link.",
      layout: "split",
      flip: true,
      media: [previewPanel],
    },
    {
      id: "phone",
      eyebrow: "Phone",
      title: "Your phone is the remote.",
      body: "Answer a question from the couch or check a finished report. Peer to peer: no VPN, no port forwarding.",
      layout: "phones",
      media: [
        phone("phone-chat", "The phone app showing a finished report card"),
        phone("phone-question", "The phone app asking which streak freeze option to pick"),
        phone("phone-dashboard", "The phone app dashboard with usage rings and the schedule"),
      ],
    },
    {
      id: "projects",
      eyebrow: "Projects",
      title: "One dashboard per project.",
      body: "Todos, chats, ship state and usage where the work happens.",
      layout: "wide",
      media: [img("project-dashboard", "A project dashboard with recent chats, todos, ship state and project settings")],
    },
  ],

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
