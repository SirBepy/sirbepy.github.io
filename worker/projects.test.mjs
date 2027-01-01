import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from './index.mjs';
import { PROJECTS, countFromLink, weeklyCounts } from './projects.mjs';

const NOW = Date.parse('2027-01-01T12:00:00Z'); // a Friday

const commit = (date) => ({ commit: { committer: { date } } });
const release = (over = {}) => ({
  draft: false,
  prerelease: false,
  tag_name: 'v1.0.0',
  name: 'Asset Vault v1.0.0',
  published_at: '2026-12-30T10:00:00Z',
  html_url: 'https://github.com/private/repo/releases/tag/v1.0.0',
  assets: [{ id: 555, name: 'Asset.Vault_1.0.0_x64-setup.exe', size: 31_000_000, browser_download_url: 'https://github.com/private/repo/releases/download/x' }],
  ...over,
});

// Answers the GitHub calls the Worker makes and records each one.
function fakeGithub({ releases = [release()], commits = [commit('2026-12-28T09:00:00Z')], last = 138, status = 200 } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    calls.push({ path: u.pathname, search: u.search, init });
    if (status !== 200) return new Response('{}', { status });
    if (u.pathname.endsWith('/releases')) return Response.json(releases);
    if (u.pathname.includes('/releases/assets/')) {
      return new Response(null, { status: 302, headers: { location: 'https://objects.githubusercontent.com/signed?sig=abc' } });
    }
    if (u.searchParams.get('per_page') === '1') {
      return Response.json(commits.slice(0, 1), { headers: { link: `<https://api.github.com/x?page=2>; rel="next", <https://api.github.com/x?page=${last}>; rel="last"` } });
    }
    return Response.json(commits);
  };
  return calls;
}

const FAKE_TOKEN = ['not', 'a', 'real', 'value'].join('-');
const get = (path, env = { GITHUB_TOKEN: FAKE_TOKEN }) => worker.fetch(new Request(`https://sirbepy.dev${path}`), env);

test('the commit count is the number of the last page of a one-per-page listing', () => {
  assert.equal(countFromLink('<https://a?page=2>; rel="next", <https://a?page=306>; rel="last"', 1), 306);
  assert.equal(countFromLink(null, 1), 1);
  assert.equal(countFromLink(null, 0), 0);
});

test('commits are counted per Monday-based week with the current week last and older weeks dropped', () => {
  const weekly = weeklyCounts(['2027-01-01T08:00:00Z', '2026-12-28T00:00:00Z', '2026-12-27T23:59:00Z', '2026-12-21T12:00:00Z', '2025-01-01T00:00:00Z'], NOW);
  assert.equal(weekly.length, 26);
  // Monday 28 Dec starts this week; Sunday night the 27th belongs to the week before, with Monday the 21st.
  assert.deepEqual(weekly.slice(-3), [0, 2, 2]);
  assert.equal(weekly.reduce((a, b) => a + b), 4, 'a year-old commit is not in the last 26 weeks');
});

test('a project page gets its numbers and releases, with files addressed on this site and the token sent only to GitHub', async () => {
  const calls = fakeGithub();
  const res = await get('/api/projects/asset-vault');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  const body = await res.json();
  assert.equal(body.commits, 138);
  assert.equal(body.lastCommit, '2026-12-28T09:00:00Z');
  assert.equal(body.weekly.length, 26);
  assert.equal(body.releases[0].url, null, 'a private release page is not linked');
  assert.equal(body.releases[0].assets[0].url, 'https://sirbepy.dev/dl/asset-vault/555');
  assert.ok(calls.every((c) => c.init.headers.authorization === `Bearer ${FAKE_TOKEN}`));
  assert.ok(!JSON.stringify(body).includes(FAKE_TOKEN));
  assert.ok(!JSON.stringify(body).includes('github.com/private'), 'no address into the private repo leaves the Worker');
});

test("a fork's numbers count only its own author's commits", async () => {
  const calls = fakeGithub();
  await get('/api/projects/cueline');
  assert.ok(calls.filter((c) => c.path.endsWith('/commits')).every((c) => c.search.includes('author=SirBepy') && c.search.includes('sha=develop')));
});

test('draft and pre-release builds are not listed', async () => {
  fakeGithub({ releases: [release({ draft: true, tag_name: 'v2' }), release({ prerelease: true, tag_name: 'v3' }), release()] });
  const body = await (await get('/api/projects/asset-vault')).json();
  assert.deepEqual(body.releases.map((r) => r.tag), ['v1.0.0']);
});

test('a download redirects to the signed address GitHub gives, and the address is not cached', async () => {
  const calls = fakeGithub();
  const res = await get('/dl/asset-vault/555');
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://objects.githubusercontent.com/signed?sig=abc');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const asset = calls.find((c) => c.path.includes('/releases/assets/555'));
  assert.equal(asset.init.headers.accept, 'application/octet-stream');
  assert.equal(asset.init.redirect, 'manual');
});

test("a file of a draft release, a file of no release and a made-up name are never handed out", async () => {
  fakeGithub({ releases: [release({ draft: true })] });
  assert.equal((await get('/dl/asset-vault/555')).status, 404);
  fakeGithub();
  assert.equal((await get('/dl/asset-vault/999')).status, 404);
  assert.equal((await get('/dl/asset-vault/abc')).status, 404);
  assert.equal((await get('/dl/not-listed/555')).status, 404);
  assert.equal((await get('/dl/__proto__/555')).status, 404);
  assert.equal((await get('/api/projects/constructor')).status, 404);
});

test('a broken percent escape in the name is a 404, not a crash', async () => {
  const calls = fakeGithub();
  assert.equal((await get('/api/projects/%E0%A4%A')).status, 404);
  assert.equal((await get('/dl/%E0%A4%A/555')).status, 404);
  assert.equal(calls.length, 0);
});

test('downloads reuse a cached release list, so a run of requests for made-up files spends no GitHub calls after the first', async () => {
  const store = new Map();
  const realCaches = globalThis.caches;
  globalThis.caches = { default: { match: async (k) => store.get(k.url)?.clone(), put: async (k, v) => void store.set(k.url, v) } };
  try {
    const calls = fakeGithub();
    assert.equal((await get('/dl/asset-vault/111')).status, 404);
    assert.equal((await get('/dl/asset-vault/222')).status, 404);
    assert.equal((await get('/dl/asset-vault/333')).status, 404);
    assert.equal(calls.length, 1, 'only the first request asked GitHub');
    assert.equal((await get('/dl/asset-vault/555')).status, 302, 'a listed file still redirects from the cached list');
  } finally {
    globalThis.caches = realCaches;
  }
});

test('an unknown project or a non-GET method is refused before GitHub is asked', async () => {
  const calls = fakeGithub();
  assert.equal((await get('/api/projects/nope')).status, 404);
  const post = await worker.fetch(new Request('https://sirbepy.dev/api/projects/cueline', { method: 'POST' }), {});
  assert.equal(post.status, 405);
  assert.equal(calls.length, 0);
});

test('when GitHub refuses, the page gets a 502 it can ignore', async () => {
  fakeGithub({ status: 401 });
  const res = await get('/api/projects/cueline');
  assert.equal(res.status, 502);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
});

test('every listed project names an owner/repo and a branch', () => {
  for (const [slug, p] of Object.entries(PROJECTS)) {
    assert.match(p.repo, /^[\w.-]+\/[\w.-]+$/, slug);
    assert.ok(p.branch, slug);
  }
});

test('other addresses still fall through to the static site', async () => {
  const seen = [];
  const env = { ASSETS: { fetch: async (r) => (seen.push(r.url), new Response('asset')) } };
  assert.equal(await (await worker.fetch(new Request('https://sirbepy.dev/dl'), env)).text(), 'asset');
  assert.equal(await (await worker.fetch(new Request('https://sirbepy.dev/api/projects'), env)).text(), 'asset');
  assert.equal(seen.length, 2);
});
