// Every shot is the real board running on made-up data (a pretend person, Sam Rivera). Desktop only:
// the board is a local desktop app, so there are no phone frames.
const img = (file, alt) => ({ src: `/images/sirjobsalot/${file}.webp`, w: 2400, h: 1350, alt });

// The public copy of the project. Links go live once that repo is published.
const REPO = "SirBepy/sirjobsalot";

export const sirjobsalot = {
  slug: "sirjobsalot",
  name: "sirjobsalot",
  icon: "/images/sirjobsalot/favicon.png",
  // The amber and emerald of the app icon.
  theme: { accent: "#f59e0b", accent2: "#34d399" },
  // Slow rising sparks; Conductor has constellation, Hubbub bubbles, Pomodoro waves.
  background: "embers",
  repo: REPO,
  branch: "main",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Start", href: "#start" },
    { label: "Interview", href: "#interview" },
    { label: "Notes", href: "#notes" },
    { label: "Apply", href: "#apply" },
    { label: "Safety", href: "#safety" },
  ],
  cta: { label: "Get it on GitHub", href: `https://github.com/${REPO}` },
  // No downloads and no commit history worth charting yet: no activity or download section.
  activityOnHome: false,

  hero: {
    eyebrow: "Free and open source",
    title: ["Stop searching for jobs.", "Let your AI do it."],
    primary: { label: "Get it on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    secondary: { label: "See how it works", href: "#interview", icon: "ph-arrow-down" },
    meta: "Runs on your own computer, with your own AI assistant",
  },

  features: [
    {
      id: "interview",
      eyebrow: "Interview",
      title: "Half an hour of questions. Then it knows you.",
      bullets: [
        { icon: "ph-chats-circle", text: "Your AI asks, you answer", more: "Tell your AI assistant to read ONBOARDING.md and interview you. It asks about your work history, stack, pay floor and where you can work." },
        { icon: "ph-file-text", text: "A CV from facts you confirmed", more: "CV and cover letter facts come only from your own notes. Nothing is invented, and anything unknown is marked [CONFIRM] until you answer." },
        { icon: "ph-hard-drives", text: "Saved on this computer", more: "It saves your answers in a folder on your machine and the board fills in from them. Nothing is sent to anyone." },
      ],
      layout: "split",
      flip: false,
      media: [img("board-first-run", "The first-run screen of the board: set up your job hunt, with the sentence to tell your AI and the folder where your files live")],
    },
    {
      id: "notes",
      eyebrow: "Notes",
      title: "Your whole hunt, written down. On your disk.",
      bullets: [
        { icon: "ph-folder-simple", text: "One folder holds everything", more: "CV facts, standing form answers, the applications log and board state all live in one home folder you can open, back up or delete." },
        { icon: "ph-pencil-simple", text: "Plain notes you can edit", more: "Each note is a normal file. Edit opens it in your own editor, and the board reads the change." },
        { icon: "ph-currency-circle-dollar", text: "Your rules, kept in writing", more: "Your pay floor, stack and the places you can work sit in the profile, and every later step checks them." },
      ],
      layout: "split",
      flip: true,
      media: [img("board-profile", "The Profile page: pay floor, stack levels with years, and links to the CV and form answers notes")],
    },
    {
      id: "apply",
      eyebrow: "Apply",
      title: "It finds the gigs. It fills the forms.",
      bullets: [
        { icon: "ph-magnifying-glass", text: "A daily scan, ranked for your stack", more: "A daily scan of the boards you choose ranks new postings against your stack. Each row links to the original posting and names its board." },
        { icon: "ph-browser", text: "Applies in your own browser", more: "Forms are opened and filled in your own browser session, at human pace. The AI never logs in for you, types a credential or solves a CAPTCHA." },
        { icon: "ph-trophy", text: "Hackathons and jams too", more: "Competitions sit beside the jobs with their prize and what they say about AI, so a rule against it is visible before you spend a minute." },
      ],
      layout: "split",
      flip: false,
      media: [img("board-competitions", "The board with the competitions panel open: hackathons, game jams and a grant, each with its prize and AI rule")],
    },
    {
      id: "safety",
      eyebrow: "Safety",
      title: "A gate before every send.",
      bullets: [
        { icon: "ph-shield-check", text: "No send unless every check passes", more: "A form is sent only when every item of the gate passes: eligibility, answers backed by your notes, consents, no wall in the way and room under the daily cap." },
        { icon: "ph-prohibit", text: "It skips jobs you cannot take", more: "A posting that needs a country or work authorization you do not have is logged as blocked, with the reason, and never filled." },
        { icon: "ph-hand-palm", text: "Fill-only until you say otherwise", more: "By default the AI fills the form and stops with it open for you to click Submit. It sends on its own only after you grant that in your own words, recorded with the date." },
      ],
      layout: "split",
      flip: true,
      media: [img("board-detail", "A blocked job open in the board: why it was not applied to, eligibility says it must be based in the US")],
    },
    {
      id: "board",
      eyebrow: "The board",
      title: "Everything that needs you, in one place.",
      bullets: [
        { icon: "ph-list-checks", text: "A short list of what only you can do", more: "A login, a form question the AI will not guess, a quiz. Each shows how long it takes, and you tick it off." },
        { icon: "ph-chart-bar", text: "What was sent and who answered", more: "Applications sent per day, replies waiting, forms waiting on you, and each application with its status." },
      ],
      layout: "wide",
      media: [img("board-home", "The Opportunities board: a Needs you list, applications sent per day, and the applied jobs with their reply status")],
    },
  ],

  // The same prompt sits in the repo README ("Start here"); change both together.
  build: {
    id: "start",
    eyebrow: "Start here",
    title: "Paste this into your AI assistant.",
    body: "Works with Claude Code or any assistant that can run commands on your computer.",
    flip: true,
    link: { label: "Read the setup guide", href: `https://github.com/${REPO}/blob/main/ONBOARDING.md` },
    code: {
      file: "prompt",
      caption: "The prompt that starts the setup",
      text: [
        "I want to set up sirjobsalot, a job-hunt tool that runs on my computer.",
        "",
        `1. Clone https://github.com/${REPO} and open it.`,
        "2. Read ONBOARDING.md and CLAUDE.md in the checkout, then interview me, one question at a time.",
        "3. Create my home folder: run uv sync, then uv run python -m job_hunt.home init --activate",
        "4. Follow FRIEND-APPLY.md: fill forms only. I click Submit myself, until I tell you in my own words that you may submit.",
        "5. Use only my own data, from my home folder. Never invent a fact (mark it [CONFIRM] and ask), never log in for me, type my credentials or solve a CAPTCHA, and never use anyone else's data or permissions.",
      ].join("\n"),
    },
  },

  footer: {
    links: [{ label: "Source", href: `https://github.com/${REPO}`, icon: "ph-code" }],
  },
};
