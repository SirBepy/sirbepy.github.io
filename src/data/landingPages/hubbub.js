const img = (file, w, h, alt) => ({ src: `/images/hubbub/${file}.webp`, w, h, alt });
const tv = (file, alt) => img(file, 2400, 1350, alt);
const phone = (file, alt) => img(file, 780, 1688, alt);

const REPO = "SirBepy/hubbub";
const LIVE = "https://hubbub.sirbepy.dev";

export const hubbub = {
  slug: "hubbub",
  name: "Hubbub",
  icon: "/images/hubbub/favicon.png",
  theme: { accent: "#e4b33c", accent2: "#5fa04e" },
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
    { icon: "ph-device-mobile", title: "Phones as controllers", text: "Nothing to install" },
    { icon: "ph-music-notes", title: "Music Guesser", text: "Name that tune" },
    { icon: "ph-flag-banner", title: "Split Opinions", text: "Rank it, as teams" },
    { icon: "ph-users-three", title: "Up to 16 players", text: "Join mid-game" },
    { icon: "ph-qr-code", title: "Scan to join", text: "Or type four letters" },
    { icon: "ph-wifi-high", title: "WiFi blips are fine", text: "Same seat on reconnect" },
    { icon: "ph-house-line", title: "Self-host it", text: "Your network or the cloud" },
    { icon: "ph-puzzle-piece", title: "Add your own game", text: "Built on the SDK" },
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

  gallery: {
    title: "On the TV and in your hand.",
    note: "Every screen shows invented players.",
    items: [
      { ...tv("music-tv-in-game", "Music Guesser"), caption: "Music Guesser" },
      { ...tv("music-tv-answering", "Music Guesser round"), caption: "Music Guesser, mid-round" },
      { ...tv("split-tv-teams", "Split Opinions teams"), caption: "Split Opinions: pick a team" },
      { ...tv("split-tv-answering", "Split Opinions question"), caption: "Split Opinions: the question" },
      { ...tv("split-tv-reveal", "Split Opinions board"), caption: "Split Opinions: the board" },
      { ...tv("split-tv-podium", "Split Opinions result"), caption: "Split Opinions: the result" },
      { ...phone("music-phone-answering", "Phone Music Guesser"), caption: "Phone: Music Guesser", kind: "phone" },
      { ...phone("split-phone-answering-picked", "Phone Split Opinions"), caption: "Phone: ranking", kind: "phone" },
      { ...phone("split-phone-guessing", "Phone Split Opinions waiting"), caption: "Phone: watch the board", kind: "phone" },
      { ...phone("split-phone-podium", "Phone Split Opinions result"), caption: "Phone: your result", kind: "phone" },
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
  },

  closing: {
    title: "Grab a few friends.",
    sub: "The room is open right now.",
    primary: { label: "Play now", href: LIVE, icon: "ph-play-circle" },
  },

  footer: {
    links: [
      { label: "Play", href: LIVE, icon: "ph-play-circle" },
      { label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" },
      { label: "SDK", href: `https://github.com/${REPO}/tree/main/packages/sdk`, icon: "ph-puzzle-piece" },
    ],
  },
};
