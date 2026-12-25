// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688).
const img = (file, alt) => ({ src: `/images/no-sleep/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/no-sleep/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/no_sleep";
const LIVE = "https://sirbepy.github.io/no_sleep/";

// The slug has a hyphen so this page never shadows the app itself at sirbepy.github.io/no_sleep/.
export const noSleep = {
  slug: "no-sleep",
  name: "No Sleep",
  icon: "/images/no-sleep/favicon.png",
  // The app's violet theme colour, and a lighter take on the blue of its pulsing background.
  theme: { accent: "#9d7dfc", accent2: "#5b6fe0" },
  // Rings spreading slowly from the middle, like the page's own breathing pulse.
  background: "pulse",
  repo: REPO,
  branch: "master",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Awake", href: "#awake" },
    { label: "History", href: "#history" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Open No Sleep", href: LIVE },

  hero: {
    eyebrow: "A web page that keeps your computer awake",
    title: ["Open a tab.", "Your PC stays awake."],
    primary: { label: "Open No Sleep", href: LIVE, icon: "ph-moon" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Nothing to install",
  },

  features: [
    {
      id: "awake",
      eyebrow: "Awake",
      title: "A timer counts while the screen stays on.",
      bullets: [
        { icon: "ph-sun", text: "The browser's own wake lock", more: "No Sleep asks the browser for a screen wake lock and asks again whenever the tab comes back into view." },
        { icon: "ph-speaker-simple-none", text: "Still awake in a background tab", more: "While the tab is hidden it plays silent audio and keeps a small task running every 30 seconds, so the computer does not count as idle." },
        { icon: "ph-pause", text: "Pause the timer, not the lock", more: "Pausing stops the count only. The page says so: the timer is paused, the PC stays awake. The time is editable, hours, minutes and seconds." },
      ],
      layout: "phones",
      media: [
        phone("phone-timer", "No Sleep on a phone, a timer running at three hours and twelve minutes"),
        phone("phone-paused", "The timer paused, with the note that No Sleep is still keeping the PC awake"),
      ],
    },
    {
      id: "history",
      eyebrow: "History",
      title: "Every day it kept your PC awake, on a calendar.",
      bullets: [
        { icon: "ph-google-logo", text: "Sign in to keep a history", more: "Sign in with Google and each session is saved to your account. Without an account nothing is saved." },
        { icon: "ph-calendar-dots", text: "A month at a glance", more: "History shows a month of daily totals. Pick a day for the exact hours it ran, or add an entry for a day you missed." },
        { icon: "ph-clock-clockwise", text: "Picks up where you left off", more: "Open the page again on the same day and the timer resumes from today's last session." },
      ],
      layout: "pair",
      flip: true,
      media: [
        img("history-day", "The No Sleep history on a desktop: a month of daily totals, with one day opened to its exact hours"),
        phone("phone-history", "The same history calendar on a phone"),
      ],
    },
  ],

  // A snapshot taken on 2026-12-25 from `git log master` and the GitHub API.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-25",
    commits: 41,
    lastCommit: "2026-11-16T17:17:27Z",
    since: "2025-04-03",
    weekly: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 16, 1, 3, 0, 0, 0, 0, 0],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}` },
      { label: "Play", href: LIVE },
    ],
  },
};
