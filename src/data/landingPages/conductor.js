// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688).
const img = (file, alt) => ({ src: `/images/conductor/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/conductor/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/claude_conductor";
const DOWNLOAD = "/conductor/download/";

const busyChat = img("chat-dashboard-busy", "A chat opened as a dashboard with a feed of answers, a draft and a preview, a plan of features in progress, and the Dashboard open beside it with usage rings for two accounts and the skills table");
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
  // A drifting star map: Conductor's own look. Hubbub has its own, so no two pages repeat one.
  background: "constellation",
  repo: REPO,
  branch: "master",
  githubUrl: `https://github.com/${REPO}`,
  // The same bar on both pages: the home page's links point at its own sections and at the
  // download page; the download page's point back (see downloadPage below).
  nav: [
    { label: "Features", href: "#usage" },
    { label: "Phone", href: "#phone" },
    { label: "Activity", href: `${DOWNLOAD}#activity` },
  ],
  cta: { label: "Download", href: DOWNLOAD },
  downloadPage: {
    nav: [
      { label: "Features", href: "/conductor/#usage" },
      { label: "Phone", href: "/conductor/#phone" },
      { label: "Activity", href: "#activity" },
    ],
    cta: { label: "Download", href: "#get" },
  },
  // The activity section lives on the download page only.
  activityOnHome: false,

  hero: {
    eyebrow: "Free and open source",
    title: ["Every Claude Code chat.", "One cockpit."],
    sub: "Watch your usage limits, run a dozen sessions side by side and answer from your phone.",
    primary: { label: "Download", href: DOWNLOAD, icon: "ph-download-simple" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Windows, macOS and Android",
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
    { icon: "ph-tree-structure", title: "Subchats", text: "A small main chat", more: "Turn on subchats and each job you name runs in a hidden child chat with its own context. Their questions still show up in the main chat, so you answer in one place." },
    { icon: "ph-cloud-arrow-up", title: "Publish to claude.ai", text: "A private link", more: "Publish any preview from the panel's menu and get a claude.ai link. It stays private until you press Share on claude.ai." },
    { icon: "ph-files", title: "Files window", text: "Open files in the app", more: "A todo, a file on the project dashboard or a file Claude mentions opens in a tabbed Files window with an editor, not in another program." },
    { icon: "ph-lightning", title: "Quick actions", text: "Your slash commands", more: "Your pinned or most used slash commands sit above the message box. A click types one in so you can add arguments before sending." },
    { icon: "ph-paint-brush-broad", title: "Cards Claude draws", text: "Ask for a pie chart", more: "A dashboard card can be HTML that Claude writes. Ask for a different look and the same card restyles itself, in a sandboxed frame that picks up the theme's colours." },
    { icon: "ph-power", title: "Nightly sleep", text: "Or shutdown", more: "Arm sleep or shutdown for a set time every night. It waits until every chat is idle and the keyboard and mouse have been quiet for 15 minutes." },
    { icon: "ph-bell-ringing", title: "Phone push alerts", text: "Your phone buzzes", more: "When a chat needs you, your phone gets a push notification. The chat's content never goes through the relay." },
    { icon: "ph-handshake", title: "Chats talk to each other", text: "Notes between chats", more: "Chats see what other chats are doing, leave notes for them, and message a chat on another machine directly." },
    { icon: "ph-note-pencil", title: "Drafts panel", text: "Ready to edit and copy", more: "A Slack reply or an email Claude writes for you lands in Drafts, ready to edit and copy." },
    { icon: "ph-kanban", title: "Project dashboard", text: "Todos, chats, ship state", more: "Todos, chats, ship state, usage and custom cards for each project.", shot: img("project-dashboard", "A project dashboard with recent chats, todos, ship state and project settings") },
    { icon: "ph-app-window", title: "Chats in their own window", text: "Pop any session out", more: "Pop a session into a window of its own and keep the list free." },
    { icon: "ph-hand-grabbing", title: "Take over a terminal chat", text: "Resume it here", more: "Reach into a Claude process running in your terminal and resume it inside the app." },
    { icon: "ph-circles-three", title: "Usage overlay", text: "Dials on screen", more: "A floating overlay shows every account's dials. With Taskbar Widgets installed, the same dials sit in the taskbar." },
    { icon: "ph-notebook", title: "Decisions log", text: "Every answer remembered", more: "The app keeps a log per main chat of your card answers word for word and what each sub decided and ruled out, and starts every sub with it." },
    { icon: "ph-folders", title: "Multi-repo projects", text: "One dashboard", more: "Group several repos into one project and a chat in any of them shows the same dashboard." },
    { icon: "ph-user-circle-gear", title: "Private profiles", text: "Your terminal stays yours", more: "Every account the app manages gets its own profile folder, so the account you use in a plain terminal is never touched." },
  ],

  features: [
    {
      id: "usage",
      eyebrow: "Dashboard",
      title: "Know your limits before they know you.",
      bullets: [
        { icon: "ph-gauge", text: "5-hour and weekly windows", more: "Both windows of every account as rings, with the time each one resets." },
        { icon: "ph-users-three", text: "Personal and Work side by side", more: "Run several Claude accounts side by side, each with its own colour and its own usage rings." },
        { icon: "ph-desktop-tower", text: "PC and Mac in one list", more: "Chats running on your PC and on your Mac show up together in one list." },
      ],
      layout: "wide",
      media: [busyChat],
    },
    {
      id: "chats",
      eyebrow: "Chats",
      title: "Chats that outlive the window.",
      bullets: [
        { icon: "ph-list-checks", text: "A plan that ticks off", more: "The plan Claude is working through ticks off in the chat as each step finishes." },
        {
          icon: "ph-swap",
          text: "Dashboard or transcript",
          more: "The dashboard view shows the newest answers and the plan. Chat view shows the whole transcript. Switch a chat between them whenever you like; the default is set in Settings.",
        },
        { icon: "ph-tree-structure", text: "Subchats for big jobs", more: "Turn on subchats and each job you name runs in a hidden child chat with its own context. Their questions still show up in the main chat, so you answer in one place." },
      ],
      layout: "split",
      media: [chatDone],
    },
    {
      id: "preview",
      eyebrow: "Preview panel",
      title: "See what Claude built, beside the chat.",
      bullets: [
        { icon: "ph-monitor-play", text: "Pages and mockups beside the chat", more: "Pages and mockups open next to the conversation, not in another window." },
        { icon: "ph-cloud-arrow-up", text: "Share as a private link", more: "Publish any preview from the panel's menu and get a claude.ai link. It stays private until you press Share on claude.ai." },
      ],
      layout: "split",
      flip: true,
      media: [previewPanel],
    },
    // Text left, two overlapping shots right, directly above the phone section.
    {
      id: "cards",
      eyebrow: "Cards",
      title: "Answers that read like answers.",
      bullets: [
        { icon: "ph-cards", text: "Verdict first", more: "An answer opens with its verdict, then the detail. A question arrives as choices with the best pick marked." },
        { icon: "ph-note-pencil", text: "Drafts, ready to copy", more: "A Slack reply or an email Claude writes for you lands in Drafts, ready to edit and copy." },
      ],
      layout: "stack",
      media: [reportCard, questionCard],
    },
    {
      id: "phone",
      eyebrow: "Phone",
      title: "Your phone is the remote.",
      bullets: [
        { icon: "ph-device-mobile", text: "Peer to peer", more: "Pair the Android app with your PC. It connects peer to peer: no VPN and no port forwarding." },
        { icon: "ph-bell-ringing", text: "Your phone buzzes", more: "When a chat needs you, your phone gets a push notification. The chat's content never goes through the relay." },
        { icon: "ph-lock-key", text: "App lock", more: "The phone app can ask for your screen lock before it opens." },
      ],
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
      bullets: [
        { icon: "ph-folders", text: "Several repos, one project", more: "Group several repos into one project and a chat in any of them shows the same dashboard." },
        { icon: "ph-paint-brush-broad", text: "Cards Claude draws", more: "A dashboard card can be HTML that Claude writes. Ask for a different look and the same card restyles itself, in a sandboxed frame that picks up the theme's colours." },
        { icon: "ph-clock-countdown", text: "Scheduled work", more: "Send a message to a chat, or start a new one, at a set time. Once, or on a repeat." },
      ],
      layout: "wide",
      media: [img("project-dashboard", "A project dashboard with recent chats, todos, ship state and project settings")],
    },
  ],

  // A snapshot taken on 2026-12-01 from the GitHub API and `git log origin/master`.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open every day.",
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
