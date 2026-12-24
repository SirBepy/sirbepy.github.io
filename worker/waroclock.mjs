// Shared games for War O'Clock (/waroclock-claude/). One Durable Object keeps small JSON documents and
// tells everyone who is watching when one changes. The rules of the game run in the players' browsers.
//
//   games/<6 digits>                   the setup, seats and clock. The host sets it up and others take a seat. Once it
//                                      runs, the speed only changes by a majority vote, which is counted here.
//   orders/<player>/<game>/<4 digits>  what one player ordered. Only that player writes it.
//   scores/<player>                    one line on the leaderboard. Only that player writes it.
//
// A player is a random key that their browser made up. Others only ever see its hash.
const DAY = 86400000;
export const LIMITS = { sockets: 300, message: 150000, watches: 40, gamesEach: 12, games: 400, scores: 400, burst: 80, perSecond: 15 };
const PATH = /^(?:games\/\d{6}|scores\/[a-f0-9]{20}|orders\/[a-f0-9]{20}\/\d{6}\/\d{4})$/;
const LIST = /^(?:games|scores|orders\/[a-f0-9]{20}\/\d{6})$/;
const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
export const blend = (a, b) => {
  const out = { ...a };
  for (const k of Object.keys(b)) out[k] = plain(out[k]) && plain(b[k]) ? blend(out[k], b[k]) : b[k];
  return out;
};
const no = (code) => {
  throw Object.assign(new Error(code), { code });
};

// Votes on the speed of a running game. More than half of the people who still play must agree. A vote
// of 0 means that someone has left and does not count. This follows src/shared.ts in the game's repository.
const SPEEDS = [1, 2, 6, 12, 60];
export function count(game, now) {
  const votes = game.votes ?? {};
  const people = (game.roster ?? []).map((r) => r?.uid).filter((uid) => uid && votes[uid] !== 0);
  const rate = SPEEDS.find((s) => people.filter((uid) => votes[uid] === s).length * 2 > people.length);
  if (!rate) return game;
  const { base = 0, at = now, rate: was = 0 } = game.clock ?? {};
  const kept = Object.fromEntries(Object.entries(votes).filter(([, v]) => v === 0));
  return { ...game, votes: kept, speed: rate, clock: { base: Math.floor(base + (Math.max(0, now - at) * was) / 360000), at: now, rate } };
}
const isVote = (me, data, was) =>
  was.state === 'running' && !!was.roster?.some((r) => r?.uid === me) && Object.keys(data).join() === 'votes' && plain(data.votes) &&
  Object.keys(data.votes).join() === me && [null, 0, ...SPEEDS].includes(data.votes[me]);

// What a player may do. `was` is the document as it stands, or null.
export function allowed(me, op, path, data, was, game) {
  const [kind, id] = path.split('/');
  if (kind === 'scores') return id === me && op !== 'merge';
  if (kind === 'orders') return id === me && op !== 'merge' && (op === 'remove' || !!game?.roster?.some((r) => r?.uid === me));
  if (op === 'set') return !was && data.host === me && data.state === 'open';
  if (!was) return false;
  if (op === 'merge' && isVote(me, data, was)) return true;
  // The host sets a game up and starts it. After that they can only record how it ended, or delete it.
  if (was.host === me) return op === 'remove' || (was.state === 'open' ? !('host' in data) : data.state === 'over' && Object.keys(data).every((k) => k === 'state' || k === 'result'));
  // Everyone else may only take or leave a seat, and only before the game starts.
  return op === 'merge' && was.state === 'open' && Object.keys(data).join() === 'folk' && plain(data.folk) && Object.keys(data.folk).join() === me;
}

export class WarOClockGames {
  constructor(ctx) {
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    this.pace = new WeakMap();
    this.sql.exec('CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, list TEXT NOT NULL, host TEXT, data TEXT NOT NULL, touched INTEGER NOT NULL)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS by_list ON docs (list, touched)');
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('War O’Clock keeps its shared games here.', { status: 426 });
    if (this.ctx.getWebSockets().length >= LIMITS.sockets) return new Response('Full', { status: 503 });
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + DAY);
    const [mine, theirs] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(theirs);
    theirs.serializeAttachment({ me: '', watch: [] });
    return new Response(null, { status: 101, webSocket: mine });
  }

  read(path) {
    const row = this.sql.exec('SELECT data FROM docs WHERE path = ?', path).toArray()[0];
    return row ? JSON.parse(row.data) : null;
  }
  count(where, ...args) {
    return this.sql.exec(`SELECT COUNT(*) AS n FROM docs WHERE ${where}`, ...args).one().n;
  }
  tell(path, data) {
    const list = path.slice(0, path.lastIndexOf('/'));
    const text = JSON.stringify({ path, data });
    for (const ws of this.ctx.getWebSockets()) {
      const { watch } = ws.deserializeAttachment() ?? { watch: [] };
      if (watch.includes(path) || watch.includes(list)) try { ws.send(text); } catch { /* It is closing. */ }
    }
  }
  write(path, data) {
    const list = path.slice(0, path.lastIndexOf('/'));
    this.sql.exec('INSERT OR REPLACE INTO docs (path, list, host, data, touched) VALUES (?, ?, ?, ?, ?)', path, list, data.host ?? null, JSON.stringify(data), Date.now());
    this.tell(path, data);
  }
  remove(path) {
    this.sql.exec('DELETE FROM docs WHERE path = ?', path);
    if (path.startsWith('games/')) this.sql.exec("DELETE FROM docs WHERE path GLOB 'orders/*/' || ? || '/*'", path.slice(6));
    this.tell(path, null);
  }

  handle(ws, who, m) {
    if (m.op === 'watch' || m.op === 'unwatch') {
      if (typeof m.path !== 'string' || !(PATH.test(m.path) || LIST.test(m.path))) no('invalid_argument');
      const watch = who.watch.filter((p) => p !== m.path);
      if (m.op === 'watch') watch.push(m.path);
      if (watch.length > LIMITS.watches) no('resource_exhausted');
      ws.serializeAttachment({ ...who, watch });
      if (m.op === 'unwatch') return null;
      if (PATH.test(m.path)) return this.read(m.path);
      return this.sql.exec('SELECT path, data FROM docs WHERE list = ? ORDER BY touched DESC LIMIT 500', m.path).toArray().map((r) => [r.path.slice(m.path.length + 1), JSON.parse(r.data)]);
    }
    if (typeof m.path !== 'string' || !PATH.test(m.path)) no('invalid_argument');
    if (m.op === 'get') return this.read(m.path);
    if (!['set', 'merge', 'remove'].includes(m.op) || (m.op !== 'remove' && !plain(m.data))) no('invalid_argument');
    const [kind, , table] = m.path.split('/');
    const was = this.read(m.path);
    if (m.op === 'remove' && !was) return null;
    if (!allowed(who.me, m.op, m.path, m.data, was, kind === 'orders' ? this.read('games/' + table) : null)) no('invalid_argument');
    if (m.op === 'remove') return this.remove(m.path), null;
    if (kind === 'games' && !was && (this.count("list = 'games'") >= LIMITS.games || this.count("list = 'games' AND host = ?", who.me) >= LIMITS.gamesEach)) no('quota_exceeded');
    if (kind === 'scores' && !was && this.count("list = 'scores'") >= LIMITS.scores) this.sql.exec("DELETE FROM docs WHERE path = (SELECT path FROM docs WHERE list = 'scores' ORDER BY touched LIMIT 1)");
    const next = m.op === 'merge' ? blend(was, m.data) : m.data;
    this.write(m.path, kind === 'games' && next.state === 'running' && was?.state === 'running' ? count(next, Date.now()) : next);
    if (kind === 'orders') this.sql.exec('UPDATE docs SET touched = ? WHERE path = ?', Date.now(), 'games/' + table);
    return null;
  }

  async webSocketMessage(ws, text) {
    let id = 0;
    try {
      if (typeof text !== 'string' || text.length > LIMITS.message || text.includes('__proto__')) no('invalid_argument');
      const p = this.pace.get(ws) ?? { left: LIMITS.burst, at: Date.now() };
      p.left = Math.min(LIMITS.burst, p.left + ((Date.now() - p.at) / 1000) * LIMITS.perSecond) - 1;
      p.at = Date.now();
      this.pace.set(ws, p);
      const m = JSON.parse(text);
      id = Number(m?.id) || 0;
      if (p.left < 0) no('resource_exhausted');
      const who = ws.deserializeAttachment();
      if (m.op === 'hello') {
        if (typeof m.key !== 'string' || m.key.length < 20 || m.key.length > 100) no('invalid_argument');
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('waroclock/' + m.key)));
        const me = [...hash.slice(0, 10)].map((b) => b.toString(16).padStart(2, '0')).join('');
        ws.serializeAttachment({ me, watch: [] });
        ws.send(JSON.stringify({ id, ok: { me, now: Date.now() } }));
        return;
      }
      if (!who?.me) no('invalid_argument');
      ws.send(JSON.stringify({ id, ok: this.handle(ws, who, m) }));
    } catch (e) {
      try { ws.send(JSON.stringify({ id, error: e?.code ?? 'invalid_argument' })); } catch { /* It is gone. */ }
    }
  }
  webSocketClose(ws) {
    try { ws.close(); } catch { /* Closed already. */ }
  }

  // Once a day, clear away games nobody has touched: a week for ones that never began, two months for the rest.
  async alarm() {
    const old = this.sql.exec("SELECT path, data, touched FROM docs WHERE list = 'games' AND touched < ?", Date.now() - 7 * DAY).toArray();
    for (const r of old) if (JSON.parse(r.data).state === 'open' || r.touched < Date.now() - 60 * DAY) this.remove(r.path);
    if (this.count('1 = 1')) await this.ctx.storage.setAlarm(Date.now() + DAY);
  }
}
