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
