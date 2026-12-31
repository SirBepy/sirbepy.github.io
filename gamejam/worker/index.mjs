// Serves the page and keeps the ratings. One SQLite-backed Durable Object holds everything.
//
//   GET    api/all        every score and comment, and who you are
//   POST   api/join       { name, password } make an account
//   POST   api/login      { name, password }
//   POST   api/joe        { key } Joe's own link. No password
//   POST   api/logout
//   PUT    api/rate       { game, score, theme, note } your rating of one game. It replaces your last one
//   DELETE api/rate       { game, name } take a comment down: your own, or anyone's if you are Joe
//
// This file is public. It holds only the hash of Joe's key. Passwords are salted and hashed, tokens are hashed.
import { ALL } from '../public/gamejam/games.js';

const JOE = '63bc1b6664980aa3971ae45f043c6bb9bc204f51b3ca87f3ab2f0cd195583bda';
const HOME = '/gamejam';
const HOUR = 3600000, YEAR = 31536000;
const IDS = new Set(ALL.map((g) => g.id));
const TAKEN = /^(joe|josip|josipmuzic|sirbepy|bepy|claude|admin)$/;
export const LIMITS = { join: 15, login: 40, name: 60, rate: 400, all: 1500, people: 3000, note: 1000, body: 6000 };

const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const random = () => hex(crypto.getRandomValues(new Uint8Array(24)));
async function scramble(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256));
}
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const no = (status, why) => { throw Object.assign(new Error(why), { status }); };
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
const key = (name) => name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function readName(x) {
  const name = typeof x === 'string' ? x.normalize('NFKC').replace(/\s+/g, ' ').trim() : '';
  if ([...name].length < 2 || [...name].length > 24 || key(name).length < 2 || /[\p{C}<>]/u.test(name)) no(400, 'Pick a name of 2 to 24 letters or numbers.');
  return name;
}
export function readRating(x) {
  if (!IDS.has(x.game)) no(400, 'That game is not on the list.');
  const n = (v) => (v == null ? null : Number.isInteger(v) && v >= 1 && v <= 10 ? v : no(400, 'Scores go from 1 to 10.'));
  const note = typeof x.note === 'string' ? x.note.replace(/[^\P{C}\n]/gu, '').replace(/\n{3,}/g, '\n\n').trim() : '';
  if (note.length > LIMITS.note) no(400, 'That comment is too long. Keep it under 1,000 characters.');
  return { game: x.game, score: n(x.score), theme: n(x.theme), note };
}

export class Ratings {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.seen = new Map();
    for (const q of [
      'CREATE TABLE IF NOT EXISTS people (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, salt TEXT, pass TEXT, joe INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS tokens (hash TEXT PRIMARY KEY, person INTEGER NOT NULL, at INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS ratings (person INTEGER NOT NULL, game TEXT NOT NULL, score INTEGER, theme INTEGER, note TEXT, at INTEGER NOT NULL, PRIMARY KEY (person, game))',
    ]) this.sql.exec(q);
  }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  // Counts what each visitor does in an hour, in memory only.
  pace(who, kind) {
    const hour = Math.floor(Date.now() / HOUR);
    if (this.hour !== hour) { this.hour = hour; this.seen.clear(); }
    const k = kind + ' ' + who, n = (this.seen.get(k) ?? 0) + 1;
    this.seen.set(k, n);
    if (n > LIMITS[kind]) no(429, 'That was a lot of tries. Wait an hour and try again.');
  }
  // Everything visitors may see, read once and kept until somebody rates.
  board() {
    return this.cache ??= this.sql.exec('SELECT p.name, p.joe, r.game, r.score, r.theme, r.note, r.at FROM ratings r JOIN people p ON p.id = r.person ORDER BY r.at DESC').toArray();
  }
  async who(request) {
    const token = /(?:^|;\s*)jam=(\w{48})(?:;|$)/.exec(request.headers.get('cookie') ?? '')?.[1];
    return token ? this.one('SELECT p.id, p.name, p.joe FROM tokens t JOIN people p ON p.id = t.person WHERE t.hash = ?', await sha(token)) : undefined;
  }
  async enter(person, secure) {
    const token = random();
    this.sql.exec('INSERT INTO tokens (hash, person, at) VALUES (?, ?, ?)', await sha(token), person.id, Date.now());
    return json(this.view(person), 200, { 'set-cookie': `jam=${token}; Path=${HOME}; Max-Age=${YEAR}; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}` });
  }
  view(me) {
    return { me: me ? { name: me.name, joe: !!me.joe } : null, ratings: this.board().map((r) => ({ ...r, joe: !!r.joe })) };
  }

  async fetch(request) {
    try {
      const url = new URL(request.url), origin = request.headers.get('origin'), secure = url.protocol === 'https:';
      if (origin ? new URL(origin).host !== url.host : request.method !== 'GET') no(403, 'wrong site');
      const ip = request.headers.get('cf-connecting-ip') ?? '', route = request.method + ' ' + url.pathname.slice(HOME.length + 5);
      const body = async () => {
        const text = await request.text();
        if (text.length > LIMITS.body) no(413, 'That is too long.');
        try { const x = JSON.parse(text); if (x && typeof x === 'object') return x; } catch { /* Not ours. */ }
        return no(400, 'That did not arrive in one piece. Try again.');
      };
      if (route === 'GET all') { this.pace(ip, 'all'); return json(this.view(await this.who(request))); }
      if (route === 'POST join') {
        this.pace(ip, 'join');
        const x = await body(), name = readName(x.name), k = key(name);
        if (typeof x.password !== 'string' || x.password.length < 6 || x.password.length > 200) no(400, 'Use a password of at least 6 characters.');
        const salt = random(), pass = await scramble(x.password, salt);
        if (TAKEN.test(k) || this.one('SELECT id FROM people WHERE key = ?', k)) no(409, 'Somebody already uses that name. Sign in if it is you, or pick another.');
        if (this.one('SELECT COUNT(*) AS n FROM people').n >= LIMITS.people) no(503, 'No room for new accounts right now.');
        this.sql.exec('INSERT INTO people (name, key, salt, pass, at) VALUES (?, ?, ?, ?, ?)', name, k, salt, pass, Date.now());
        return this.enter(this.one('SELECT id, name, joe FROM people WHERE key = ?', k), secure);
      }
      if (route === 'POST login') {
        const x = await body(), k = typeof x.name === 'string' ? key(x.name) : '';
        this.pace(ip, 'login'); this.pace(k, 'name');
        const p = this.one('SELECT id, name, joe, salt, pass FROM people WHERE key = ? AND joe = 0', k);
        const pass = await scramble(typeof x.password === 'string' ? x.password.slice(0, 200) : '', p?.salt ?? 'nobody');
        if (!p || !same(pass, p.pass)) no(401, 'That name and password don’t match.');
        return this.enter(p, secure);
      }
      if (route === 'POST joe') {
        this.pace(ip, 'login');
        const x = await body();
        if (!same(await sha(String(x.key ?? '')), JOE)) no(401, 'That link is not right.');
        this.sql.exec("INSERT OR IGNORE INTO people (name, key, joe, at) VALUES ('Joe', 'joe', 1, ?)", Date.now());
        return this.enter(this.one("SELECT id, name, joe FROM people WHERE key = 'joe'"), secure);
      }
      const me = await this.who(request);
      if (route === 'POST logout') {
        const token = /jam=(\w{48})/.exec(request.headers.get('cookie') ?? '')?.[1];
        if (token) this.sql.exec('DELETE FROM tokens WHERE hash = ?', await sha(token));
        return json(this.view(null), 200, { 'set-cookie': `jam=; Path=${HOME}; Max-Age=0; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}` });
      }
      if (url.pathname.endsWith('/rate')) {
        if (!me) no(401, 'Sign in first.');
        this.pace(me.id, 'rate');
        const x = await body();
        if (request.method === 'PUT') {
          const r = readRating(x);
          if (r.score == null && r.theme == null && !r.note) this.sql.exec('DELETE FROM ratings WHERE person = ? AND game = ?', me.id, r.game);
          else this.sql.exec('INSERT OR REPLACE INTO ratings (person, game, score, theme, note, at) VALUES (?, ?, ?, ?, ?, ?)', me.id, r.game, r.score, r.theme, r.note, Date.now());
        } else if (request.method === 'DELETE') {
          const p = this.one('SELECT id FROM people WHERE key = ?', key(String(x.name ?? '')));
          if (!p || (p.id !== me.id && !me.joe)) no(403, 'You can only take down your own comments.');
          this.sql.exec("UPDATE ratings SET note = '' WHERE person = ? AND game = ?", p.id, String(x.game));
          this.sql.exec("DELETE FROM ratings WHERE score IS NULL AND theme IS NULL AND note = ''");
        } else no(405, 'no');
        this.cache = null;
        return json(this.view(me));
      }
      return no(404, 'Nothing here.');
    } catch (e) {
      if (!e.status) console.error(e);
      return json({ error: e.status ? e.message : 'Something broke on our side. Try again.' }, e.status ?? 500);
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), path = url.pathname;
    if (path !== HOME && !path.startsWith(HOME + '/')) return url.hostname === 'sirbepy.dev' ? fetch(request) : Response.redirect(url.origin + HOME + '/', 302);
    if (path === HOME) return Response.redirect(url.origin + HOME + '/' + url.search, 301);
    if (path.startsWith(HOME + '/api/')) return env.RATINGS.get(env.RATINGS.idFromName('all')).fetch(request);
    return env.ASSETS.fetch(request);
  },
};
