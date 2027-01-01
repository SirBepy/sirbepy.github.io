// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688). This app has no
// phone shots: its layout does not fit a 390 px screen yet.
const img = (file, alt) => ({ src: `/images/mc-skin-to-roblox-clothing/${file}.webp`, w: 2400, h: 1350, alt });

const REPO = "SirBepy/mc_skin_to_roblox_clothing";
const LIVE = "https://sirbepy.github.io/mc_skin_to_roblox_clothing/";

// The slug has hyphens so this page never shadows the app itself at sirbepy.github.io/mc_skin_to_roblox_clothing/.
export const mcSkinToRobloxClothing = {
  slug: "mc-skin-to-roblox-clothing",
  name: "Minecraft to Roblox",
  icon: "/images/mc-skin-to-roblox-clothing/favicon.png",
  // The icon's orange, and the violet of the app's own buttons.
  theme: { accent: "#ff7700", accent2: "#9d7dfc" },
  // The app's own slowly panning angular pattern, including its violet brand colour.
  background: "pattern",
  repo: REPO,
  branch: "master",
  githubUrl: `https://github.com/${REPO}`,
  nav: [
    { label: "Convert", href: "#convert" },
    { label: "Edit", href: "#edit" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Convert a skin", href: LIVE },

  hero: {
    eyebrow: "Minecraft skin to Roblox shirt and pants",
    title: ["Wear your Minecraft skin", "in Roblox."],
    primary: { label: "Convert a skin", href: LIVE, icon: "ph-t-shirt" },
    secondary: { label: "View on GitHub", href: `https://github.com/${REPO}`, icon: "ph-github-logo" },
    meta: "Runs in your browser, nothing to install",
  },

  features: [
    {
      id: "convert",
      eyebrow: "Convert",
      title: "One skin in, a shirt and pants out.",
      bullets: [
        { icon: "ph-upload-simple", text: "Upload or drop a PNG", more: "Pick a skin file or drop it on the page. The shirt and pants templates are drawn the moment it loads." },
        { icon: "ph-user", text: "Or type a username", more: "Type a Minecraft username and the converter fetches that player's skin for you." },
        { icon: "ph-squares-four", text: "Classic and modern skins", more: "Takes the modern 64x64 skin and the older 64x32 one. A 64x32 skin selects Console (LCE) on its own." },
      ],
      layout: "split",
      media: [img("desktop-templates", "The converter showing a knight skin laid out on the Roblox shirt template, with Download and Edit beside it")],
    },
    {
      id: "edit",
      eyebrow: "Edit",
      title: "Fix any pixel before you download.",
      bullets: [
        { icon: "ph-pencil-simple", text: "Pencil and eyedropper", more: "Draw with the pencil and pick a colour straight off the template with the eyedropper, or type its hex code." },
        { icon: "ph-arrow-counter-clockwise", text: "Undo and redo", more: "Up to 30 steps back, with the buttons or Ctrl+Z and Ctrl+Shift+Z." },
        { icon: "ph-download-simple", text: "A PNG ready for Roblox", more: "Press Done to keep your edits, then download the shirt or the pants as a template you can upload to Roblox." },
      ],
      layout: "split",
      flip: true,
      media: [img("desktop-editor-pencil", "The pixel editor open on the shirt, with the pencil selected and a red colour picked")],
    },
    {
      id: "options",
      eyebrow: "Options",
      title: "Pick the body and the edition.",
      bullets: [
        { icon: "ph-person-simple", text: "Two Roblox bodies", more: "Map the skin onto the default Roblox character or a Steve-shaped one. Switching redraws the templates at once." },
        { icon: "ph-cube", text: "Java, Bedrock or Console", more: "Editions store some faces differently, a mirrored arm here, a flipped face there. Pick the one the skin came from and the converter reads it that way." },
      ],
      layout: "wide",
      media: [img("desktop-landing", "The converter's start screen: character type, skin type, a username box and the upload button")],
    },
  ],

  // A snapshot taken on 2027-01-01 from `git log master`. The page paints this first and swaps in
  // live numbers, the chart and the stable/active note when GitHub answers.
  activity: {
    title: "Built in the open.",
    asOf: "2027-01-01",
    commits: 44,
    lastCommit: "2026-11-27T23:55:38Z",
    since: "2025-04-29",
    weekly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0],
  },

  footer: {
    links: [
      { label: "Source", href: `https://github.com/${REPO}` },
      { label: "Play", href: LIVE },
    ],
  },
};
