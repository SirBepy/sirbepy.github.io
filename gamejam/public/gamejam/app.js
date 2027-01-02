import { GAMES, IDEAS, ALL } from './games.js';
import { CROWD, WHO, figure } from './crowd.js';

const $ = (q, at = document) => at.querySelector(q);
const HOME = 'https://sirbepy.dev/gamejam/';
let me = null, ratings = [], by = 'claude', only = 'all', after = null, up = false;
const open = new Set(), drafts = {};

// Builds an element. Text always goes in as text, never as HTML.
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f); else if (k === 'html') e.innerHTML = v; else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  e.append(...kids.flat().filter((x) => x != null && x !== false));
  return e;
}
async function ask(method, path, body) {
  let r, data;
  try {
    r = await fetch('/gamejam/api/' + path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) });
    data = await r.json();
  } catch { throw new Error('Can’t reach the site right now. Check your connection and try again.'); }
  if (r.status === 401 && me) { me = null; paint(); }
  if (!r.ok) throw new Error(data.error);
  me = data.me; ratings = data.ratings; up = true; $('#trouble').hidden = true;
}
let toastT;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const show = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
function tally(id) {
  const all = ratings.filter((r) => r.game === id), others = all.filter((r) => !r.joe);
  const scores = others.map((r) => r.score).filter(Boolean), themes = all.map((r) => r.theme).filter(Boolean);
  const joes = all.find((r) => r.joe);
  return { joe: joes?.score ?? null, joeTheme: joes?.theme ?? null, people: mean(scores), n: scores.length, themes, mine: me && all.find((r) => r.name === me.name), notes: all.filter((r) => r.note) };
}

function sorted() {
  const val = (g) => ({ claude: g.claude.all, theme: g.claude.theme, ...(({ joe, people }) => ({ joe, people }))(tally(g.id)) })[by] ?? -1;
  // Joe's equal scores are settled by the invasion score Joe gave.
  const tie = (g) => (by === 'joe' ? tally(g.id).joeTheme ?? -1 : 0);
  return [...GAMES].sort((a, b) => val(b) - val(a) || tie(b) - tie(a) || b.claude.all - a.claude.all);
}

async function rate(id, change) {
  if (!me) { after = () => rate(id, change); return door(); }
  const old = tally(id).mine ?? {};
  try {
    await ask('PUT', 'rate', { game: id, score: old.score ?? null, theme: old.theme ?? null, note: old.note ?? '', ...change });
    if ('note' in change) delete drafts[id];
    toast('note' in change ? 'Comment saved. Thanks!' : 'Score saved.');
  } catch (e) { toast(e.message); }
  redraw(id);
}

function pips(id, field, label, mine) {
  const now = mine?.[field] ?? 0;
  return el('fieldset', {}, el('legend', {}, label), el('div', { class: 'pips' }, Array.from({ length: 10 }, (_, i) => i + 1).map((n) =>
    el('button', { type: 'button', class: n < now ? 'on' : null, 'aria-pressed': String(n === now), 'data-k': `${id}-${field}-${n}`, on: { click: () => rate(id, { [field]: n === now ? null : n }) } }, String(n)))));
}
function deep(g) {
  const t = tally(g.id), box = el('div', { class: 'deep', id: 'deep-' + g.id });
  const about = el('div', { class: 'about' });
  const add = (h, p) => p && about.append(el('div', {}, el('h4', {}, h), el('p', {}, p)));
  if (g.how) { add('How it plays', g.how); add('How close it is to invasion', g.theme); add('What Joe has said so far', g.joe ?? 'Nothing yet.'); }
  const note = el('textarea', { 'aria-label': 'Your comment on ' + g.name, maxlength: 1000, placeholder: 'It would be better if…', 'data-k': g.id + '-note', on: { input: (e) => { drafts[g.id] = e.target.value; } } });
  note.value = drafts[g.id] ?? t.mine?.note ?? '';
  const talk = el('div', { class: 'talk' }, t.notes.map((r) => el('article', { class: r.joe ? 'joe' : null },
    el('header', {}, el('b', {}, r.name), r.score ? el('span', {}, `gave it ${r.score}`) : null,
      me && (me.joe || me.name === r.name) ? el('button', { type: 'button', on: { click: async () => { try { await ask('DELETE', 'rate', { game: g.id, name: r.name }); delete drafts[g.id]; toast('Comment removed.'); } catch (e) { toast(e.message); } redraw(g.id); } } }, 'Remove') : null),
    el('p', {}, r.note))));
  if (g.how) box.append(about);
  box.append(el('div', { class: 'rate' }, pips(g.id, 'score', 'Your score', t.mine), pips(g.id, 'theme', 'Does it feel like an invasion?', t.mine),
    el('div', { class: 'rate', style: 'gap:10px' }, el('h4', { style: 'margin:0' }, 'What would make it better?'), note, el('button', { type: 'button', class: 'send', 'data-k': g.id + '-send', on: { click: () => (note.value.trim() || t.mine?.note ? rate(g.id, { note: note.value }) : note.focus()) } }, t.mine?.note ? 'Update comment' : 'Send comment')),
    talk));
  return box;
}
function scores(g, t) {
  const box = (who, c, n, none) => el('div', { class: n == null ? 'none' : null, style: `--c:var(--${c})` }, el('span', {}, who), el('b', {}, n == null ? none : show(n)));
  return el('div', { class: 'scores' }, box('Claude', 'claude', g.claude.all), box('Joe', 'joe', t.joe, 'Not yet'), box(t.n ? `Everyone (${t.n})` : 'Everyone', 'people', t.people, 'No votes'));
}
function toggle(g) {
  const on = open.has(g.id);
  return el('button', { type: 'button', class: 'more', 'aria-expanded': String(on), 'data-k': g.id + '-more', on: { click: () => { on ? open.delete(g.id) : open.add(g.id); redraw(g.id); } } }, on ? 'Show less' : tally(g.id).mine ? 'Change my rating' : 'Rate it');
}
const PERSON = (x) => `<circle cx="${x}" cy="7" r="4"/><path d="M${x - 7} 20a7 7 0 0 1 14 0z"/>`;
const WAYS = { multi: 'Multiplayer', solo: 'Single player', later: 'Multiplayer later' };
const icon = (w) => `<svg viewBox="0 0 ${w === 'solo' ? 16 : 28} 20" aria-hidden="true">${w === 'solo' ? PERSON(8) : PERSON(8) + PERSON(20)}</svg>`;
const way = (w) => { const e = el('span', { class: 'way ' + w, html: icon(w) }); e.append(WAYS[w]); return e; };
const fits = (g, w) => w === 'all' || g.ways.includes(w) || (w === 'multi' && g.ways.includes('later'));
function filters() {
  return [['all', 'All'], ['multi', WAYS.multi], ['solo', WAYS.solo]].map(([w, text]) => {
    const b = el('button', { type: 'button', 'aria-pressed': String(only === w), on: { click: () => { only = w; paint(); $('#filter [aria-pressed=true]').focus({ preventScroll: true }); } }, html: w === 'all' ? '' : icon(w) });
    b.append(text + ' ', el('i', {}, String(GAMES.filter((g) => fits(g, w)).length))); return b;
  });
}
function card(g, i) {
  const t = tally(g.id), notes = t.notes.length, theme = g.claude.theme;
  const link = g.play ?? `/gamejam/play/${g.file}/`;
  return el('article', { class: 'game', id: g.id },
    el('div', { class: 'pic' }, el('img', { src: `/gamejam/img/${g.id}.webp`, alt: `${g.name}, a picture of the game`, loading: i > 1 ? 'lazy' : null, width: 1120, height: 700 }), el('span', { class: 'place', 'aria-label': 'Place ' + (i + 1) }, String(i + 1))),
    el('div', { class: 'info' },
      el('div', { class: 'ways' }, g.ways.map(way)),
      el('div', {}, el('h3', {}, g.name), el('p', { class: 'line' }, g.line)),
      el('p', { class: 'facts' }, g.facts.join(', ')),
      scores(g, t),
      el('div', { class: 'meter' }, el('span', {}, 'Invasion'), el('div', { class: 'track', style: `--at:${theme * 10}%`, html: `<svg viewBox="0 0 100 100" aria-hidden="true">${CROWD[WHO[g.id] ?? 'germ']}</svg>` }), el('b', { title: 'Claude’s score for how well it fits the theme' }, show(theme))),
      el('div', { class: 'two' }, el('p', {}, el('b', {}, 'Strength: '), g.good), el('p', {}, el('b', {}, 'Weakness: '), g.bad)),
      el('div', { class: 'acts' }, el('a', { class: 'play', href: link, target: '_blank', rel: 'noopener' }, 'Play'),
        g.extra ? el('a', { class: 'play', href: g.extra.href, target: '_blank', rel: 'noopener' }, g.extra.text) : null, toggle(g),
        notes ? el('span', { class: 'facts' }, notes === 1 ? '1 comment' : `${notes} comments`) : null,
        g.playNote ? el('p', { class: 'note' }, g.playNote) : null)),
    open.has(g.id) ? deep(g) : null);
}
function pitch(g) {
  const t = tally(g.id);
  return el('article', { class: 'pitch', id: g.id }, el('div', {}, el('h3', {}, g.name), el('p', { class: 'line' }, g.line)), scores(g, t),
    el('p', { class: 'two' }, el('span', {}, el('b', {}, 'Claude: '), g.take), el('span', {}, el('b', {}, 'Joe: '), g.joe ?? 'Nothing said yet.')),
    el('div', { class: 'acts' }, toggle(g)), open.has(g.id) ? deep(g) : null);
}

// Redraws one card in place and keeps the keyboard where it was, so the list never jumps while somebody rates.
function redraw(id) {
  const old = document.getElementById(id), k = document.activeElement?.dataset?.k, g = ALL.find((x) => x.id === id);
  old.replaceWith(IDEAS.includes(g) ? pitch(g) : card(g, Number($('.place', old).textContent) - 1));
  if (k) $(`[data-k="${k}"]`)?.focus({ preventScroll: true });
  who();
}
function who() { $('#me').textContent = me ? me.name : ''; $('#sign').textContent = me ? 'Sign out' : 'Sign in'; }
function paint() {
  $('#filter').replaceChildren(...filters()); $('#list').replaceChildren(...sorted().map((g, i) => [g, i]).filter(([g]) => fits(g, only)).map(([g, i]) => card(g, i))); $('#pitches').replaceChildren(...IDEAS.map(pitch));
  for (const b of $('#sort').children) b.setAttribute('aria-pressed', String(b.dataset.by === by));
  who();
}

let joining = true;
function door() {
  $('#dt').textContent = joining ? 'Join in' : 'Welcome back';
  $('#dp').textContent = joining ? 'Pick a name and a password. No email needed.' : 'Sign in with the name you picked.';
  $('#go').textContent = joining ? 'Create account' : 'Sign in';
  $('#swap').textContent = joining ? 'I already have an account' : 'I’m new here';
  $('#pass').autocomplete = joining ? 'new-password' : 'current-password';
  $('#de').textContent = '';
  if (!$('#door').open) $('#door').showModal();
}
$('#swap').onclick = () => { joining = !joining; door(); };
$('#shut').onclick = () => $('#door').close();
$('#door').addEventListener('close', () => { after = null; });
$('#form').onsubmit = async (e) => {
  e.preventDefault(); const go = $('#go'); go.disabled = true;
  try {
    await ask('POST', joining ? 'join' : 'login', { name: $('#name').value, password: $('#pass').value });
    const next = after; $('#pass').value = ''; joining = false; $('#door').close(); paint(); toast(`Hi, ${me.name}!`); next?.();
  } catch (x) { $('#de').textContent = x.message; }
  go.disabled = false;
};
$('#sign').onclick = async () => {
  if (!me) { joining = false; return door(); }
  try { await ask('POST', 'logout', {}); toast('Signed out.'); } catch (e) { toast(e.message); }
  paint();
};
$('#sort').onclick = (e) => { if (e.target.dataset.by) { by = e.target.dataset.by; paint(); } };

$('#march').innerHTML = Object.keys(CROWD).map(figure).join('');
paint();
if (location.hostname.endsWith('github.io')) location.replace(HOME);
try {
  const key = /^#joe=([\w-]+)$/.exec(location.hash)?.[1];
  if (key) { history.replaceState(null, '', location.pathname); await ask('POST', 'joe', { key }); toast('Hi, Joe! Your scores show up in the Joe box.'); } else await ask('GET', 'all');
  paint();
} catch (e) { if (!up) { $('#trouble').textContent = e.message; $('#trouble').hidden = false; } }
