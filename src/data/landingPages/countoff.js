// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688).
const img = (file, alt) => ({ src: `/images/countoff/${file}.webp`, w: 2400, h: 1350, alt });
const phone = (file, alt) => ({ src: `/images/countoff/${file}.webp`, w: 780, h: 1688, alt, kind: "phone" });

const REPO = "SirBepy/countoff";
// The Firebase host is the app's canonical address: it is the one with the sign-in redirect
// registered, and the Android shell points at it too.
const LIVE = "https://generic-sirbepy-project.firebaseapp.com/";

export const countoff = {
  slug: "countoff",
  name: "Countoff",
  icon: "/images/countoff/favicon.png",
  // The violet of the app icon and its accent, and a deeper violet beside it.
  theme: { accent: "#7c5cff", accent2: "#5e4ae3" },
  // Rows of eight ticks with a beat running through them: the 8-counts the app lays a song out in.
  background: "counts",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Sheet", href: "#sheet" },
    { label: "Floor", href: "#floor" },
    { label: "Rehearse", href: "#rehearse" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Open Countoff", href: LIVE },

  hero: {
    eyebrow: "Free and open source",
    title: ["Plan the dance", "on your song's own beat."],
    primary: { label: "Open Countoff", href: LIVE, icon: "ph-play-circle" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
  },

  features: [
    {
      id: "sheet",
      eyebrow: "The sheet",
      title: "Your song, laid out in 8-counts.",
      bullets: [
        { icon: "ph-metronome", text: "It finds the tempo, you tap the 1", more: "Countoff detects the tempo from the audio and you confirm the downbeat with one tap. BPM and the 1 both stay editable, because a detector that is 0.3 BPM out drifts across a four-minute song." },
        { icon: "ph-microphone-stage", text: "Lyrics along every row", more: "Lyrics come from LRCLIB with timestamps, or you paste them in. A per-song offset re-aligns lyrics that were timed against the original release rather than your cut." },
        { icon: "ph-music-notes-plus", text: "One medley, many songs", more: "Mark where each song starts and where the DJ transitions, drops and breaks land. Each song keeps its own tempo, downbeat and lyrics." },
      ],
      layout: "wide",
      media: [img("sheet", "The Countoff sheet: a three-song medley laid out in 8-counts with lyrics above each row and moves placed underneath")],
    },
    {
      id: "moves",
      eyebrow: "Moves",
      title: "Drag across counts, pick a move.",
      bullets: [
        { icon: "ph-squares-four", text: "About 40 moves built in", more: "From step-touch to the Macarena, each with a beat length and an energy level. Add your own, link a video that shows how one goes, and rename or retime anything." },
        { icon: "ph-selection-plus", text: "A selection fills with repeats", more: "Drag across counts, then click a move: a 2-beat move across two bars becomes four repeats. Shift-click a second move to alternate A B A B." },
        { icon: "ph-user-focus", text: "Every dancer reads their own sheet", more: "Name a dancer or a group on a placed move and it is theirs on exactly the counts it covers. Pick a name and the whole app answers one question: what do I do, and where do I stand." },
      ],
      layout: "pair",
      flip: true,
      media: [
        img("sheet-dancer", "The sheet read as one dancer, Theo, whose own Robot replaces the move everyone else does"),
        phone("phone-sheet-dancer", "The same dancer's sheet on a phone"),
      ],
    },
    {
      id: "floor",
      eyebrow: "Floor",
      title: "Drag each dancer to where they land.",
      bullets: [
        { icon: "ph-map-pin", text: "The count is the arrival", more: "Scrub to a count and drag someone to where they have to be on it. The walk is fitted into the bar in front of it, so a cue reads on the drop, Mia is front centre." },
        { icon: "ph-rows", text: "A lane for every dancer", more: "Every walk is a block on that dancer's own lane in the timeline under the floor, with the sheet's moves in a lane above. Click a walk to jump to where it lands." },
        { icon: "ph-person-simple-walk", text: "Playback walks them there", more: "Playback animates the crosses rather than snapping everyone into place on the beat." },
      ],
      layout: "wide",
      media: [img("floor", "The Countoff floor: six dancers on a grid facing the audience, with a timeline lane per dancer underneath")],
    },
    {
      id: "rehearse",
      eyebrow: "Rehearse",
      title: "The next move, big enough to read mid-step.",
      bullets: [
        { icon: "ph-repeat", text: "Loop it, with a click", more: "Full-screen mode shows the current move large, the lyric, an 8-count pulse and what comes next. Loop a section and turn on the click." },
        { icon: "ph-gauge", text: "Slow to 60% at the same pitch", more: "Slow the song down to learn a part without the pitch dropping." },
        { icon: "ph-wifi-slash", text: "Runs offline on a phone", more: "Add it to your home screen and it runs offline, which matters at a venue with no signal. Audio keeps playing with the screen locked." },
      ],
      layout: "pair",
      media: [
        img("rehearse", "Rehearse mode: the current move in large letters above a strip of the moves to come, with the dancers on a small floor"),
        phone("phone-rehearse", "Rehearse mode on a phone, showing who is moving and the next moves"),
      ],
    },
  ],

  // A snapshot taken on 2026-12-25 from `git log main`; the page swaps in live numbers when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2026-12-25",
    commits: 194,
    lastCommit: "2026-12-25T02:16:48Z",
    since: "2026-08-26",
    weekly: [0, 0, 0, 0, 0, 0, 0, 0, 23, 98, 38, 0, 17, 0, 7, 0, 2, 0, 2, 0, 0, 0, 0, 0, 0, 7],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}` },
      { label: "Play", href: LIVE },
    ],
  },
};
