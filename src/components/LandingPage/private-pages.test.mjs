import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PROJECTS } from "../../../worker/projects.mjs";
import { mcSkinToRobloxClothing } from "../../data/landingPages/mc-skin-to-roblox-clothing.js";
import { assetVault } from "../../data/landingPages/asset-vault.js";
import { cueline } from "../../data/landingPages/cueline.js";
import { showCommitChart } from "./chart-rule.js";

const PRIVATE = [assetVault, cueline];
const PAGES = [mcSkinToRobloxClothing, assetVault, cueline];

test("a private page reads its live data through a project the Worker lists, on the branch the snapshot was taken from", () => {
  for (const page of PRIVATE) {
    const listed = PROJECTS[page.liveSlug];
    assert.ok(listed, `${page.slug} names a project in worker/projects.mjs`);
    assert.equal(listed.repo, page.privateRepo, page.slug);
    assert.equal(listed.branch, page.branch, page.slug);
  }
});

test("a private page with a download gives every card a file pattern and no address of its own", () => {
  for (const page of PRIVATE) {
    assert.ok(page.onePage, `${page.slug} puts the download on its page`);
    assert.ok(page.download.items.length > 0, page.slug);
    for (const item of page.download.items) {
      assert.doesNotThrow(() => new RegExp(item.asset), `${page.slug} ${item.id}`);
      assert.equal(item.href ?? item.fallback, undefined, `${page.slug} ${item.id} has nothing to link to until a release exists`);
    }
    assert.deepEqual(page.download.releases, [], "a release list that is not from GitHub would be invented");
    assert.ok(page.nav.some((n) => n.href === "#get"), `${page.slug} links to its downloads`);
  }
});

test("the file patterns pick the installer and not the other files of a release", () => {
  const match = (page, id, name) => new RegExp(page.download.items.find((i) => i.id === id).asset).test(name);
  assert.ok(match(assetVault, "windows", "Asset.Vault_1.0.0_x64-setup.exe"));
  assert.ok(!match(assetVault, "windows", "asset-vault-mcp.exe"));
  assert.ok(match(cueline, "mac", "Cueline_1.0.0_aarch64.dmg"));
  assert.ok(match(cueline, "linux", "cueline_1.0.0_amd64.AppImage"));
  assert.ok(!match(cueline, "linux", "Cueline_1.0.0_x64-setup.exe"));
});

test("every activity snapshot is a real 26-week list ending on the snapshot's week, and titles carry no number that live data would outdate", () => {
  for (const page of PAGES) {
    const a = page.activity;
    assert.equal(a.weekly.length, 26, page.slug);
    assert.ok(a.weekly.reduce((n, w) => n + w, 0) <= a.commits, `${page.slug} has at least as many commits as its weeks show`);
    assert.ok(Date.parse(a.lastCommit) <= Date.parse(`${a.asOf}T23:59:59Z`), `${page.slug} last commit is not after the snapshot`);
    assert.doesNotMatch(a.title, /\d/, `${page.slug} title would go stale`);
  }
  assert.ok(!showCommitChart(assetVault.activity.weekly), "a chart of two busy weeks stays hidden");
});

// A glyph the font lacks paints as an empty square, so every icon class a page names must exist in it.
test("every Phosphor icon a landing page names exists in the regular font", () => {
  const css = readFileSync(new URL("../../../node_modules/@phosphor-icons/web/src/regular/style.css", import.meta.url), "utf8");
  const names = new Set();
  for (const text of [...PAGES.map((p) => JSON.stringify(p)), readFileSync(new URL("./LandingPage.js", import.meta.url), "utf8")]) {
    for (const [, name] of text.matchAll(/"(ph-[a-z0-9-]+)"/g)) names.add(name);
  }
  assert.ok(names.size > 40, "found the icons");
  for (const name of names) assert.ok(css.includes(`.${name}:before`), `${name} is not in the Phosphor font`);
});
