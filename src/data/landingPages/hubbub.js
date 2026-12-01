const img = (file, w, h, alt) => ({ src: `/images/hubbub/${file}.webp`, w, h, alt });
const tv = (file, alt) => img(file, 2400, 1350, alt);
const phone = (file, alt) => img(file, 780, 1688, alt);

const REPO = "SirBepy/hubbub";
const LIVE = "https://hubbub.sirbepy.dev";

export const hubbub = {
  slug: "hubbub",
  name: "Hubbub",
  theme: { accent: "#e4b33c", accent2: "#5fa04e" },
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "How it works", href: "#how" },
    { label: "Games", href: "#games" },
    { label: "Gallery", href: "#gallery" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Play now", href: LIVE },

  hero: {
    eyebrow: "Party games for the couch",
    title: ["The TV runs the game.", "Phones are the controllers."],
    sub: "Open Hubbub on a big screen, scan the code with a phone and play. Nothing to install, no account to make.",
    primary: { label: "Play now", href: LIVE, icon: "ph-play-circle" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Free and open source, runs in any browser",
    desktop: tv("music-tv-answering", "Music Guesser on the TV: a cassette, four song choices and a live scoreboard"),
    phone: phone("music-phone-answering", "A phone showing four song choices to tap"),
  },

  stats: [
    { id: "commits", label: "commits", live: "commits", value: 267, format: "number" },
    { id: "games", label: "games to play", value: 3, format: "number" },
    { id: "players", label: "players per room", text: "up to 16" },
    { id: "license", label: "license", text: "MIT" },
  ],

  steps: {
    id: "how",
    eyebrow: "How it works",
    title: "From \"let's play something\" to playing in a minute.",
    items: [
      { icon: "ph-monitor", title: "Open it on the big screen", text: "A TV or a laptop browser becomes the game board and shows the room code." },
      { icon: "ph-qr-code", title: "Scan or type the code", text: "Everyone joins from their own phone with the QR code or four letters, even mid-game." },
      { icon: "ph-game-controller", title: "Play", text: "The host picks a game and the whole room plays it together." },
    ],
    media: {
      tv: tv("tv-lobby", "The Hubbub TV lobby with the room code, a QR code, the game catalogue and four players at the table"),
      phone: phone("phone-lobby", "The host's phone in the lobby with a Play button for the chosen game"),
    },
  },

  gamesIntro: {
    id: "games",
    eyebrow: "Games",
    title: "Three games, one room.",
    body: "Hubbub is a platform, not a single game. Every game is its own small package that plugs into the same rooms, lobby and controllers.",
  },

  features: [
    {
      id: "tap-race",
      eyebrow: "Tap Race",
      title: "A thumb-powered sprint.",
      body: "One giant button per phone. Tap as fast as you can: the first player to 20 taps wins, and everyone watches the race on the TV.",
      bullets: [
        { icon: "ph-users-three", text: "1 to 8 players" },
        { icon: "ph-lightning", text: "Scores update live on the big screen" },
      ],
      layout: "pair",
      media: [tv("tap-race-tv", "Tap Race on the TV with a live score card per player"), phone("tap-race-phone", "Tap Race on a phone: one big TAP button and a score")],
    },
    {
      id: "music-guesser",
      eyebrow: "Music Guesser",
      title: "Name that tune, loud and fast.",
      body: "A cassette plays a clip and four choices land on every phone. Pick the song before the next track starts. The host tunes the song pool, rounds and clip length first.",
      bullets: [
        { icon: "ph-music-notes", text: "1 to 16 players" },
        { icon: "ph-sliders-horizontal", text: "Song pool, rounds and clip length are yours to set" },
      ],
      layout: "pair",
      flip: true,
      media: [tv("music-tv-in-game", "Music Guesser on the TV: a red cassette and the scoreboard"), phone("music-phone-answering", "Music Guesser on a phone with four song choices")],
    },
    {
      id: "split-opinions",
      eyebrow: "Split Opinions",
      title: "Find out how your friends really think.",
      body: "Pick a team, get a question with eight answers and rank your top three on your phone. Then watch the board fill up as the teams find out who thinks alike.",
      bullets: [
        { icon: "ph-flag-banner", text: "2 to 16 players, in teams" },
        { icon: "ph-ranking", text: "Rank your top three, best first" },
      ],
      layout: "pair",
      media: [tv("split-tv-answering", "Split Opinions on the TV: a question with eight answers and a ranked counter"), phone("split-phone-answering-picked", "Split Opinions on a phone with three answers ranked")],
    },
  ],

  more: {
    title: "Built to survive a real living room.",
    items: [
      { icon: "ph-device-mobile", title: "Phones, not gamepads", text: "Controllers are a web app. Input is sent as simple actions, never raw keys." },
      { icon: "ph-wifi-high", title: "WiFi blips are fine", text: "Every player holds a reconnect token, so a dropped connection gets the same seat back." },
      { icon: "ph-house-line", title: "Self-host it", text: "Run it on your own network with the desktop host app, or in the cloud on Cloudflare Workers." },
      { icon: "ph-puzzle-piece", title: "Add your own game", text: "A game is three parts: server logic, a screen view and a controller view." },
    ],
  },

  gallery: {
    title: "On the TV and in your hand.",
    note: "Every screen shows invented players.",
    items: [
      { ...tv("tv-lobby", "Lobby"), caption: "TV lobby" },
      { ...tv("tap-race-tv", "Tap Race"), caption: "Tap Race" },
      { ...tv("music-tv-in-game", "Music Guesser"), caption: "Music Guesser" },
      { ...tv("music-tv-answering", "Music Guesser round"), caption: "Music Guesser, mid-round" },
      { ...tv("split-tv-teams", "Split Opinions teams"), caption: "Split Opinions: pick a team" },
      { ...tv("split-tv-answering", "Split Opinions question"), caption: "Split Opinions: the question" },
      { ...tv("split-tv-reveal", "Split Opinions board"), caption: "Split Opinions: the board" },
      { ...tv("split-tv-podium", "Split Opinions result"), caption: "Split Opinions: the result" },
      { ...phone("phone-lobby", "Phone lobby"), caption: "Phone: lobby", kind: "phone" },
      { ...phone("tap-race-phone", "Phone Tap Race"), caption: "Phone: Tap Race", kind: "phone" },
      { ...phone("music-phone-answering", "Phone Music Guesser"), caption: "Phone: Music Guesser", kind: "phone" },
      { ...phone("split-phone-answering-picked", "Phone Split Opinions"), caption: "Phone: ranking", kind: "phone" },
      { ...phone("split-phone-guessing", "Phone Split Opinions waiting"), caption: "Phone: watch the board", kind: "phone" },
      { ...phone("split-phone-podium", "Phone Split Opinions result"), caption: "Phone: your result", kind: "phone" },
    ],
  },

  download: {
    id: "play",
    title: "Ready when you are.",
    sub: "Play in your browser right now, or run your own copy.",
    items: [
      { id: "play", icon: "ph-play-circle", label: "Play now", detail: "Opens hubbub.sirbepy.dev", href: LIVE, primary: true },
      { id: "source", icon: "ph-github-logo", label: "Self-host", detail: "Source and setup guide", href: `https://github.com/${REPO}#-getting-started` },
    ],
  },

  // A snapshot taken on 2026-12-01 from the GitHub API and `git log origin/main`.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-01",
    commits: 267,
    lastCommit: "2026-11-01T19:40:33Z",
    since: "2026-06-24",
    weekly: [0, 0, 0, 58, 1, 0, 0, 0, 21, 56, 4, 38, 6, 60, 0, 0, 0, 0, 7, 0, 9, 7, 0, 0, 0, 0],
    listTitle: "Latest commits",
    list: [
      { title: "REFACTOR: take the sandbox dev origins from build-assets instead of repeating the literals", date: "2026-11-01T19:40:33Z", url: `https://github.com/${REPO}/commit/6430668` },
      { title: "FIX: replay a rematch's launch into the frame that mounts after the end-of-round screen", date: "2026-11-01T19:40:25Z", url: `https://github.com/${REPO}/commit/8fe54aa` },
      { title: "FIX: serve the sandbox frame at frame.html instead of 307-redirecting it to /frame", date: "2026-11-01T19:22:59Z", url: `https://github.com/${REPO}/commit/ff86500` },
      { title: "FIX: deliver a sandboxed game's launch when its frame connects before gameLaunch arrives", date: "2026-11-01T19:22:52Z", url: `https://github.com/${REPO}/commit/6b393d7` },
    ],
    listFrom: "commits",
  },

  footer: {
    line: "Made by Josip Mužić.",
    links: [
      { label: "Play", href: LIVE },
      { label: "GitHub", href: `https://github.com/${REPO}` },
      { label: "Portfolio", href: "/" },
    ],
  },
};
