// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688). Asset Vault is a
// desktop app, so every shot is desktop. The assets in the shots are Kenney's CC0 packs.
const img = (file, alt) => ({ src: `/images/asset-vault/${file}.webp`, w: 2400, h: 1350, alt });

// The repo is private: no GitHub link. Its numbers and release files come through the site's Worker
// (`liveSlug`, see worker/projects.mjs), and the page keeps the snapshot below until the Worker answers.
export const assetVault = {
  slug: "asset-vault",
  name: "Asset Vault",
  private: true,
  privateRepo: "SirBepy/asset-vault",
  liveSlug: "asset-vault",
  onePage: true,
  icon: "/images/asset-vault/favicon.png",
  // The vault door's amber, and the green the app uses for a liked asset.
  theme: { accent: "#f2a83b", accent2: "#58c27d" },
  // Columns of thumbnail tiles scrolling past, a library being browsed.
  background: "tiles",
  branch: "main",
  nav: [
    { label: "Search", href: "#search" },
    { label: "Listen", href: "#listen" },
    { label: "Agents", href: "#agents" },
    { label: "Download", href: "#get" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: "#get" },

  hero: {
    eyebrow: "A desktop library for game assets",
    title: ["Every asset you own,", "one search away."],
    primary: { label: "See it work", href: "#search", icon: "ph-arrow-down" },
    secondary: { label: "Download", href: "#get", icon: "ph-download-simple" },
    meta: "Windows desktop app",
  },

  features: [
    {
      id: "search",
      eyebrow: "Search",
      title: "Thousands of files, found while you type.",
      bullets: [
        { icon: "ph-magnifying-glass", text: "Names, folders and packs", more: "Name search works the moment a scan finishes. AI tags join in as tagging runs, so a picture is found by what it shows." },
        { icon: "ph-funnel", text: "Filter by type, rating, pack", more: "Images, SVG, 3D models, audio and fonts, your likes and dislikes, assets with notes, and the kit and pack tree, all at once." },
        { icon: "ph-magnifying-glass-plus", text: "A real preview of each file", more: "Pixel art zooms with sharp pixels on a checkerboard, and each asset shows its pack, its formats and the license line from the pack." },
      ],
      layout: "wide",
      media: [img("browse-grid", "Asset Vault browsing 2,220 assets in a grid of sprites, 3D models and sounds, with a gold coin open in the inspector")],
    },
    {
      id: "listen",
      eyebrow: "Listen",
      title: "Audition sounds without the mouse.",
      bullets: [
        { icon: "ph-keyboard", text: "Space to play, arrows to move", more: "Listen mode lists every sound with its waveform and length. Space plays and stops, Up and Down step through the list." },
        { icon: "ph-heart", text: "Rate with 1, 2 and 3", more: "Dislike, meh or like. Rating moves to the next sound and plays it, so a whole pack is sorted in minutes." },
        { icon: "ph-note-pencil", text: "Notes that stay put", more: "Write a note on any asset. Assets are known by their content, so ratings and notes survive renames, moves and rescans." },
      ],
      layout: "split",
      media: [img("listen-footsteps", "Listen mode with 35 footstep sounds, their waveforms and ratings, one of them playing")],
    },
    {
      id: "models",
      eyebrow: "3D",
      title: "Turn a model around before you use it.",
      bullets: [
        { icon: "ph-cube", text: "Orbit, zoom and pan", more: "GLB, glTF, OBJ with its MTL, FBX, DAE and STL open in a 3D viewer. Drag to orbit, scroll to zoom, right-drag to pan." },
        { icon: "ph-stack", text: "Every format of one model", more: "A model shipped as GLB, FBX and OBJ is one asset with each format listed, not three copies in the grid." },
        { icon: "ph-image-square", text: "Thumbnails drawn for you", more: "A model without a preview picture gets one rendered in the app and kept, so the grid never shows a blank tile." },
      ],
      layout: "split",
      flip: true,
      media: [img("model-viewer", "Pirate ships from a 3D kit in large tiles, with the biggest ship turning in the 3D viewer")],
    },
    {
      id: "ai",
      eyebrow: "AI tags",
      title: "Claude tags the pictures. You set the budget.",
      bullets: [
        { icon: "ph-sparkle", text: "Tags and a caption per picture", more: "Claude Haiku looks at contact sheets of your images and writes search tags and a caption for each. Nothing is sent until you start." },
        { icon: "ph-coins", text: "A price before you press start", more: "Pick the packs and see the cost first. Runs go through the Batch API at half price, with a spend cap per run." },
        { icon: "ph-lock-key", text: "The key stays in Windows", more: "Your API key is kept in Windows Credential Manager. Sounds and fonts are tagged from their file names, for free." },
      ],
      layout: "split",
      media: [img("ai-tagging", "The AI tagging screen: 1,323 assets already tagged, five packs ticked with a price each, and a five dollar spend cap")],
    },
  ],

  build: {
    id: "agents",
    flip: true,
    eyebrow: "For Claude Code",
    title: "Other projects search the vault too.",
    bullets: [
      { icon: "ph-plugs-connected", text: "An MCP server", more: "Any Claude Code session can search the library, fetch an asset's files and list the packs. It reads the index only, so it works with the app closed." },
      { icon: "ph-thumbs-up", text: "Your taste comes along", more: "Results list your likes first and leave out your dislikes unless asked, and every asset carries its license line." },
      { icon: "ph-globe-simple", text: "Plain HTTP for scripts", more: "While the app runs, the same search answers on a local port as JSON." },
    ],
    code: {
      file: "crates/asset-vault-mcp/src/server.rs",
      caption: "The search tool the MCP server gives Claude Code, from the Asset Vault source",
      text: `async fn search_assets(&self, Parameters(a): Parameters<SearchArgs>) -> Result<String, String> {
    let params = SearchParams {
        query: a.query,
        kind: a.kind,
        kit: a.kit,
        pack: a.pack,
        rating: a.rating.map(Rating::from),
        has_notes: a.has_notes,
        include_disliked: a.include_disliked,
        limit: a.limit,
    };
    json(&self.index()?.search(&params).map_err(message)?)
}`,
    },
  },

  // A snapshot taken on 2027-01-01 from `git log main`, shown until the Worker answers with live
  // numbers. The commit chart stays hidden while the work fits in a few weeks.
  activity: {
    title: "The build so far.",
    asOf: "2027-01-01",
    commits: 138,
    lastCommit: "2026-11-19T19:52:45Z",
    since: "2026-11-14",
    weekly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 29, 109, 0, 0, 0, 0, 0, 0],
  },

  // The cards stay disabled until a published release has a matching file. The Worker (worker/projects.mjs)
  // finds it and answers each file's address, so a new release needs nothing changed here.
  download: {
    title: "Get Asset Vault.",
    sub: "The Windows installer of the latest release.",
    pending: "Not available yet",
    noReleases: "No release published yet.",
    items: [
      { id: "windows", icon: "ph-windows-logo", label: "Windows", detail: "64-bit installer", asset: "setup\\.exe$", os: "Win", primary: true },
    ],
    releasesTitle: "Latest releases",
    releases: [],
  },

  // Private repo: no Source or Releases to link. The shared "Made by" links still show.
  footer: { links: [] },
};
