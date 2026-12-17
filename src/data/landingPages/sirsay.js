// One page for both SirSay apps. Every claim below is from the two READMEs, their release notes and the
// release commits (SirSay Mobile v1.1.4, SirSay Desktop v0.11.1); nothing unreleased is shown.
// Shots are the real apps on made-up data (Maria, Tomás, Kestrel and Lumen are invented).
const img = (file, alt) => ({ src: `/images/sirsay/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/sirsay/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const MOBILE = "SirBepy/sirsay-mobile";
const DESKTOP = "SirBepy/sirsay-desktop";
const DOWNLOAD = "/sirsay/download/";

export const sirsay = {
  slug: "sirsay",
  name: "SirSay",
  icon: "/images/sirsay/favicon.png",
  // The indigo of the app icon and the pale lavender of its mustache.
  theme: { accent: "#8f95ff", accent2: "#4f46e5" },
  // Level-meter bars along the bottom edge, the shape of the icon's mustache; no other page has them.
  background: "voice",
  // The busier of the two repos: the desktop app. The Android repo's releases join it on the download page.
  repo: DESKTOP,
  branch: "main",
  githubUrl: `https://github.com/${DESKTOP}`,
  nav: [
    { label: "Android", href: "#phone" },
    { label: "Windows", href: "#windows" },
    { label: "Words", href: "#words" },
    { label: "Activity", href: `${DOWNLOAD}#activity` },
  ],
  cta: { label: "Download", href: DOWNLOAD },
  downloadPage: {
    nav: [
      { label: "Android", href: "/sirsay/#phone" },
      { label: "Windows", href: "/sirsay/#windows" },
      { label: "Words", href: "/sirsay/#words" },
      { label: "Activity", href: "#activity" },
    ],
    cta: { label: "Download", href: "#get" },
  },
  activityOnHome: false,

  hero: {
    eyebrow: "Free and open source",
    title: ["Talk into any text box.", "Audio stays on your device."],
    primary: { label: "Download", href: DOWNLOAD, icon: "ph-download-simple" },
    secondary: { label: "See how it works", href: "#phone", icon: "ph-arrow-down" },
    meta: "Android and Windows",
  },

  features: [
    {
      id: "phone",
      eyebrow: "Android",
      title: "A bubble in every app. Talk, and it types.",
      bullets: [
        { icon: "ph-chat-circle-dots", text: "Tap the bubble and talk", more: "Focus a text box in any app and a bubble appears. Tap it, or hold it, and talk." },
        { icon: "ph-text-aa", text: "Your words show as you talk", more: "Your words show in a card as you talk and stay there while the cleanup model rewrites them. Tap Use mine to skip the rewrite." },
        { icon: "ph-sparkle", text: "Cleanup on the phone", more: "Gemma 4 handles self-corrections and spoken lists. Audio and text are processed on the phone; the app goes online only to download its models and, when you tap Check for updates, to ask GitHub for the latest release." },
      ],
      layout: "phones",
      media: [
        phone("phone-live-words", "A contacts form with SirSay's bubble beside the name field, and the words just spoken shown on one line"),
        phone("phone-card-rewriting", "The dictation card over a contacts form showing the spoken words, a Rewriting status and a Use mine button"),
        phone("phone-typed", "The finished sentence typed into the name field of a contacts form"),
      ],
    },
    {
      id: "windows",
      eyebrow: "Windows",
      title: "Press a shortcut. Speak. It types where you are.",
      bullets: [
        { icon: "ph-keyboard", text: "Hold or tap a shortcut", more: "Hold the shortcut to record and release to stop, or tap it to toggle. Your words are pasted into whatever app you are using." },
        { icon: "ph-cpu", text: "Speech models on your computer", more: "Transcription runs on your own computer, so audio is never uploaded. Pick a local model such as Parakeet or Whisper." },
        { icon: "ph-pencil-simple-line", text: "Fix the last dictation", more: "A shortcut, or a button, opens a small window to correct the newest dictation. What you change is learned, like a History edit." },
      ],
      layout: "split",
      flip: false,
      media: [img("desktop-overlay-live", "A small recording bar on the desktop showing the words as they are spoken, over a notes window")],
    },
    {
      id: "words",
      eyebrow: "Words",
      title: "Teach it your names once.",
      bullets: [
        { icon: "ph-book-open-text", text: "A glossary of your spellings", more: "Say how a name should be written and what it is usually heard as, like heard as tomash, write Tomás. It applies after recognition and again after the cleanup." },
        { icon: "ph-graduation-cap", text: "Fix it once, learned for good", more: "Correct a finished dictation in History and the changed words are added to the glossary, with an Undo." },
        { icon: "ph-arrows-left-right", text: "The same rules on both apps", more: "SirSay Mobile and SirSay Desktop clean dictation by the same written rules." },
      ],
      layout: "pair",
      flip: true,
      media: [
        img("desktop-glossary", "SirSay Desktop's Glossary page listing names with the spellings they are heard as"),
        phone("phone-words", "SirSay Mobile's Words page listing the same kind of rules"),
      ],
    },
    {
      id: "history",
      eyebrow: "History",
      title: "Every dictation and every meeting, kept.",
      bullets: [
        { icon: "ph-record", text: "Record a whole meeting", more: "The Meeting shortcut records a whole meeting to disk and writes a timestamped .md file without pasting it." },
        { icon: "ph-users", text: "Your voice and theirs", more: "On Windows, system audio is recorded as a second track and the transcript lines are labelled Me and Them." },
        { icon: "ph-highlighter", text: "Changes stay visible", more: "History marks the words you changed and the words the cleanup changed, with the old words struck out." },
      ],
      layout: "wide",
      media: [img("desktop-history-meeting", "SirSay Desktop's History with a recorded meeting, its transcript lines labelled Me and Them, and recent dictations below")],
    },
  ],

  // Every line below is from the READMEs and the published releases of the two SirSay repos and the
  // upstream projects' own pages. `did` is what SirSay changed, so it only lists shipped features.
  credits: {
    id: "credits",
    eyebrow: "Credits",
    title: "Standing on good work.",
    lede: "Both apps are forks. Open a row to see what SirSay changed.",
    items: [
      {
        icon: "ph-android-logo",
        name: "parakeet-flow",
        by: "Victor Gafiatulin",
        tag: "Forked for Android",
        license: "MIT",
        line: "The app SirSay for Android started as.",
        did: [
          "A live words card that shows the words as you speak",
          "Cleanup with Gemma 4, on the phone",
          "A Words tab for the names and terms you use",
          "History with Edit, so a fix teaches the app",
          "A new look",
        ],
        links: [{ label: "parakeet-flow on GitHub", href: "https://github.com/gafiatulin/parakeet-flow" }],
      },
      {
        icon: "ph-windows-logo",
        name: "Handy",
        by: "CJ Pais",
        tag: "Forked for Windows",
        license: "MIT",
        line: "The app SirSay for Windows started as. The speech engine and nearly all the code are Handy's.",
        did: [
          "Cleanup by the same rules as Android, with a warm cleanup model and temperature 0",
          "A glossary, and History Edit that teaches it",
          "Fix last dictation",
          "Meeting recording",
          "Its own look, and updates from its own releases",
        ],
        links: [
          { label: "Handy on GitHub", href: "https://github.com/cjpais/Handy" },
          { label: "handy.computer", href: "https://handy.computer" },
        ],
        note: "If you like it, support the original.",
      },
      {
        icon: "ph-waveform",
        name: "Sherpa-ONNX and NVIDIA Parakeet",
        by: "k2-fsa and NVIDIA",
        tag: "Speech on Android",
        line: "Turns your voice into words on the phone.",
        did: ["The speech model is downloaded in the app, then runs on the device"],
        links: [
          { label: "Sherpa-ONNX on GitHub", href: "https://github.com/k2-fsa/sherpa-onnx" },
          { label: "Parakeet model", href: "https://huggingface.co/nvidia/parakeet-tdt-0.6b-v2" },
        ],
      },
      {
        icon: "ph-sparkle",
        name: "LiteRT-LM and Gemma",
        by: "Google",
        tag: "Cleanup on Android",
        line: "Tidies the words on the phone.",
        did: [
          "Gemma 4 rewrites self-corrections and spoken lists",
          "If the reply looks like an answer or takes over 30 seconds, your own words are used",
        ],
        links: [
          { label: "LiteRT-LM on GitHub", href: "https://github.com/google-ai-edge/LiteRT-LM" },
          { label: "Gemma 4 model", href: "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm" },
        ],
      },
    ],
  },

  // Snapshot of the desktop repo (the busier one, forked from Handy: the count includes Handy's own
  // history) from the GitHub API and `git log origin/main` on 2026-12-17. The page swaps in live numbers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-17",
    commits: 1026,
    lastCommit: "2026-12-17T17:35:50Z",
    since: "2025-02-03",
    weekly: [5, 12, 31, 10, 19, 19, 27, 10, 14, 10, 3, 11, 14, 0, 15, 8, 11, 5, 5, 27, 31, 2, 11, 8, 12, 31],
  },

  download: {
    title: "Get SirSay.",
    sub: "Free and open source. Forks of parakeet-flow and Handy, both MIT.",
    items: [
      {
        id: "android",
        icon: "ph-android-logo",
        label: "Android",
        detail: "Android 8+, arm64",
        asset: "SirSay-v[\\d.]+\\.apk$",
        repo: MOBILE,
        fallback: `https://github.com/${MOBILE}/releases/latest`,
        os: "Android",
      },
      {
        id: "windows",
        icon: "ph-windows-logo",
        label: "Windows",
        detail: "64-bit installer",
        asset: "x64-setup\\.exe$",
        repo: DESKTOP,
        fallback: `https://github.com/${DESKTOP}/releases/latest`,
        os: "Win",
      },
    ],
    // The releases card lists both apps together, newest first.
    releaseRepos: [
      { repo: MOBILE, branch: "joe/local", label: "SirSay for Android" },
      { repo: DESKTOP, branch: "main", label: "SirSay for Windows" },
    ],
    releasesTitle: "Latest releases",
    releases: [
      { title: "SirSay for Windows v0.11.2", date: "2026-12-17T17:59:26Z", url: `https://github.com/${DESKTOP}/releases/tag/v0.11.2` },
      { title: "SirSay for Android v1.1.5", date: "2026-12-17T17:45:59Z", url: `https://github.com/${MOBILE}/releases/tag/v1.1.5` },
      { title: "SirSay for Android v1.1.4", date: "2026-12-16T23:16:38Z", url: `https://github.com/${MOBILE}/releases/tag/v1.1.4` },
      { title: "SirSay for Windows v0.11.1", date: "2026-12-15T23:52:07Z", url: `https://github.com/${DESKTOP}/releases/tag/v0.11.1` },
    ],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${DESKTOP}`, icon: "ph-code" },
      { label: "Releases", href: DOWNLOAD, icon: "ph-tag" },
      { label: "Android source", href: `https://github.com/${MOBILE}`, icon: "ph-android-logo" },
    ],
  },
};
