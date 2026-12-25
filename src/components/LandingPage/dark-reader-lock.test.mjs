import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const SKIP = new Set(["node_modules", "dist", ".git", ".for_bepy", "worker"]);

// Landing pages are already dark and their demos embed a real app UI: Dark Reader must recolour neither.
// Every html file of a project page (its own folder, or a demo build) carries the lock.
function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

test("every landing page and demo html file opts out of Dark Reader", () => {
  const files = [
    ...["conductor", "hubbub", "pomodoro-overlay", "sirjobsalot", "sirsay", "server-supervisor", "taskbar-widgets", "countoff", "mod-updater", "joes-tabs", "no-sleep", "sir-piggy", "mc-skin-to-roblox-clothing", "asset-vault", "cueline"].flatMap((d) => pages(join(root, d))),
    ...pages(join(root, "public", "demos")),
  ];
  assert.ok(files.length >= 6, "found the landing pages");
  for (const f of files) assert.match(readFileSync(f, "utf8"), /<meta name="darkreader-lock"/, f);
});
