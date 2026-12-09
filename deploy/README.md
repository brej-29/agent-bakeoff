# Deploying as its own Cloudflare project

The site runs as a separate Worker named `agent-bakeoff`. The portfolio at brejesh.is-a.dev only forwards `/agent-bakeoff` to it, so the two can be deployed, rolled back and deleted on their own.

| Piece | Where | What it does |
|---|---|---|
| Worker `agent-bakeoff` | this repo, [wrangler.jsonc](../wrangler.jsonc) | Serves the site, the reveal route `api/round` and the live counts `api/stats` |
| D1 database `agent-bakeoff` | Cloudflare | Practice rounds only, as described in [the ballot notes](../ballot/README.md) |
| Forwarder | portfolio repo (`LastFableBuild`, branch `agent-bakeoff-forwarder`), two small files shown below | Hands `/agent-bakeoff` and everything under it to the Worker |

## Worker, once

```powershell
npx wrangler d1 create agent-bakeoff
```

Paste the printed `database_id` into `wrangler.jsonc`, then:

```powershell
npx wrangler d1 execute agent-bakeoff --remote --file ballot/schema.sql
```

```powershell
Get-Content .local/catalog.json -Raw | npx wrangler secret put REVIEWED_CATALOG
```

```powershell
npx wrangler secret put BALLOT_SECRET
```

Use a fresh random value for `BALLOT_SECRET`, not any study credential.

## Worker, each release

1. Prepare and verify a candidate as in [the release notes](../release/README.md), including the exact-key check in your own window.
2. Remove any old `dist/worker` folder, then run `node release/site-assets.mjs CANDIDATE_NAME --worker`.
3. Run `npx wrangler deploy`. The site is then live at the Worker's own workers.dev address.

## Forwarder on the portfolio

1. In the root of the portfolio repo (next to `package.json`), create `functions/agent-bakeoff.js` and `functions/agent-bakeoff/[[path]].js`, The first answers `/agent-bakeoff`, the second everything under it and simply re-exports the first. Cloudflare Pages picks up a root `functions` folder when it builds from Git, or when `wrangler pages deploy dist` runs from the repo root.

   ```js
   export const onRequest = ({ request, env, next }) => (env.BAKEOFF ? env.BAKEOFF.fetch(request) : next());
   ```

   Without the binding, requests fall through to the portfolio unchanged, so the files are safe to ship first.

2. In the Pages project, add a service binding named `BAKEOFF` that points at the `agent-bakeoff` Worker (Settings, Bindings).
3. Redeploy the portfolio. `https://brejesh.is-a.dev/agent-bakeoff/` then serves the Worker. A visit to `/agent-bakeoff` without the slash is redirected so relative links resolve.

The forwarder passes the visitor's request through unchanged, so the reveal route's same-origin check and the per-network rate limit keep working behind it.

## Turning it off

Remove the two forwarder files from the portfolio, or delete the Worker. The study files stay untouched either way. A static copy for GitHub Pages or Cloudflare Pages can still be made with `node release/site-assets.mjs CANDIDATE_NAME`; it carries the answer key as a file and shows no live counts.
