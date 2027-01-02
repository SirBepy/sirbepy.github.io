export { WarOClockGames } from './waroclock.mjs';
export { WarOClockDesk } from './desk.mjs';
import { handleProjects } from './projects.mjs';

const APEX = 'sirbepy.dev';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === `www.${APEX}`) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }
    // Live numbers and downloads of the landing pages of private repos.
    const project = await handleProjects(request, env);
    if (project) return project;
    // War O'Clock's server. Pages opened before the game moved still ask at its first address.
    const api = /^\/waroclock(?:-claude)?\/api(\/.*)?$/.exec(url.pathname);
    if (api && !api[1]) return env.WAROCLOCK_GAMES.get(env.WAROCLOCK_GAMES.idFromName('all')).fetch(request);
    if (api) return env.WAROCLOCK_DESK.get(env.WAROCLOCK_DESK.idFromName('all')).fetch(request);
    const asset = await env.ASSETS.fetch(request);
    // The Sir app's voice picker reads this list and plays its clips from its own webview origin,
    // and Workers assets send no CORS header by default (GitHub Pages did).
    if (!url.pathname.startsWith('/sir-voices/')) return asset;
    const shared = new Response(asset.body, asset);
    shared.headers.set('Access-Control-Allow-Origin', '*');
    return shared;
  },
};
