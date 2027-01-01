// Live numbers and downloads for landing pages whose source repo is private.
//
// A visitor's browser cannot read a private repo, so this Worker reads it with a token kept as a
// Worker secret and hands out only what a landing page shows: the commit count, the last commit,
// commits per week and the files of published releases. The installers themselves are never
// proxied: a download answers with a redirect to the short-lived signed address GitHub gives the token.
//
// Adding a project is one line in PROJECTS plus `liveSlug` in the page's data. Nothing else.
// The secret is a fine-grained token with read-only "Contents" and "Metadata" on the listed repos:
//   npx wrangler secret put GITHUB_TOKEN
// Without it the Worker still works for any repo that is public.

// `author` keeps a fork's own commits apart from the upstream history it started from.
export const PROJECTS = {
  'asset-vault': { repo: 'SirBepy/asset-vault', branch: 'main' },
  cueline: { repo: 'SirBepy/cueline', branch: 'develop', author: 'SirBepy' },
};

const API = 'https://api.github.com';
const WEEKS = 26;
const WEEK_MS = 7 * 24 * 3600 * 1000;
const PAGE = 100;
const MAX_PAGES = 5;
const CACHE_SECONDS = 600;

const CORS = { 'access-control-allow-origin': '*' };
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...CORS, ...headers } });

const project = (slug) => (Object.hasOwn(PROJECTS, slug) ? PROJECTS[slug] : null);

function github(env, path, { accept = 'application/vnd.github+json', ...init } = {}) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      accept,
      'user-agent': 'sirbepy-portfolio',
      'x-github-api-version': '2022-11-28',
      ...(env.GITHUB_TOKEN ? { authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
    },
  });
}

const ok = async (res) => {
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res;
};

const query = (p, extra = {}) => new URLSearchParams({ sha: p.branch, ...(p.author ? { author: p.author } : {}), ...extra }).toString();

// One commit per page makes the last page's number the commit count.
export function countFromLink(link, length) {
  const last = /[?&]page=(\d+)>;\s*rel="last"/.exec(link ?? '');
  return last ? Number(last[1]) : length;
}

// The Monday (UTC) of the week a date falls in.
const mondayOf = (ms) => {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
};

// Commit dates to WEEKS counts, oldest first, the last one being the week of `now`.
export function weeklyCounts(dates, now) {
  const thisWeek = mondayOf(now);
  const weekly = new Array(WEEKS).fill(0);
  for (const date of dates) {
    const ago = Math.round((thisWeek - mondayOf(Date.parse(date))) / WEEK_MS);
    if (ago >= 0 && ago < WEEKS) weekly[WEEKS - 1 - ago]++;
  }
  return weekly;
}

async function recentCommitDates(env, p, now) {
  const since = new Date(mondayOf(now) - (WEEKS - 1) * WEEK_MS).toISOString();
  const dates = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const rows = await (await ok(await github(env, `/repos/${p.repo}/commits?${query(p, { per_page: PAGE, page, since })}`))).json();
    dates.push(...rows.map((c) => c.commit.committer.date));
    if (rows.length < PAGE) break;
  }
  return dates;
}

// Published, non-draft releases with each file's address on this Worker.
async function releasesOf(env, slug, origin) {
  const p = project(slug);
  const rows = await (await ok(await github(env, `/repos/${p.repo}/releases?per_page=30`))).json();
  return rows
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => ({
      tag: r.tag_name,
      name: r.name || r.tag_name,
      date: r.published_at,
      // A private release page is not public, so the page shows the row without a link.
      url: null,
      assets: r.assets.map((a) => ({ name: a.name, size: a.size, url: `${origin}/dl/${slug}/${a.id}` })),
    }));
}

// The allowed-file check runs on every download, so its release list is cached for a minute: a loop
// of requests for made-up ids would otherwise spend the token's hourly GitHub rate limit.
async function cachedReleases(slug, env, origin) {
  const cache = globalThis.caches?.default;
  const key = new Request(`${origin}/__releases/${slug}`);
  const hit = await cache?.match(key);
  if (hit) return hit.json();
  const releases = await releasesOf(env, slug, origin);
  await cache?.put(key, json(releases, 200, { 'cache-control': 'public, max-age=60' }));
  return releases;
}

export async function projectActivity(slug, env, origin, now = Date.now()) {
  const p = project(slug);
  const [latest, dates, releases] = await Promise.all([
    github(env, `/repos/${p.repo}/commits?${query(p, { per_page: 1 })}`).then(ok),
    recentCommitDates(env, p, now),
    releasesOf(env, slug, origin),
  ]);
  const [first] = await latest.clone().json();
  return {
    commits: countFromLink(latest.headers.get('link'), first ? 1 : 0),
    lastCommit: first?.commit.committer.date ?? null,
    weekly: weeklyCounts(dates, now),
    releases,
  };
}

// The redirect to a release file's signed address. Only files of a published release are handed out:
// a draft's files (or any other file the token can read) are not.
export async function downloadRedirect(slug, assetId, env, origin) {
  const p = project(slug);
  if (!p || !/^\d{1,15}$/.test(assetId)) return json({ error: 'not found' }, 404);
  const releases = await cachedReleases(slug, env, origin);
  if (!releases.some((r) => r.assets.some((a) => a.url.endsWith(`/${assetId}`)))) return json({ error: 'not found' }, 404);
  const res = await github(env, `/repos/${p.repo}/releases/assets/${assetId}`, { accept: 'application/octet-stream', redirect: 'manual' });
  const to = res.headers.get('location');
  if (res.status < 300 || res.status >= 400 || !to) return json({ error: 'download unavailable' }, 502);
  return new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });
}

// `/api/projects/<slug>` and `/dl/<slug>/<asset id>`. Returns null for any other path.
export async function handleProjects(request, env) {
  const url = new URL(request.url);
  const api = /^\/api\/projects\/([^/]+)\/?$/.exec(url.pathname);
  const dl = /^\/dl\/([^/]+)\/([^/]+)\/?$/.exec(url.pathname);
  if (!api && !dl) return null;
  if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method not allowed' }, 405, { allow: 'GET, HEAD' });
  let slug;
  try {
    slug = decodeURIComponent((api ?? dl)[1]);
  } catch {
    // A broken percent escape names no project.
    return json({ error: 'not found' }, 404);
  }
  if (!project(slug)) return json({ error: 'not found' }, 404);
  try {
    if (dl) return await downloadRedirect(slug, dl[2], env, url.origin);
    const cache = globalThis.caches?.default;
    const key = new Request(`${url.origin}/api/projects/${slug}`);
    const hit = await cache?.match(key);
    if (hit) return hit;
    const res = json(await projectActivity(slug, env, url.origin), 200, { 'cache-control': `public, max-age=${CACHE_SECONDS}` });
    await cache?.put(key, res.clone());
    return res;
  } catch {
    // The page keeps the snapshot it was built with.
    return json({ error: 'GitHub unavailable' }, 502);
  }
}
