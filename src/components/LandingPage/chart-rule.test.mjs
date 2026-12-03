import test from "node:test";
import assert from "node:assert/strict";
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

test("the Pomodoro Overlay history is busy enough for its chart", () => {
  assert.equal(showCommitChart(pomodoroOverlay.activity.weekly), true);
});
