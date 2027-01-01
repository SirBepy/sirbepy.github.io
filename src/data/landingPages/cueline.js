// The site has two image formats: desktop (16:9, 2400x1350) and phone (780x1688). Cueline is a
// desktop app, so every shot is desktop. The clips in the shots are generated test footage and tones.
const img = (file, alt) => ({ src: `/images/cueline/${file}.webp`, w: 2400, h: 1350, alt });

const CLYPRA = "https://github.com/AIEraDev/Clypra";

// The repo is private: no GitHub link. Its numbers and release files come through the site's Worker
// (`liveSlug`, see worker/projects.mjs), and the page keeps the snapshot below until the Worker answers.
// Every claim below is from the README, UPSTREAM.md and the app itself in the shots.
export const cueline = {
  slug: "cueline",
  name: "Cueline",
  private: true,
  privateRepo: "SirBepy/cueline",
  liveSlug: "cueline",
  onePage: true,
  icon: "/images/cueline/favicon.png",
  // The app's own accent blue (the Export button and the playhead), and the teal of its waveforms.
  theme: { accent: "#5ab8d4", accent2: "#2ec4a6" },
  // Clips sliding along tracks under a playhead, an editor's timeline.
  background: "timeline",
  branch: "develop",
  nav: [
    { label: "Timeline", href: "#timeline" },
    { label: "Clips", href: "#clips" },
    { label: "Credits", href: "#credits" },
    { label: "Download", href: "#get" },
    { label: "Activity", href: "#activity" },
  ],
  cta: { label: "Download", href: "#get" },

  hero: {
    eyebrow: "A desktop video editor",
    title: ["Cut video on your own machine,", "frame by frame."],
    primary: { label: "See it work", href: "#timeline", icon: "ph-arrow-down" },
    secondary: { label: "Download", href: "#get", icon: "ph-download-simple" },
    meta: "Windows, macOS and Linux",
  },

  features: [
    {
      id: "timeline",
      eyebrow: "Timeline",
      title: "Every track in one view.",
      bullets: [
        { icon: "ph-film-strip", text: "Video, text and audio tracks", more: "Stack clips on as many layers as the cut needs. Each track header has its own lock, visibility and audio buttons." },
        { icon: "ph-scissors", text: "Frame-accurate trims", more: "Trim clips on exact frames and keep audio and video in sync, with a full undo and redo history." },
        { icon: "ph-waveform", text: "Waveforms you can cut to", more: "Audio draws as peak and RMS waveforms in real time, so a beat or a pause is easy to find." },
      ],
      layout: "wide",
      media: [img("editor-overview", "Cueline with a project of five video clips, a title and two audio tracks on the timeline, the title showing in the preview")],
    },
    {
      id: "clips",
      eyebrow: "Clips",
      title: "Place each clip exactly.",
      bullets: [
        { icon: "ph-arrows-out", text: "Scale, position and rotate", more: "Pick a clip and its transform opens beside the preview, with handles on the frame and number fields for exact values." },
        { icon: "ph-sliders-horizontal", text: "Speed, animation and adjust tabs", more: "Each video clip has its own Speed, Animation and Adjust tabs, plus blend settings and buttons that align it to the frame." },
        { icon: "ph-cpu", text: "Decoded on the GPU", more: "Frames decode in native Rust through FFmpeg, with hardware decoding: VideoToolbox on macOS, D3D11VA on Windows, VAAPI on Linux." },
      ],
      layout: "split",
      flip: true,
      media: [img("timeline-closeup", "A video clip selected on the timeline, with scale, uniform scale, position, rotation and alignment in the inspector")],
    },
    {
      id: "text",
      eyebrow: "Text",
      title: "Titles styled in place.",
      bullets: [
        { icon: "ph-text-aa", text: "Font, size, case and colour", more: "Type the title in the inspector and set its font, size, bold, underline, italic, case and colour while the preview updates." },
        { icon: "ph-magic-wand", text: "Text effects and templates", more: "Outline, grunge and caption styles, plus templates and favourites, sit in the Text tab of the sidebar." },
      ],
      layout: "split",
      media: [img("text-inspector", "The Text tab open with an outline effect, and the title's font, size, pattern, case and colour in the inspector")],
    },
    {
      id: "media",
      eyebrow: "Media",
      title: "Watch a source before it goes in.",
      bullets: [
        { icon: "ph-play-circle", text: "Preview, mark in and out", more: "Open any clip from the media bin in source mode, mark its in and out points, then add just that part to the timeline." },
        { icon: "ph-files", text: "The formats you already have", more: "Imports MP4, MOV, WebM, MKV, MP3, WAV and PNG, and exports H.264, H.265, VP9, ProRes and GIF." },
        { icon: "ph-device-mobile", text: "Send clips from your phone", more: "With the phone on the same Wi-Fi, a page served by the app takes its files and saves them in a Cueline Transfers folder." },
      ],
      layout: "split",
      flip: true,
      media: [img("media-bin", "A clip from the media bin playing in source mode, with In, Out and Add under the preview")],
    },
  ],

  // From the README and UPSTREAM.md. Cueline follows Clypra closely and merges it in regularly.
  credits: {
    id: "credits",
    eyebrow: "Credits",
    title: "A fork of Clypra.",
    lede: "Nearly all of the editor is Clypra's. Open the row to see what Cueline changed.",
    items: [
      {
        icon: "ph-film-slate",
        name: "Clypra",
        by: "AIEraDev and the Clypra contributors",
        tag: "Forked for Cueline",
        license: "MIT",
        line: "The open source editor Cueline is built on: the engine, the timeline and the interface.",
        did: [
          "Telemetry turned off for good, with a test that keeps it off",
          "Media folders and a projects folder in Settings",
          "Phone transfer into a Cueline Transfers folder",
          "Rename a project by double-clicking its name",
        ],
        links: [{ label: "Clypra on GitHub", href: CLYPRA }],
        note: "If you like it, support the original.",
      },
    ],
  },

  // A snapshot taken on 2027-01-01 from `git log develop --author=SirBepy`, so upstream Clypra's
  // commits are not counted, shown until the Worker answers with live numbers.
  activity: {
    title: "On top of Clypra.",
    asOf: "2027-01-01",
    commits: 306,
    lastCommit: "2026-12-25T21:00:55Z",
    since: "2026-09-17",
    weekly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 22, 45, 32, 49, 0, 4, 2, 2, 0, 0, 15, 0, 0, 0, 135, 0],
  },

  // The cards stay disabled until a published release has a matching file. The Worker (worker/projects.mjs)
  // finds it and answers each file's address, so a new release needs nothing changed here.
  download: {
    title: "Get Cueline.",
    sub: "The installer for your system, from the latest release.",
    pending: "Not available yet",
    noReleases: "No release published yet.",
    items: [
      { id: "windows", icon: "ph-windows-logo", label: "Windows", detail: "Installer", asset: "(setup\\.exe|\\.msi)$", os: "Win", primary: true },
      { id: "mac", icon: "ph-apple-logo", label: "macOS", detail: "Disk image", asset: "\\.dmg$", os: "Mac" },
      { id: "linux", icon: "ph-linux-logo", label: "Linux", detail: "AppImage or package", asset: "\\.(AppImage|deb)$", os: "Linux" },
    ],
    releasesTitle: "Latest releases",
    releases: [],
  },

  // Private repo: no Source or Releases to link. The shared "Made by" links still show.
  footer: { links: [] },
};
