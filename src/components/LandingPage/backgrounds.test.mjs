import test from "node:test";
import assert from "node:assert/strict";
import { BACKGROUNDS, easeToward, pickBackground, tuneFor } from "./backgrounds.js";
import { hubbub } from "../../data/landingPages/hubbub.js";
import { conductor } from "../../data/landingPages/conductor.js";

test("an eased pointer reaction builds slowly and reaches about 95% after its ease time", () => {
  assert.equal(easeToward(0, 1, 0.016, 0, 0), 1);
  let v = 0;
  for (let i = 0; i < 100; i++) v = easeToward(v, 1, 0.01, 1, 2);
  assert.ok(v > 0.94 && v < 0.96, `after 1s: ${v}`);
  assert.ok(easeToward(1, 0, 0.5, 1, 2) > 0.4, "settling uses the slower ease-out time");
});

test("bubbles react slowly, and every background has a full set of values", () => {
  assert.ok(tuneFor("bubbles").easeIn > 0.5);
  for (const kind of BACKGROUNDS) assert.equal(Object.keys(tuneFor(kind)).length, 8);
  assert.equal(pickBackground("bubbles", "?bg=waves", new Date(2026, 5, 1)), "waves");
});

test("every footer starts with Source, then Releases or Play, then Privacy", () => {
  const rank = { Source: 0, Releases: 1, Play: 1, Privacy: 2 };
  for (const page of [conductor, hubbub]) {
    const ranks = page.footer.links.map((l) => rank[l.label] ?? 3);
    assert.equal(ranks[0], 0, page.slug);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), page.slug);
  }
});
