// The site has two image formats: desktop (16:9, 2400x1350, here the TV) and phone (780x1688).
const tv = (file, alt) => ({ src: `/images/hubbub/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/hubbub/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/hubbub";
const LIVE = "https://hubbub.sirbepy.dev";
const SDK = `https://github.com/${REPO}/blob/main/packages/sdk/src/types.ts`;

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
  },

  marquee: [
    { icon: "ph-device-mobile", title: "Phones as controllers", text: "Nothing to install", more: "The TV shows the game and every phone is a controller. It all runs in the browser, so there is nothing to install." },
    { icon: "ph-music-notes", title: "Music Guesser", text: "Name that tune", more: "A clip plays and four choices land on every phone. Pick the song before the next one starts.", shot: tv("music-tv-in-game", "Music Guesser on the TV") },
    { icon: "ph-flag-banner", title: "Split Opinions", text: "Rank it, as teams", more: "Pick a team, rank your top three of eight answers, then watch the board fill up.", shot: tv("split-tv-answering", "Split Opinions on the TV") },
    { icon: "ph-grid-nine", title: "Tic-Tac-Toe", text: "Two players, one board", more: "The classic, played on the TV with two phones as the controllers." },
    { icon: "ph-squares-four", title: "Ultimate Tic-Tac-Toe", text: "A board of boards", more: "Nine small boards make up one big one. Win three small boards in a row to win the game." },
    { icon: "ph-users-three", title: "Player limits per game", text: "Each game sets its own", more: "A game declares its own minimum and maximum number of players, and the framework supplies a default." },
    { icon: "ph-qr-code", title: "Scan to join", text: "Or type four letters", more: "Scan the code on the TV with a phone, or type the four-letter room code. There is no account to make." },
    { icon: "ph-wifi-high", title: "WiFi blips are fine", text: "Same seat on reconnect", more: "Every player holds a reconnect token, so a phone that drops off the WiFi reclaims its seat instead of being kicked out." },
    { icon: "ph-television-simple", title: "The screen is the game", text: "One source of truth", more: "The TV renders everything and is authoritative for every game. The server only relays messages, tracks who is in the room and handles reconnects." },
    { icon: "ph-hand-pointing", title: "Phones send actions", text: "Not raw keys", more: "A controller sends logical actions like select, never raw keys, so a game binds to actions rather than to a device." },
    { icon: "ph-browser", title: "Controllers are a web app", text: "No store, no install", more: "Phones run a web app (PWA), not a native one, so joining is a link away." },
    { icon: "ph-plugs-connected", title: "Swappable transport", text: "WebSocket today", more: "Games only ever see a transport interface. WebSocket is the default; WebRTC is planned behind the same interface." },
    { icon: "ph-house-line", title: "Self-host it", text: "Your network or the cloud", more: "Run it on your own network with a zero-cost host app, or in the cloud on a Cloudflare Worker with Durable Objects. Game code is identical in both." },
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
    flip: true,
    eyebrow: "For developers",
    title: "Add your own game.",
    body: "A game is its rules, a TV view and a phone controller, written against @hubbub/sdk in its own repo.",
    // The SDK folder has no README, so the link goes to the file that defines a game's rules.
    link: { label: "Read the SDK", href: SDK },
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
      { label: "SDK", href: SDK, icon: "ph-puzzle-piece" },
    ],
  },
};
