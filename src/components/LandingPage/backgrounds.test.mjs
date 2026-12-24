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
  for (const page of [conductor, hubbub, pomodoroOverlay, sirjobsalot, sirsay, serverSupervisor, taskbarWidgets]) {
    const ranks = page.footer.links.map((l) => rank[l.label] ?? 3);
    assert.equal(ranks[0], 0, page.slug);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), page.slug);
  }
});

test("no two landing pages share an ambient background", () => {
  const kinds = [conductor, hubbub, pomodoroOverlay, sirjobsalot, sirsay, serverSupervisor, taskbarWidgets].map((p) => p.background);
  assert.equal(new Set(kinds).size, kinds.length, kinds.join(", "));
  assert.ok(BACKGROUNDS.includes(sirjobsalot.background));
  assert.ok(BACKGROUNDS.includes(sirsay.background));
});
