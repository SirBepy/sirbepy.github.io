import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchProjectActivity, fetchRepoActivity, formatBytes, mergeReleases, relativeTime, weeklyFromStats } from "./githubActivity.js";

const NOW = Date.parse("2026-12-01T12:00:00Z");

test("relativeTime picks the largest whole unit", () => {
  assert.equal(relativeTime("2026-12-01T11:59:50Z", NOW), "just now");
  assert.equal(relativeTime("2026-12-01T11:30:00Z", NOW), "30 minutes ago");
  assert.equal(relativeTime("2026-11-30T12:00:00Z", NOW), "1 day ago");
  assert.equal(relativeTime("2026-11-01T12:00:00Z", NOW), "4 weeks ago");
  assert.equal(relativeTime("2025-10-01T12:00:00Z", NOW), "1 year ago");
});

test("formatBytes switches between KB and MB", () => {
  assert.equal(formatBytes(512_000), "512 KB");
  assert.equal(formatBytes(28_400_000), "28 MB");
});

function stubFetch(handler) {
  globalThis.sessionStorage = { getItem: () => null, setItem: () => {} };
  globalThis.fetch = async (url) => handler(String(url));
}

const json = (body, headers = {}) => ({
  ok: true,
  headers: { get: (k) => headers[k] ?? null },
  json: async () => body,
});

test("fetchRepoActivity reads the commit count from the Link header's last page", async () => {
  stubFetch((url) => {
    if (url.includes("per_page=1&"))
      return json([{ commit: { committer: { date: "2026-11-29T20:56:14Z" } } }], {
        Link: '<https://api.github.com/x?per_page=1&page=2>; rel="next", <https://api.github.com/x?per_page=1&page=7114>; rel="last"',
      });
    if (url.includes("/commits")) return json([]);
    return json([
      { draft: false, prerelease: false, tag_name: "v1", name: "", published_at: "2026-11-29T00:00:00Z", html_url: "u", assets: [{ name: "a.exe", size: 5, browser_download_url: "d" }] },
      { draft: true, prerelease: false, tag_name: "v2", published_at: "x", html_url: "u", assets: [] },
    ]);
  });
  const out = await fetchRepoActivity("o/r", "master");
  assert.equal(out.commits, 7114);
  assert.equal(out.lastCommit, "2026-11-29T20:56:14Z");
  assert.deepEqual(out.releases.map((r) => r.tag), ["v1"]);
  assert.equal(out.releases[0].name, "v1");
});

test("fetchRepoActivity does not cache a result when one request failed", async () => {
  let written = 0;
  globalThis.sessionStorage = { getItem: () => null, setItem: () => written++ };
  globalThis.fetch = async (url) =>
    String(url).includes("/releases") ? { ok: false, status: 403, headers: { get: () => null } } : json([]);
  await fetchRepoActivity("o/r", "main");
  assert.equal(written, 0);
});

test("fetchRepoActivity returns an empty object when GitHub refuses every request", async () => {
  stubFetch(() => ({ ok: false, status: 403, headers: { get: () => null } }));
  assert.deepEqual(await fetchRepoActivity("o/r", "master"), {});
});

test("mergeReleases lists several repos newest first and labels each release with its app", () => {
  const rel = (tag, date) => ({ tag, name: tag, date });
  const out = mergeReleases(
    [
      { label: "App A", releases: [rel("v1.1.4", "2026-12-16T00:00:00Z"), rel("v1.1.3", "2026-12-15T00:00:00Z")] },
      { label: "App B", releases: [rel("v0.11.1", "2026-12-15T12:00:00Z")] },
      { label: "App C" },
    ],
    2
  );
  assert.deepEqual(out.map((r) => r.name), ["App A v1.1.4", "App B v0.11.1"]);
});

test("GitHub's weekly totals become the last 26 weeks, and anything else is ignored", () => {
  const rows = Array.from({ length: 52 }, (_, i) => ({ total: i }));
  assert.deepEqual(weeklyFromStats(rows), Array.from({ length: 26 }, (_, i) => i + 26));
  assert.equal(weeklyFromStats({}), null, "a 202 while GitHub computes has no rows");
  assert.equal(weeklyFromStats([{ total: 1 }]), null);
  assert.equal(weeklyFromStats(Array.from({ length: 26 }, () => ({}))), null);
});

test("fetchRepoActivity adds the weekly totals when GitHub has them", async () => {
  stubFetch((url) => {
    if (url.includes("stats/commit_activity")) return json(Array.from({ length: 52 }, () => ({ total: 2 })));
    if (url.includes("per_page=1&")) return json([{ commit: { committer: { date: "2026-11-29T20:56:14Z" } } }]);
    return json([]);
  });
  assert.deepEqual((await fetchRepoActivity("o/r", "master")).weekly, new Array(26).fill(2));
});

test("fetchProjectActivity reads a private project's numbers from the site's Worker by its key", async () => {
  let asked = "";
  globalThis.sessionStorage = { getItem: () => null, setItem: () => {} };
  globalThis.fetch = async (url) => ((asked = String(url)), { ok: true, json: async () => ({ commits: 306, releases: [] }) });
  assert.deepEqual(await fetchProjectActivity("cueline"), { commits: 306, releases: [] });
  assert.equal(asked, "https://sirbepy.dev/api/projects/cueline");
});

test("fetchProjectActivity returns an empty object when the Worker is unreachable or refuses", async () => {
  globalThis.sessionStorage = { getItem: () => null, setItem: () => {} };
  globalThis.fetch = async () => ({ ok: false, status: 502 });
  assert.deepEqual(await fetchProjectActivity("cueline"), {});
  globalThis.fetch = async () => {
    throw new TypeError("network");
  };
  assert.deepEqual(await fetchProjectActivity("cueline"), {});
});
