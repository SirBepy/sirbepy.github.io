import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readName, readRating } from '../worker/index.mjs';
import { ALL, GAMES } from '../public/gamejam/games.js';

test('names are tidied and odd ones refused', () => {
  assert.equal(readName('  Mia   K '), 'Mia K');
  for (const bad of ['', 'a', '<b>x</b>', '!!!', 'x'.repeat(25), 5]) assert.throws(() => readName(bad), { status: 400 });
});
test('a rating is whole numbers from 1 to 10 for a game on the list', () => {
  assert.deepEqual(readRating({ game: 'hijack', score: 8, note: ' hi ' }), { game: 'hijack', score: 8, theme: null, note: 'hi' });
  for (const bad of [{ game: 'nope' }, { game: 'hijack', score: 11 }, { game: 'hijack', score: 1.5 }, { game: 'hijack', theme: '7' }, { game: 'hijack', note: 'x'.repeat(1001) }]) assert.throws(() => readRating(bad), { status: 400 });
});
test('every game has a picture and somewhere to play it', () => {
  const at = (p) => existsSync(new URL('../public/gamejam/' + p, import.meta.url));
  assert.equal(new Set(ALL.map((g) => g.id)).size, ALL.length);
  for (const g of GAMES) { assert.ok(at(`img/${g.id}.webp`), g.id); assert.ok(g.play || at(`play/${g.file}/index.html`), g.id); }
});
test('every game says how it can be played', () => {
  for (const g of GAMES) assert.ok(g.ways?.length && g.ways.every((w) => ['multi', 'solo', 'later'].includes(w)), g.id);
});
