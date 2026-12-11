import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The gradient line is clipped to its own text box, so without bottom padding the descenders of
// p, y and g are shaved flat (seen on the sirjobsalot hero).
test("the gradient hero line leaves room for descenders", () => {
  const css = readFileSync(new URL("./LandingPage.css", import.meta.url), "utf8");
  const rule = css.match(/\.lp-h1 span:last-child\s*\{([^}]*)\}/);
  assert.ok(rule, "rule exists");
  assert.match(rule[1], /padding-bottom:\s*0\.1\d*em/);
  assert.match(rule[1], /background-clip:\s*text/);
});
