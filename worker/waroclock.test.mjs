import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowed, blend, count } from './waroclock.mjs';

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

test('nobody can skip or pause a running game, not even its host', () => {
  const running = game({ state: 'running', roster: [{ uid: me }, { uid: other }] });
  for (const data of [{ clock: { base: 999, at: 0, rate: 0 } }, { speed: 60 }, { votes: { [me]: 60 } }, { votes: { [other]: 7 } }, { state: 'open' }, { state: 'over', clock: {} }]) assert.ok(!allowed(other, 'merge', 'games/123456', data, running), JSON.stringify(data));
  assert.ok(allowed(other, 'merge', 'games/123456', { state: 'over', result: { won: true } }, running));
  for (const v of [60, 0, null]) assert.ok(allowed(me, 'merge', 'games/123456', { votes: { [me]: v } }, running));
  assert.ok(!allowed('c'.repeat(20), 'merge', 'games/123456', { votes: { ['c'.repeat(20)]: 60 } }, running));
});

test('a new speed takes a majority and never moves the clock', () => {
  const g = (votes, ...uids) => ({ state: 'running', speed: 12, votes, roster: uids.map((uid) => ({ uid })), clock: { base: 100, at: 0, rate: 12 } });
  assert.equal(count(g({ a: 60 }, 'a', 'b', ''), 60000).clock.rate, 12);
  const next = count(g({ a: 60, b: 60, c: 0 }, 'a', 'b', 'c', 'd', ''), 300000);
  assert.deepEqual(next.clock, { base: 110, at: 300000, rate: 60 });
  assert.deepEqual(next.votes, { c: 0 });
  assert.equal(count(g({ a: 60, b: 60 }, 'a', 'b', 'c', 'd'), 0).clock.rate, 12, 'half is not a majority');
});
