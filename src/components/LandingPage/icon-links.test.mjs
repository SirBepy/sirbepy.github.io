import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { realpathSync } from "node:fs";
import config from "../../../vite.config.js";

const root = new URL("../../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

// Vite serves a root-absolute href from public/, so an icon href with no file there is a 404 on the live site.
test("every root-absolute icon link of a project page has its file in public", () => {
  const files = ["conductor", "hubbub", "pomodoro-overlay", "sirjobsalot", "sirsay", "server-supervisor", "taskbar-widgets", "countoff", "mod-updater", "joes-tabs", "no-sleep", "sir-piggy"].flatMap((d) => pages(join(root, d)));
  assert.ok(files.length >= 6, "found the project pages");
  for (const f of files) {
    for (const [, href] of readFileSync(f, "utf8").matchAll(/<link rel="icon"[^>]*href="(\/[^"]+)"/g)) {
      assert.ok(existsSync(join(root, "public", href)), `${f}: ${href} is not in public/`);
    }
  }
});
