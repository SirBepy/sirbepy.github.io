// Everything about War O'Clock (/waroclock-claude/) that is not a shared game: comments and voice messages,
// errors, and progress that follows a player from one device to another.
//
//   POST api/note                 leave a comment, a recording or both
//   POST api/error                report that something broke. Goes on to Sentry when SENTRY_DSN is set
//   POST api/account              start keeping progress online, by itself or with a Google sign-in
//   GET, PUT, DELETE api/save     read, write or forget that progress, with the token the account gave out
//   GET api/about                 what this server can do
//   GET api/notes, api/notes/<n>/audio, api/errors and POST api/notes/<n>/done are for the maker only
//
// This file is public. It holds only the hash of the maker's key, and tokens are stored as hashes too.
const MAKER = '858fed7608a0cd616d3fa335a7720c25baa8b89f41178a7ef59b460010c78768';
const HOUR = 3600000;
const DAY = 24 * HOUR;
export const LIMITS = { note: 12, error: 40, account: 15, save: 1500, body: 2000000, audio: 1200000, text: 4000, notes: 500, errors: 300, accounts: 3000, data: 1200000 };

const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha = async (text) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const clip = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const no = (status, why) => {
  throw Object.assign(new Error(why), { status });
};
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

// Checks a sign-in with Google and gives back who it is. Nothing but a hash of that number is kept.
export async function whoIs(credential, client, keys, now = Date.now()) {
  const parts = clip(credential, 5000).split('.');
  if (!client || parts.length !== 3) no(400, 'bad sign-in');
  const read = (s) => JSON.parse(new TextDecoder().decode(bytes(s.replace(/-/g, '+').replace(/_/g, '/'))));
  let head, claims, sign;
  try {
    [head, claims] = [read(parts[0]), read(parts[1])];
    sign = bytes(parts[2].replace(/-/g, '+').replace(/_/g, '/'));
  } catch { no(400, 'bad sign-in'); }
  const jwk = keys.find((k) => k.kid === head.kid);
  if (head.alg !== 'RS256' || !jwk) no(401, 'bad sign-in');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const real = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sign, new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!real || claims.aud !== client || !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) || !(claims.exp * 1000 > now) || !claims.sub) no(401, 'bad sign-in');
  return sha('waroclock/google/' + claims.sub);
}

// What Sentry wants to receive for one error.
export function envelope(dsn, e, now = Date.now()) {
  const u = new URL(dsn);
  const id = crypto.randomUUID().replace(/-/g, '');
  const event = {
    event_id: id, timestamp: now / 1000, platform: 'javascript', level: 'error', environment: 'live', logger: 'waroclock',
    exception: { values: [{ type: clip(e.message, 200).split(':')[0].slice(0, 60) || 'Error', value: clip(e.message, 500) }] },
    fingerprint: [clip(e.message, 200)], extra: { stack: clip(e.stack, 4000), where: clip(e.where, 500) }, tags: { build: clip(e.build, 40) },
  };
  return { url: `${u.origin}/api${u.pathname}/envelope/?sentry_key=${u.username}&sentry_version=7`, body: [{ event_id: id, sent_at: new Date(now).toISOString() }, { type: 'event' }, event].map((x) => JSON.stringify(x)).join('\n') };
}

export class WarOClockDesk {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.seen = new Map();
    for (const q of [
      'CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, name TEXT, text TEXT, place TEXT, mime TEXT, audio BLOB, done INTEGER NOT NULL DEFAULT 0)',
      'CREATE TABLE IF NOT EXISTS errors (id TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, times INTEGER NOT NULL, message TEXT, stack TEXT, place TEXT, build TEXT)',
      'CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, google TEXT UNIQUE, rev INTEGER NOT NULL, data TEXT, touched INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS tokens (hash TEXT PRIMARY KEY, account TEXT NOT NULL)',
    ]) this.sql.exec(q);
  }
  one(q, ...a) {
    return this.sql.exec(q, ...a).toArray()[0];
  }
  // Counts what each visitor sends in an hour, in memory only.
  pace(who, kind) {
    const hour = Math.floor(Date.now() / HOUR);
    if (this.hour !== hour) { this.hour = hour; this.seen.clear(); }
    const k = `${kind} ${who}`;
    const n = (this.seen.get(k) ?? 0) + 1;
    this.seen.set(k, n);
    if (n > LIMITS[kind]) no(429, 'too many');
  }
  async account(request) {
    const token = /^Bearer (\w{20,100})$/.exec(request.headers.get('authorization') ?? '')?.[1];
    const row = token && this.one('SELECT account FROM tokens WHERE hash = ?', await sha(token));
    return (row && this.one('SELECT id, rev, data FROM accounts WHERE id = ?', row.account)) || no(401, 'unknown');
  }

  async fetch(request) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/^.*\/api\//, '');
      const origin = request.headers.get('origin');
      if (origin && new URL(origin).host !== url.host) no(403, 'wrong site');
      if (Number(request.headers.get('content-length')) > LIMITS.body) no(413, 'too big');
      const who = request.headers.get('cf-connecting-ip') ?? '';
      const body = async () => {
        const text = await request.text();
        if (text.length > LIMITS.body) no(413, 'too big');
        try { const x = JSON.parse(text); if (x && typeof x === 'object') return x; } catch { /* Not ours. */ }
        return no(400, 'not understood');
      };
      const route = `${request.method} ${path}`;
      if (route === 'GET about') return json({ google: this.env.GOOGLE_CLIENT_ID ?? '' });
      if (route === 'POST note') return this.pace(who, 'note'), json(this.note(await body()));
      if (route === 'POST error') return this.pace(who, 'error'), json(await this.broke(await body()));
      if (route === 'POST account') return this.pace(who, 'account'), json(await this.join(await body()));
      if (path === 'save') {
        this.pace(who, 'save');
        const a = await this.account(request);
        if (request.method === 'GET') return json({ rev: a.rev, data: a.data && JSON.parse(a.data) });
        if (request.method === 'DELETE') {
          this.sql.exec('DELETE FROM accounts WHERE id = ?', a.id);
          this.sql.exec('DELETE FROM tokens WHERE account = ?', a.id);
          return json({ ok: true });
        }
        if (request.method !== 'PUT') no(405, 'no');
        const { rev, data } = await body();
        const text = JSON.stringify(data ?? null);
        if (!data || typeof data !== 'object' || text.length > LIMITS.data) no(400, 'not understood');
        // Someone saved from another device in between. The page puts the two together and tries again.
        if (rev !== a.rev) return json({ rev: a.rev, data: a.data && JSON.parse(a.data) }, 409);
        this.sql.exec('UPDATE accounts SET rev = rev + 1, data = ?, touched = ? WHERE id = ?', text, Date.now(), a.id);
        return json({ rev: a.rev + 1 });
      }
      return await this.maker(request, route);
    } catch (e) {
      return json({ error: e.status ? e.message : 'something broke' }, e.status ?? 500);
    }
  }

  note(m) {
    const text = clip(m.text, LIMITS.text).trim();
    const audio = typeof m.audio === 'string' && m.audio ? (() => { try { return bytes(m.audio); } catch { return no(400, 'not understood'); } })() : null;
    if (!text && !audio?.length) no(400, 'empty');
    if (audio?.length > LIMITS.audio) no(413, 'too big');
    if (this.one('SELECT COUNT(*) AS n FROM notes').n >= LIMITS.notes) {
      this.sql.exec('DELETE FROM notes WHERE id = (SELECT id FROM notes WHERE done = 1 ORDER BY id LIMIT 1)');
      if (this.one('SELECT COUNT(*) AS n FROM notes').n >= LIMITS.notes) no(503, 'full');
    }
    this.sql.exec('INSERT INTO notes (at, name, text, place, mime, audio) VALUES (?, ?, ?, ?, ?, ?)', Date.now(), clip(m.name, 40), text, clip(m.where, 500), /^audio\/[\w.+-]{1,30}/.exec(clip(m.mime, 60))?.[0] ?? '', audio);
    return { ok: true };
  }
  async broke(m) {
    const message = clip(m.message, 500);
    if (!message) no(400, 'empty');
    const id = (await sha(message + clip(m.stack, 300))).slice(0, 20);
    const now = Date.now();
    this.sql.exec('INSERT INTO errors (id, first, last, times, message, stack, place, build) VALUES (?, ?, ?, 1, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET last = excluded.last, times = times + 1, place = excluded.place, build = excluded.build', id, now, now, message, clip(m.stack, 4000), clip(m.where, 500), clip(m.build, 40));
    this.sql.exec('DELETE FROM errors WHERE id IN (SELECT id FROM errors ORDER BY last DESC LIMIT -1 OFFSET ?)', LIMITS.errors);
    if (this.env.SENTRY_DSN) {
      const e = envelope(this.env.SENTRY_DSN, m, now);
      this.ctx.waitUntil(fetch(e.url, { method: 'POST', body: e.body, headers: { 'content-type': 'application/x-sentry-envelope' } }).catch(() => {}));
    }
    return { ok: true };
  }
  async join(m) {
    let google = null;
    if (m.google) {
      const keys = await (await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600 } })).json();
      google = await whoIs(m.google, this.env.GOOGLE_CLIENT_ID, keys.keys ?? []);
    }
    let id = google && this.one('SELECT id FROM accounts WHERE google = ?', google)?.id;
    if (!id) {
      // Make room by forgetting progress that nobody has opened for a year.
      this.sql.exec('DELETE FROM accounts WHERE touched < ?', Date.now() - 365 * DAY);
      this.sql.exec('DELETE FROM tokens WHERE account NOT IN (SELECT id FROM accounts)');
      if (this.one('SELECT COUNT(*) AS n FROM accounts').n >= LIMITS.accounts) no(503, 'full');
      id = crypto.randomUUID();
      this.sql.exec('INSERT INTO accounts (id, google, rev, data, touched) VALUES (?, ?, 0, NULL, ?)', id, google, Date.now());
    }
    const token = hex(crypto.getRandomValues(new Uint8Array(24)));
    this.sql.exec('INSERT INTO tokens (hash, account) VALUES (?, ?)', await sha(token), id);
    return { token };
  }

  async maker(request, route) {
    const key = /^Bearer (\w+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
    if (!key || (await sha(key)) !== MAKER) no(404, 'nothing here');
    if (route === 'GET notes') return json(this.sql.exec('SELECT id, at, name, text, place, mime, LENGTH(audio) AS audio, done FROM notes ORDER BY id').toArray());
    if (route === 'GET errors') return json(this.sql.exec('SELECT * FROM errors ORDER BY last DESC').toArray());
    const [, id, what] = /^(?:GET|POST) notes\/(\d+)\/(audio|done)$/.exec(route) ?? no(404, 'nothing here');
    const row = this.one('SELECT mime, audio FROM notes WHERE id = ?', Number(id)) ?? no(404, 'nothing here');
    if (what === 'done') return this.sql.exec('UPDATE notes SET done = 1, audio = NULL WHERE id = ?', Number(id)), json({ ok: true });
    return row.audio ? new Response(row.audio, { headers: { 'content-type': row.mime || 'application/octet-stream' } }) : no(404, 'nothing here');
  }
}
