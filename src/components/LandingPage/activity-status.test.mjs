import test from "node:test";
import assert from "node:assert/strict";
import { STABLE_AFTER_DAYS, activityStatus } from "./activity-status.js";

const NOW = Date.parse("2027-01-01T12:00:00Z");
const daysAgo = (n) => new Date(NOW - n * 24 * 3600 * 1000).toISOString();

test("a project untouched for over a month is called stable", () => {
  assert.equal(STABLE_AFTER_DAYS, 30);
  const old = activityStatus(daysAgo(31), NOW);
  assert.equal(old.stable, true);
  assert.match(old.text, /stable/i);
  assert.match(old.text, /not actively worked on/i);
});

test("a project with a commit inside the month is called active", () => {
  assert.equal(activityStatus(daysAgo(30), NOW).stable, false);
  assert.equal(activityStatus(daysAgo(0), NOW).stable, false);
  assert.match(activityStatus(daysAgo(3), NOW).text, /actively worked on/i);
});

test("a missing or unreadable date gives no note instead of calling the project active", () => {
  assert.equal(activityStatus(undefined, NOW), null);
  assert.equal(activityStatus(null, NOW), null);
  assert.equal(activityStatus("not a date", NOW), null);
});

test("the status follows the clock, so an old snapshot ages into stable on its own", () => {
  const snapshot = "2026-12-25T21:00:55Z";
  assert.equal(activityStatus(snapshot, Date.parse("2026-12-30T00:00:00Z")).stable, false);
  assert.equal(activityStatus(snapshot, Date.parse("2027-02-15T00:00:00Z")).stable, true);
});
