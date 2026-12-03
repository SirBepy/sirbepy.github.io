import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { showCommitChart } from "./chart-rule.js";
import { pomodoroOverlay } from "../../data/landingPages/pomodoro-overlay.js";

const weeks = (busy) => [...Array(busy).fill(3), ...Array(26 - busy).fill(0)];

test("the commit chart needs seven weeks with commits", () => {
  assert.equal(showCommitChart(weeks(5)), false);
  assert.equal(showCommitChart(weeks(6)), false);
  assert.equal(showCommitChart(weeks(7)), true);
});

test("quiet weeks do not count toward the seven", () => {
  assert.equal(showCommitChart([...Array(26).fill(0)]), false);
});

test("a one-page project's nav anchors all land on a section of that page", () => {
  const d = pomodoroOverlay;
  assert.equal(d.onePage, true);
  assert.equal(d.downloadPage, undefined, "no second page to link to");
  const ids = new Set([...d.features.map((f) => f.id), "get", "activity"]);
  for (const link of [...d.nav, d.cta, d.hero.primary]) {
    assert.ok(link.href.startsWith("#") && ids.has(link.href.slice(1)), link.href);
  }
});

test("every live window points at a file the demo build ships", () => {
  for (const f of pomodoroOverlay.features.filter((x) => x.layout === "live")) {
    for (const win of f.media[0].windows) {
      const file = new URL(win.src, "http://x").pathname;
      assert.ok(existsSync(new URL(`../../../public${file}`, import.meta.url)), file);
    }
  }
});

test("the Pomodoro Overlay history is busy enough for its chart", () => {
  assert.equal(showCommitChart(pomodoroOverlay.activity.weekly), true);
});
