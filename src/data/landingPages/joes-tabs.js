// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688).
const img = (file, alt) => ({ src: `/images/joes-tabs/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/joes-tabs/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/joes_tabs";
const LIVE = "https://sirbepy.github.io/joes_tabs/";

// The slug has a hyphen so this page never shadows the app itself at sirbepy.github.io/joes_tabs/.
export const joesTabs = {
  slug: "joes-tabs",
  name: "Joe's Tabs",
  icon: "/images/joes-tabs/favicon.png",
  // The app's own orange and the deeper rust beside it.
  theme: { accent: "#F5A623", accent2: "#D9822B" },
  // Sets of six strings that ring when the pointer plucks them.
  background: "strings",
  repo: REPO,
  branch: "master",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Songs", href: "#songs" },
    { label: "Play", href: "#play" },
    { label: "Chords", href: "#chords" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Open Joe's Tabs", href: LIVE },

  hero: {
    eyebrow: "A songbook for ukulele and guitar",
    title: ["The chords sit", "right over the words."],
    primary: { label: "Open Joe's Tabs", href: LIVE, icon: "ph-play-circle" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Web and Android",
  },

  features: [
    {
      id: "songs",
      eyebrow: "Songs",
      title: "Pick a song and start strumming.",
      bullets: [
        { icon: "ph-music-notes", text: "Public-domain songs", more: "A catalog of public-domain songs with a trending list, and search by song or artist." },
        { icon: "ph-funnel", text: "Ukulele or guitar", more: "Pick your instrument when you start. The catalog filters by it, and every song switches between the two with one toggle." },
        { icon: "ph-heart", text: "Favorites, offline", more: "Heart a song to keep it. Favorites and the last 20 songs you opened are cached on the device, and favorites are never evicted." },
      ],
      layout: "pair",
      media: [
        img("song", "A song in Joe's Tabs on a desktop browser: chords over the lyrics, with the chord diagrams beside them"),
        phone("phone-home", "The Joe's Tabs home screen on a phone, with three hearted songs"),
      ],
    },
    {
      id: "play",
      eyebrow: "Play",
      title: "Change the key without stopping.",
      bullets: [
        { icon: "ph-arrows-down-up", text: "Transpose in one tap", more: "Every chord in the song moves with the key, and the diagrams follow." },
        { icon: "ph-scroll", text: "Autoscroll at your speed", more: "The song scrolls on its own while you play, at a speed you set." },
        { icon: "ph-hand-tap", text: "Controls in one sheet", more: "Instrument, transpose, autoscroll and the chord strip all live behind one floating button, so the song keeps the whole screen." },
      ],
      layout: "phones",
      media: [
        phone("phone-song", "Amazing Grace in Joe's Tabs on a phone, chords over the lyrics with a strip of ukulele diagrams"),
        phone("phone-controls", "The controls sheet open over the song, transposed up two steps to the key of A"),
      ],
    },
    {
      id: "chords",
      eyebrow: "Chords and tuner",
      title: "A chord book and a tuner in the same app.",
      bullets: [
        { icon: "ph-hand", text: "Every shape you need", more: "Pick a root and a quality to see the fingering, or browse them all, for ukulele and guitar." },
        { icon: "ph-microphone", text: "Tune with the mic", more: "The tuner listens through the microphone and shows how far the string is from the note. It plays a reference tone too, to tune by ear." },
        { icon: "ph-cloud-arrow-up", text: "An account is optional", more: "Sign in with email and your favorites follow you between the web and the phone. Without an account they stay on the device." },
      ],
      layout: "phones",
      media: [
        phone("phone-chords", "The chords dictionary on a phone, showing the G7 shape on a ukulele"),
        phone("phone-tuner", "The tuner on a phone, hearing a G4 a few cents sharp"),
      ],
    },
  ],

  // A snapshot taken on 2026-12-25 from `git log master` and the GitHub API.
  // The page paints this first and swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-25",
    commits: 138,
    lastCommit: "2026-10-30T17:11:59Z",
    since: "2026-05-30",
    weekly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 18, 19, 0, 0, 0, 0, 0, 0, 0, 0],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}` },
      { label: "Play", href: LIVE },
      { label: "Releases", href: `https://github.com/${REPO}/releases` },
      { label: "Privacy", href: "https://sirbepy.github.io/joes_tabs/privacy.html" },
    ],
  },
};
