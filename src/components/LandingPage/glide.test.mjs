import test from "node:test";
import assert from "node:assert/strict";
import { springStep } from "./glide.js";

const run = (from, seconds, dt = 1 / 120) => {
  let s = from;
  for (let t = 0; t < seconds - 1e-9; t += dt) s = springStep(s.d, s.v, dt);
  return s;
};

test("the spring gets going at once and is nearly there after 0.3 s", () => {
  const rest = { d: -100, v: 0 };
  assert.ok(run(rest, 0.1).d > -60, "over 40% of the way after 100 ms");
  assert.ok(run(rest, 0.3).d > -7);
  assert.ok(Math.abs(run(rest, 1).d) < 0.1);
});

test("the path is the same at any frame rate", () => {
  const rest = { d: -100, v: 0 };
  assert.ok(Math.abs(run(rest, 0.2, 1 / 20).d - run(rest, 0.2, 1 / 240).d) < 1e-6);
});

test("changing target every 100 ms keeps the card close behind", () => {
  let s = { d: 0, v: 0 };
  for (let i = 0; i < 6; i++) s = run({ d: s.d - 100, v: s.v }, 0.1);
  assert.ok(-s.d < 160, `behind by ${-s.d}`);
  assert.ok(s.v > 600, `still moving at ${s.v}`);
});
