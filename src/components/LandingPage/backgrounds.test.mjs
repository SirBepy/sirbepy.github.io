import test from "node:test";
import assert from "node:assert/strict";
import { BACKGROUNDS, DIRECTIONS, VOICE_PATHS, easeToward, pickBackground, tuneFor } from "./backgrounds.js";
import { hubbub } from "../../data/landingPages/hubbub.js";
import { conductor } from "../../data/landingPages/conductor.js";
import { pomodoroOverlay } from "../../data/landingPages/pomodoro-overlay.js";
import { sirjobsalot } from "../../data/landingPages/sirjobsalot.js";
import { sirsay } from "../../data/landingPages/sirsay.js";
import { serverSupervisor } from "../../data/landingPages/server-supervisor.js";
import { taskbarWidgets } from "../../data/landingPages/taskbar-widgets.js";
import { countoff } from "../../data/landingPages/countoff.js";
import { modUpdater } from "../../data/landingPages/mod-updater.js";
import { joesTabs } from "../../data/landingPages/joes-tabs.js";
import { noSleep } from "../../data/landingPages/no-sleep.js";
import { mcSkinToRobloxClothing } from "../../data/landingPages/mc-skin-to-roblox-clothing.js";
import { assetVault } from "../../data/landingPages/asset-vault.js";
import { cueline } from "../../data/landingPages/cueline.js";

const PAGES = [conductor, hubbub, pomodoroOverlay, sirjobsalot, sirsay, serverSupervisor, taskbarWidgets, countoff, modUpdater, joesTabs, noSleep, mcSkinToRobloxClothing, assetVault, cueline];

test("an eased pointer reaction builds slowly and reaches about 95% after its ease time", () => {
  assert.equal(easeToward(0, 1, 0.016, 0, 0), 1);
  let v = 0;
  for (let i = 0; i < 100; i++) v = easeToward(v, 1, 0.01, 1, 2);
  assert.ok(v > 0.94 && v < 0.96, `after 1s: ${v}`);
  assert.ok(easeToward(1, 0, 0.5, 1, 2) > 0.4, "settling uses the slower ease-out time");
});

test("bubbles react slowly, and every background has a full set of values", () => {
  assert.ok(tuneFor("bubbles").easeIn > 0.5);
  for (const kind of BACKGROUNDS) {
    const { direction, path, ...numbers } = tuneFor(kind);
    assert.equal(Object.keys(numbers).length, 8, kind);
    assert.equal(path !== undefined, kind === "voice", kind);
    if (path) assert.ok(path in VOICE_PATHS, kind);
    assert.ok(Object.values(numbers).every(Number.isFinite), kind);
    assert.equal(direction !== undefined, kind === "grid" || kind === "orbs", kind);
    if (direction) assert.ok(direction in DIRECTIONS, kind);
  }
  assert.notEqual(tuneFor("orbs").direction, tuneFor("grid").direction, "the second dot grid runs the other way");
  assert.equal(pickBackground("bubbles", "?bg=waves", new Date(2026, 5, 1)), "waves");
});

test("every footer starts with Source, then Releases or Play, then Privacy", () => {
  const rank = { Source: 0, Releases: 1, Play: 1, Privacy: 2 };
  // A private repo has no public source to link, so its footer only skips the first slot.
  for (const page of PAGES) {
    const ranks = page.footer.links.map((l) => rank[l.label] ?? 3);
    if (!page.private) assert.equal(ranks[0], 0, page.slug);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), page.slug);
  }
});

test("no two landing pages share an ambient background", () => {
  const kinds = PAGES.map((p) => p.background);
  assert.equal(new Set(kinds).size, kinds.length, kinds.join(", "));
  for (const page of PAGES) assert.ok(BACKGROUNDS.includes(page.background), page.slug);
});

test("the counts background paints whole rows of 8-count ticks every frame", async () => {
  const strokes = [];
  const ctx = new Proxy(
    { stroke: () => strokes.push(1) },
    { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true }
  );
  const listeners = {};
  const fakeWindow = { innerWidth: 1600, innerHeight: 900, devicePixelRatio: 1, scrollY: 0, addEventListener: (t, f) => (listeners[t] = f) };
  let frame;
  Object.assign(globalThis, {
    window: fakeWindow,
    document: { querySelector: () => null, documentElement: { scrollHeight: 900, addEventListener() {} }, addEventListener() {}, hidden: false },
    requestAnimationFrame: (f) => ((frame = f), 1),
    cancelAnimationFrame() {},
    performance: { now: () => 0 },
  });
  const { startBackground } = await import("./backgrounds.js");
  const handle = startBackground({ getContext: () => ctx }, countoff.theme, "counts");
  frame(16);
  strokes.length = 0;
  frame(32);
  // A 1600x900 screen holds about 15 rows of six or seven groups of eight.
  assert.ok(strokes.length > 600 && strokes.length % 8 === 0, `ticks painted in one frame: ${strokes.length}`);
  handle.destroy();
});

// Runs one painter on a fake 1600x900 canvas. Returns the ops of each frame and a way to move the pointer.
async function paintFrames(kind, theme) {
  const ops = [];
  let alpha = 0;
  const record = (name) => () => ops.push(name);
  const ctx = new Proxy(
    { stroke: record("stroke"), fill: record("fill"), fillRect: record("fillRect"), strokeRect: record("strokeRect"), clip: record("clip"), createPattern: () => ({}), createRadialGradient: () => ({ addColorStop() {} }) },
    {
      get: (o, k) => (k in o ? o[k] : () => {}),
      set: (o, k, v) => {
        if ((k === "strokeStyle" || k === "fillStyle") && typeof v === "string") alpha = Math.max(alpha, parseFloat(v.split(",")[3]) || 0);
        return true;
      },
    }
  );
  const listeners = {};
  let frame;
  Object.assign(globalThis, {
    window: { innerWidth: 1600, innerHeight: 900, devicePixelRatio: 1, scrollY: 0, addEventListener: (t, f) => (listeners[t] = f) },
    // The pattern background draws its arrows into a tile canvas of its own.
    document: { querySelector: () => null, createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }), documentElement: { scrollHeight: 900, addEventListener() {} }, addEventListener() {}, hidden: false },
    Path2D: class {},
    requestAnimationFrame: (f) => ((frame = f), 1),
    cancelAnimationFrame() {},
    performance: { now: () => 0 },
  });
  const { startBackground } = await import("./backgrounds.js");
  const handle = startBackground({ getContext: () => ctx }, theme, kind);
  let now = 0;
  return {
    handle,
    step(frames = 1) {
      ops.length = 0;
      alpha = 0;
      for (let i = 0; i < frames; i++) frame((now += 16));
      return { ops: [...ops], alpha };
    },
    point: (x, y) => listeners.pointermove({ clientX: x, clientY: y }),
  };
}

test("the strings, pulse and blocks backgrounds paint every frame and light up under the pointer", async () => {
  // Points that sit on a string, on a ring and on a block after about two seconds of tuned time.
  const cases = [
    ["strings", joesTabs.theme, 800, 26 * 2.6 / 2 + 26 * 3],
    ["pulse", noSleep.theme, 800 + 2000 * 0.07, 900 * 0.46],
    ["blocks", modUpdater.theme, 17, 17],
  ];
  for (const [kind, theme, x, y] of cases) {
    const run = await paintFrames(kind, theme);
    const idle = run.step(120);
    assert.ok(idle.ops.length > 0, `${kind} paints`);
    run.point(x, y);
    const lit = run.step(60);
    assert.ok(lit.alpha > idle.alpha + 0.1, `${kind} brightens under the pointer: ${idle.alpha} -> ${lit.alpha}`);
    run.handle.destroy();
  }
});

test("the cubes, tiles and timeline backgrounds paint every frame and light up under the pointer", async () => {
  const cases = [
    // The last number is the most alpha anything may have at rest. Tiles and timeline cover the
    // whole screen, so they rest fainter than the scattered cubes.
    ["cubes", mcSkinToRobloxClothing.theme, 800, 450, 0.08],
    ["tiles", assetVault.theme, 800, 450, 0.05],
    // A point on the second track: the playhead follows the pointer and lights the clips it crosses.
    ["timeline", cueline.theme, 800, 8 + 48 + 15, 0.05],
  ];
  for (const [kind, theme, x, y, rest] of cases) {
    const run = await paintFrames(kind, theme);
    const idle = run.step(120);
    assert.ok(idle.ops.length > 0, `${kind} paints`);
    // At rest they stay faint behind the text: nothing drawn above `rest` until the pointer comes.
    assert.ok(idle.alpha > 0 && idle.alpha < rest, `${kind} rests faint but visible: ${idle.alpha}`);
    run.point(x, y);
    const lit = run.step(60);
    // A ratio, not a fixed step: these paint at a fraction of full alpha, so their lift is small in
    // absolute terms. 3.5 is above what the timeline's playhead gives alone (2.9), so a clip must light.
    assert.ok(lit.alpha > idle.alpha * 3.5, `${kind} brightens under the pointer: ${idle.alpha} -> ${lit.alpha}`);
    run.handle.destroy();
  }
});

test("the pattern background tiles the app's arrows, fades toward the edges and lights up a circle under the pointer", async () => {
  const run = await paintFrames("pattern", mcSkinToRobloxClothing.theme);
  const idle = run.step(60);
  assert.ok(idle.ops.includes("fillRect"), "the tiled arrows are painted");
  assert.ok(!idle.ops.includes("clip"), "nothing is lit until the pointer comes");
  run.point(800, 450);
  const lit = run.step(60);
  assert.ok(lit.ops.includes("clip"), "the pointer clips a brighter copy of the pattern to a circle around it");
  assert.ok(lit.ops.filter((o) => o === "fillRect").length > idle.ops.filter((o) => o === "fillRect").length, "the lit circle is a second layer");
  run.handle.destroy();
});

// A private repo would answer 404 to the API and to every link into it.
test("a private project's page names no repo and links nowhere into it", () => {
  for (const page of PAGES.filter((p) => p.private)) {
    assert.equal(page.repo, undefined, page.slug);
    assert.equal(page.githubUrl, undefined, page.slug);
    // A button into the page's own download section is fine; one that leaves for GitHub is not.
    assert.ok(!page.hero.secondary || page.hero.secondary.href.startsWith("#"), page.slug);
    const name = page.privateRepo;
    assert.ok(name, `${page.slug} names its private repo so this test can look for links into it`);
    assert.ok(!JSON.stringify(page).toLowerCase().includes(`github.com/${name.toLowerCase()}`), page.slug);
  }
  assert.ok(PAGES.some((p) => p.private), "at least one private page is checked");
});

test("the blocks background starts with a few blocks missing, drawn as outlines", async () => {
  const run = await paintFrames("blocks", modUpdater.theme);
  const counts = (ops) => ops.reduce((n, op) => ((n[op] = (n[op] || 0) + 1), n), {});
  const early = counts(run.step(1).ops);
  assert.ok(early.strokeRect > 0, "some blocks start as outlines");
  assert.ok(early.strokeRect < early.fillRect / 5, "only a few are missing");
  run.handle.destroy();
});
