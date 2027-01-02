import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from './index.mjs';

const assetsEnv = () => {
  const seen = [];
  return {
    seen,
    ASSETS: {
      fetch: async (request) => {
        seen.push(request.url);
        return new Response('asset', { status: 200 });
      },
    },
  };
};

test('www redirects to the apex, keeping path and query', async () => {
  const env = assetsEnv();
  const res = await worker.fetch(new Request('https://www.sirbepy.dev/some/path?x=1#top'), env);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('Location'), 'https://sirbepy.dev/some/path?x=1#top');
  assert.equal(env.seen.length, 0);
});

test('the apex is served from the static assets', async () => {
  const env = assetsEnv();
  const res = await worker.fetch(new Request('https://sirbepy.dev/'), env);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'asset');
  assert.deepEqual(env.seen, ['https://sirbepy.dev/']);
});

test('the voice sample list and clips can be read from another origin, other assets cannot', async () => {
  const env = assetsEnv();
  const cors = async (path) => (await worker.fetch(new Request('https://sirbepy.dev' + path), env)).headers.get('Access-Control-Allow-Origin');
  assert.equal(await cors('/sir-voices/voices.json'), '*');
  assert.equal(await cors('/sir-voices/clips/pocket-alba.mp3'), '*');
  assert.equal(await cors('/'), null);
  assert.equal(await cors('/sir-voices'), null);
});

test("War O'Clock's server answers at its address and at the one before it", async () => {
  const at = (name) => ({ idFromName: (id) => id, get: () => ({ fetch: async () => new Response(name) }) });
  const env = { ...assetsEnv(), WAROCLOCK_GAMES: at('games'), WAROCLOCK_DESK: at('desk') };
  const ask = async (path) => (await worker.fetch(new Request('https://sirbepy.dev' + path), env)).text();
  for (const home of ['/waroclock', '/waroclock-claude']) {
    assert.equal(await ask(home + '/api'), 'games');
    assert.equal(await ask(home + '/api/note'), 'desk');
    assert.equal(await ask(home + '/'), 'asset');
  }
  assert.equal(await ask('/waroclock/apix'), 'asset');
});
