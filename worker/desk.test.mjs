import { test } from 'node:test';
import assert from 'node:assert/strict';
import { envelope, whoIs } from './desk.mjs';

const b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
const sign = async (claims, head = { alg: 'RS256', kid: 'k1' }) => {
  const text = `${b64(head)}.${b64(claims)}`;
  return `${text}.${Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(text))).toString('base64url')}`;
};
const good = { iss: 'https://accounts.google.com', aud: 'us', sub: '42', exp: Date.now() / 1000 + 600 };

test('a Google sign-in counts only when it is genuine, for us and still valid', async () => {
  const id = await whoIs(await sign(good), 'us', [jwk]);
  assert.match(id, /^[a-f0-9]{64}$/);
  for (const bad of [{ aud: 'them' }, { iss: 'https://example.com' }, { exp: 1 }, { sub: '' }]) await assert.rejects(whoIs(await sign({ ...good, ...bad }), 'us', [jwk]));
  const [head, , sig] = (await sign(good)).split('.');
  await assert.rejects(whoIs(`${head}.${b64({ ...good, sub: '43' })}.${sig}`, 'us', [jwk]));
  await assert.rejects(whoIs(await sign(good, { alg: 'none', kid: 'k1' }), 'us', [jwk]));
  await assert.rejects(whoIs(await sign(good), '', [jwk]));
  await assert.rejects(whoIs('nonsense', 'us', [jwk]));
});

test('errors are handed to Sentry in the form it expects', () => {
  const { url, body } = envelope('https://abc@o1.ingest.sentry.io/77', { message: 'TypeError: x', stack: 'at y' });
  assert.equal(url, 'https://o1.ingest.sentry.io/api/77/envelope/?sentry_key=abc&sentry_version=7');
  const [head, item, event] = body.split('\n').map((l) => JSON.parse(l));
  assert.equal(head.event_id, event.event_id);
  assert.equal(item.type, 'event');
  assert.equal(event.exception.values[0].type, 'TypeError');
});
