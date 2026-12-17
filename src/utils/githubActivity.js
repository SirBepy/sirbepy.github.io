const API = "https://api.github.com";
const CACHE_TTL_MS = 15 * 60 * 1000;

// sessionStorage keeps a refresh or a hop between two landing pages from
// spending the 60 requests/hour an unauthenticated client gets from GitHub.
function readCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { at, value } = JSON.parse(raw);
    return Date.now() - at < CACHE_TTL_MS ? value : null;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    /* storage full or blocked: the next load just asks again */
  }
}

async function getJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res;
}

// Asking for one commit per page makes the "last" page number the commit count.
function commitCountFromLink(link) {
  const last = /[?&]page=(\d+)>;\s*rel="last"/.exec(link ?? "");
  return last ? Number(last[1]) : null;
}

/**
 * Live numbers for one repo. Every field is optional: a failed request leaves
 * its field out and the page keeps the snapshot it was rendered with.
 */
export async function fetchRepoActivity(repo, branch) {
  const key = `gh-activity:${repo}:${branch}`;
  const cached = readCache(key);
  if (cached) return cached;

  const out = {};
  const [commits, recent, releases] = await Promise.allSettled([
    getJson(`${API}/repos/${repo}/commits?per_page=1&sha=${branch}`),
    getJson(`${API}/repos/${repo}/commits?per_page=5&sha=${branch}`),
    getJson(`${API}/repos/${repo}/releases?per_page=30`),
  ]);

  if (commits.status === "fulfilled") {
    const count = commitCountFromLink(commits.value.headers.get("Link"));
    if (count) out.commits = count;
    const [latest] = await commits.value.json();
    if (latest) out.lastCommit = latest.commit.committer.date;
  }
  if (recent.status === "fulfilled") {
    out.recentCommits = (await recent.value.json()).map((c) => ({
      sha: c.sha.slice(0, 7),
      date: c.commit.committer.date,
      title: c.commit.message.split("\n")[0],
      url: c.html_url,
    }));
  }
  if (releases.status === "fulfilled") {
    const list = (await releases.value.json()).filter((r) => !r.draft && !r.prerelease);
    out.releases = list.map((r) => ({
      tag: r.tag_name,
      name: r.name || r.tag_name,
      date: r.published_at,
      url: r.html_url,
      assets: r.assets.map((a) => ({ name: a.name, size: a.size, url: a.browser_download_url })),
    }));
  }

  // A partial result is shown but not cached, so a rate-limited call is retried on the next load.
  if (Object.keys(out).length && [commits, recent, releases].every((r) => r.status === "fulfilled")) writeCache(key, out);
  return out;
}

// Releases of several repos as one newest-first list. A label turns "v1.1.4" and "v0.11.1" into
// "SirSay for Android v1.1.4" and "SirSay for Windows v0.11.1", which say which app they belong to.
export function mergeReleases(groups, limit = 4) {
  return groups
    .flatMap(({ label, releases = [] }) => releases.map((r) => ({ ...r, name: label ? `${label} ${r.tag}` : r.name })))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}

export function relativeTime(iso, now = Date.now()) {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  const steps = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.345, "week"],
    [12, "month"],
    [Infinity, "year"],
  ];
  let value = seconds;
  for (const [size, unit] of steps) {
    if (value < size) {
      const n = Math.max(1, Math.floor(value));
      if (unit === "second") return "just now";
      return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
    }
    value /= size;
  }
  return "a while ago";
}

export function formatBytes(bytes) {
  return bytes >= 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.round(bytes / 1e3)} KB`;
}
