export { WarOClockGames } from './waroclock.mjs';
export { WarOClockDesk } from './desk.mjs';

const APEX = 'sirbepy.dev';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === `www.${APEX}`) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/waroclock-claude/api') return env.WAROCLOCK_GAMES.get(env.WAROCLOCK_GAMES.idFromName('all')).fetch(request);
    if (url.pathname.startsWith('/waroclock-claude/api/')) return env.WAROCLOCK_DESK.get(env.WAROCLOCK_DESK.idFromName('all')).fetch(request);
    return env.ASSETS.fetch(request);
  },
};
