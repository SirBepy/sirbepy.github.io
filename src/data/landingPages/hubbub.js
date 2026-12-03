// The site has two image formats: desktop (16:9, 2400x1350, here the TV) and phone (780x1688).
const tv = (file, alt) => ({ src: `/images/hubbub/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/hubbub/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/hubbub";
const LIVE = "https://hubbub.sirbepy.dev";
const GH = (repo, path) => `https://github.com/SirBepy/${repo}/blob/main/${path}`;
const SDK_PAGE = "/hubbub/sdk/";

const home = {
  nav: [
    { label: "Games", href: "#music-guesser" },
    { label: "Build one", href: "#build" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Play now", href: LIVE },
};

export const hubbub = {
  slug: "hubbub",
  name: "Hubbub",
  icon: "/images/hubbub/favicon.png",
  // The green of the app icon.
  theme: { accent: "#a3e635", accent2: "#5fa04e" },
  // Floating rings and discs: playful, and different from Conductor's constellation.
  background: "bubbles",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  ...home,

  hero: {
    eyebrow: "Free and open source",
    title: ["The TV runs the game.", "Phones are the controllers."],
    primary: { label: "Play now", href: LIVE, icon: "ph-play-circle" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
  },

  features: [
    {
      id: "music-guesser",
      eyebrow: "Music Guesser",
      title: "Name that tune, loud and fast.",
      bullets: [
        { icon: "ph-music-notes", text: "Four choices on every phone", more: "A clip plays and four choices land on every phone. Name the song or the artist before time runs out." },
        { icon: "ph-wifi-high", text: "A dropped phone keeps its seat", more: "Every player holds a reconnect token, so a phone that drops off the WiFi reclaims its seat instead of being kicked out." },
      ],
      layout: "pair",
      flip: true,
      media: [tv("desktop-16-who-sang", "Music Guesser on the TV: name the artist, with a cassette, a countdown and the scoreboard"), phone("phone-16-who-sang", "Music Guesser on a phone: who sang this, with four artist choices")],
    },
    {
      id: "split-opinions",
      eyebrow: "Split Opinions",
      title: "How do your friends really think?",
      bullets: [
        { icon: "ph-flag-banner", text: "Rank your top three of eight", more: "Pick a team, rank your top three of eight answers, then watch the board fill up." },
        { icon: "ph-qr-code", text: "Scan the code to join", more: "Scan the code on the TV with a phone, or type the four-letter room code. There is no account to make." },
      ],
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
    link: { label: "Read the SDK guide", href: SDK_PAGE },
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
      { label: "Source", href: `https://github.com/${REPO}` },
      { label: "Play", href: LIVE },
      { label: "SDK guide", href: SDK_PAGE },
    ],
  },

  // /hubbub/sdk/: what writing a game looks like. Every excerpt is copied from the tap-race game
  // and the SDK's own types (the file and line range sit in each caption's source link).
  docPage: {
    nav: [
      { label: "Parts", href: "#parts" },
      { label: "Rules", href: "#rules" },
      { label: "Views", href: "#views" },
      { label: "Run it", href: "#run" },
    ],
    cta: home.cta,
    eyebrow: "SDK",
    title: "Write a Hubbub game.",
    sub: "A game is its rules, a TV view and a phone controller. Plain data in, plain data out.",
    sections: [
      {
        id: "parts",
        eyebrow: "The shape",
        title: "Three parts and one wire.",
        lede: "The screen is authoritative for every game and the server only relays messages. The phone is a controller: it sends actions and draws what it is told.",
        parts: [
          { icon: "ph-list-checks", title: "Rules", text: "A GameLogic object: how a game starts, what an action does, who won. Pure functions over plain data." },
          { icon: "ph-television-simple", title: "TV view", text: "A React component that receives the game state and the players and draws the shared screen." },
          { icon: "ph-device-mobile", title: "Phone controller", text: "A React component that receives the same state plus a send function for the player's own actions." },
        ],
        code: [
          {
            file: "bundle.ts",
            caption: "The wire: one default export hands the three parts to the platform",
            source: GH("hubbub-game-tap-race", "src/bundle.ts"),
            text: `import { defineGameBundle } from "@hubbub/sdk/bundle";
import { tapRaceLogic } from "./logic.js";
import { TapRaceScreen } from "./screen.js";
import { TapRaceController } from "./controller.js";

export default defineGameBundle({
  logic: tapRaceLogic,
  Screen: TapRaceScreen,
  Controller: TapRaceController,
});`,
          },
        ],
      },
      {
        id: "rules",
        eyebrow: "Rules",
        title: "State in, new state out.",
        lede: "Return a new state object every time and never mutate the old one. Time arrives as ctx.now, so a game never calls Date.now().",
        code: [
          {
            file: "logic.ts",
            caption: "Tap Race's rules, shortened: the action it accepts, how it starts, what a tap does, who won",
            source: GH("hubbub-game-tap-race", "src/logic.ts"),
            text: `export const actionSchema = z.object({
  t: z.literal("tap"),
});

export const tapRaceLogic: GameLogic<TapRaceState, TapRaceAction> = {
  meta: { name: "Tap Race", minPlayers: 1, maxPlayers: 8, category: "Party", identityColors: [2, 4] },
  actionSchema,

  init: (players) => ({
    taps: freshTaps(players),
    target: TARGET,
    winnerId: null,
  }),

  onAction: (state, playerId, action) => {
    if (state.winnerId) return state;
    if (!(playerId in state.taps)) return state;
    if (action.t !== "tap") return state;

    const taps = { ...state.taps, [playerId]: state.taps[playerId] + 1 };
    const winnerId = taps[playerId] >= state.target ? playerId : null;
    return { ...state, taps, winnerId };
  },

  result: (state) => {
    if (!state.winnerId) return null;
    return { winnerId: state.winnerId, isDraw: false };
  },
};`,
          },
        ],
        fields: [
          { name: "meta", text: "Name, minimum and maximum players, optional category, description and identity colours." },
          { name: "actionSchema", text: "A zod schema. Everything a phone can send is validated against it." },
          { name: "init", text: "Builds the first state from the players in the room." },
          { name: "onAction", text: "Takes the state, who acted and the action, and returns the next state." },
          { name: "onPlayersChanged", text: "Keeps the state in step when players join, leave or reconnect." },
          { name: "result", text: "Returns the winner and standings once the game is over, and null while it is still going." },
          { name: "setup", text: "Optional. Async work before init, such as a fetch on the server." },
          { name: "nextDeadline, onTimeout", text: "Optional. A time when the state must change by itself, and what happens then." },
        ],
      },
      {
        id: "views",
        eyebrow: "Views",
        title: "The TV shows it. Phones send actions.",
        lede: "A phone never sends raw keys, only the game's own actions, so a game binds to what happens and not to a device.",
        code: [
          {
            file: "screen.tsx",
            caption: "The TV view receives the state and the players",
            source: GH("hubbub-game-tap-race", "src/screen.tsx"),
            text: `export function TapRaceScreen({ state, players }: TapRaceScreenProps) {
  useMotionStyles();
  const winner = state.winnerId ? (players.find((p) => p.id === state.winnerId) ?? null) : null;
  const highest = Math.max(0, ...players.map((p) => state.taps[p.id] ?? 0));
  const leaders = players.filter((p) => (state.taps[p.id] ?? 0) === highest);
  const soleLeaderId = highest > 0 && leaders.length === 1 ? leaders[0].id : null;`,
          },
          {
            file: "controller.tsx",
            caption: "The phone controller gets the same state and a send function",
            source: GH("hubbub-game-tap-race", "src/controller.tsx"),
            text: `export type TapRaceControllerProps = {
  state: TapRaceState;
  playerId: string;
  players: Player[];
  send: (action: TapRaceAction) => void;
};

<GlowButton
  colorHex={yourColor}
  height={200}
  label="TAP"
  onClick={() => {
    send({ t: "tap" });
    vibrate(10);
  }}
  disabled={gameOver || !you}
/>`,
          },
        ],
      },
      {
        id: "run",
        eyebrow: "Run it",
        title: "Test it, register it, play it.",
        lede: "Hubbub's SDK is a workspace package, not on npm yet: a game lives in its own repo beside a checkout of hubbub and links the SDK from there.",
        steps: [
          "Copy the tap-race repo as a template and rename it hubbub-game-<id>; its README lists what to find and replace.",
          "Run pnpm typecheck and pnpm test in the game's folder (the tests use vitest).",
          "Add one entry for the game to EXTERNAL_GAMES in packages/games-manifest/scripts/generate.mjs in the hubbub repo.",
          "Start hubbub's dev stack with pnpm dev:all and open the room on a TV and a phone.",
        ],
        links: [
          { label: "SDK types", href: GH("hubbub", "packages/sdk/src/types.ts") },
          { label: "Tap Race, the template", href: "https://github.com/SirBepy/hubbub-game-tap-race" },
          { label: "Game registry", href: GH("hubbub", "packages/games-manifest/scripts/generate.mjs") },
          { label: "Hubbub on GitHub", href: `https://github.com/${REPO}` },
        ],
      },
    ],
  },
};
