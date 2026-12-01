// The site has two image formats: desktop (16:9, 2400x1350, here the TV) and phone (780x1688).
const tv = (file, alt) => ({ src: `/images/hubbub/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/hubbub/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/hubbub";
const LIVE = "https://hubbub.sirbepy.dev";

export const hubbub = {
  slug: "hubbub",
  name: "Hubbub",
  icon: "/images/hubbub/favicon.png",
  // The green of the app icon.
  theme: { accent: "#a3e635", accent2: "#5fa04e" },
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Games", href: "#games" },
    { label: "Build one", href: "#build" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Play now", href: LIVE },

  hero: {
    eyebrow: "Free and open source",
    title: ["The TV runs the game.", "Phones are the controllers."],
    sub: "Open Hubbub on a big screen, scan the code with a phone and play. Nothing to install.",
    primary: { label: "Play now", href: LIVE, icon: "ph-play-circle" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Runs in any browser",
    desktop: tv("music-tv-answering", "Music Guesser on the TV: a cassette, four song choices and a live scoreboard"),
  },

  marquee: [
    { icon: "ph-device-mobile", title: "Phones as controllers", text: "Nothing to install", more: "The TV shows the game and every phone is a controller. It all runs in the browser, so there is nothing to install." },
    { icon: "ph-music-notes", title: "Music Guesser", text: "Name that tune", more: "A clip plays and four choices land on every phone. Pick the song before the next one starts.", shot: tv("music-tv-in-game", "Music Guesser on the TV") },
    { icon: "ph-flag-banner", title: "Split Opinions", text: "Rank it, as teams", more: "Pick a team, rank your top three of eight answers, then watch the board fill up.", shot: tv("split-tv-answering", "Split Opinions on the TV") },
    { icon: "ph-users-three", title: "Up to 16 players", text: "Join mid-game", more: "A room holds up to 16 players, and a latecomer can join while a game is running." },
    { icon: "ph-qr-code", title: "Scan to join", text: "Or type four letters", more: "Scan the code on the TV with a phone, or type the four-letter room code." },
    { icon: "ph-wifi-high", title: "WiFi blips are fine", text: "Same seat on reconnect", more: "A phone that drops off the WiFi gets its seat back when it reconnects." },
    { icon: "ph-house-line", title: "Self-host it", text: "Your network or the cloud", more: "Run Hubbub on your own network or in the cloud." },
    { icon: "ph-puzzle-piece", title: "Add your own game", text: "Built on the SDK", more: "A game is its rules, a TV view and a phone controller, written against the SDK in its own repo." },
  ],

  gamesIntro: {
    id: "games",
    eyebrow: "Games",
    title: "Pick a game.",
    body: "Every game is its own small package that plugs into the same rooms and controllers.",
  },

  features: [
    {
      id: "music-guesser",
      eyebrow: "Music Guesser",
      title: "Name that tune, loud and fast.",
      body: "A clip plays and four choices land on every phone. Pick the song before the next one starts.",
      layout: "pair",
      flip: true,
      media: [tv("music-tv-in-game", "Music Guesser on the TV: a red cassette and the scoreboard"), phone("music-phone-answering", "Music Guesser on a phone with four song choices")],
    },
    {
      id: "split-opinions",
      eyebrow: "Split Opinions",
      title: "How do your friends really think?",
      body: "Pick a team, rank your top three of eight answers, then watch the board fill up.",
      layout: "pair",
      media: [tv("split-tv-answering", "Split Opinions on the TV: a question with eight answers and a ranked counter"), phone("split-phone-answering-picked", "Split Opinions on a phone with three answers ranked")],
    },
  ],

  // Hubbub takes outside games, so the page shows what writing one looks like.
  build: {
    id: "build",
    eyebrow: "For developers",
    title: "Add your own game.",
    body: "A game is its rules, a TV view and a phone controller, written against @hubbub/sdk in its own repo.",
    link: { label: "Read the SDK", href: `https://github.com/${REPO}/tree/main/packages/sdk` },
    code: {
      file: "logic.ts",
      caption: "A shortened example of a game's rules written with the Hubbub SDK",
      text: `export const myGame: GameLogic<State, Action> = {
  meta: { name: "My Game", minPlayers: 1, maxPlayers: 8 },
  actionSchema,

  init: (players) => ({
    taps: Object.fromEntries(players.map((p) => [p.id, 0])),
    winnerId: null,
  }),

  onAction: (state, playerId, action) => {
    if (state.winnerId) return state;
    const taps = { ...state.taps, [playerId]: state.taps[playerId] + 1 };
    return { ...state, taps, winnerId: taps[playerId] >= 20 ? playerId : null };
  },

  result: (state) =>
    state.winnerId ? { winnerId: state.winnerId, isDraw: false } : null,
};`,
    },
  },

  // A snapshot taken on 2026-12-01 from the GitHub API and `git log origin/main`.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-01",
    commits: 267,
    lastCommit: "2026-11-01T19:40:33Z",
    since: "2026-06-24",
    weekly: [0, 0, 0, 58, 1, 0, 0, 0, 21, 56, 4, 38, 6, 60, 0, 0, 0, 0, 7, 0, 9, 7, 0, 0, 0, 0],
  },

  footer: {
    links: [
      { label: "Play", href: LIVE, icon: "ph-play-circle" },
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "SDK", href: `https://github.com/${REPO}/tree/main/packages/sdk`, icon: "ph-puzzle-piece" },
    ],
  },
};
