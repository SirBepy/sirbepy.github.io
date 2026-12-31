# Game Jam YDC 2026

The page at https://sirbepy.dev/gamejam where people play, rate and comment on Joe's game jam prototypes.

It is its own Cloudflare Worker called `gamejam` and shares nothing with the portfolio in the rest of this repository. A push deploys nothing.

    npx wrangler dev       # try it at http://localhost:8787/gamejam/
    npx wrangler deploy    # put it online, from this folder
    node --test test/*.test.mjs

- `public/gamejam/games.js`: every game and idea, with Claude's scores.
- `public/gamejam/play/`: copies of the prototypes that have no address of their own.
- `worker/index.mjs`: accounts, ratings and comments, in one Durable Object.
- Joe signs in with a private link, `/gamejam/#joe=<key>`. Only the key's hash is in this repository. Joe can remove any comment.
