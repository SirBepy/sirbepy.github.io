import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowed, blend } from './waroclock.mjs';

const me = 'a'.repeat(20);
const other = 'b'.repeat(20);
const game = (more) => ({ host: other, state: 'open', folk: {}, roster: [], ...more });

test('only the host changes a game, and nobody can take it over', () => {
  assert.ok(allowed(me, 'set', 'games/123456', { host: me, state: 'open' }, null));
  assert.ok(!allowed(me, 'set', 'games/123456', { host: me, state: 'open' }, game()));
  assert.ok(!allowed(me, 'set', 'games/123456', { host: other, state: 'open' }, null));
  assert.ok(!allowed(me, 'merge', 'games/123456', { state: 'running' }, game()));
  assert.ok(!allowed(me, 'merge', 'games/123456', { host: me }, game()));
  assert.ok(!allowed(me, 'remove', 'games/123456', undefined, game()));
  assert.ok(allowed(other, 'merge', 'games/123456', { state: 'running' }, game()));
  assert.ok(allowed(other, 'remove', 'games/123456', undefined, game()));
});

test('a guest takes their own seat, and only before the start', () => {
  assert.ok(allowed(me, 'merge', 'games/123456', { folk: { [me]: { seat: 1 } } }, game()));
  assert.ok(!allowed(me, 'merge', 'games/123456', { folk: { [other]: null } }, game()));
  assert.ok(!allowed(me, 'merge', 'games/123456', { folk: { [me]: null, [other]: null } }, game()));
  assert.ok(!allowed(me, 'merge', 'games/123456', { folk: { [me]: { seat: 1 } } }, game({ state: 'running' })));
});

test('orders and scores belong to the player who wrote them', () => {
  const running = game({ state: 'running', roster: [{ uid: me }] });
  assert.ok(allowed(me, 'set', `orders/${me}/123456/0000`, { o: [] }, null, running));
  assert.ok(!allowed(other, 'set', `orders/${me}/123456/0000`, { o: [] }, null, running));
  assert.ok(!allowed(other, 'set', `orders/${other}/123456/0000`, { o: [] }, null, running));
  assert.ok(allowed(me, 'set', `scores/${me}`, {}, null));
  assert.ok(!allowed(me, 'set', `scores/${other}`, {}, null));
});

test('a merge changes only the fields it names', () => {
  assert.deepEqual(blend({ a: 1, folk: { x: { seat: 0 } } }, { folk: { y: { seat: 1 } } }), { a: 1, folk: { x: { seat: 0 }, y: { seat: 1 } } });
  assert.deepEqual(blend({ folk: { x: { seat: 0 } } }, { folk: { x: null } }), { folk: { x: null } });
});
