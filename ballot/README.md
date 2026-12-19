# Practice service for the lineup game

The game works on any static host. This optional service does two things when it is deployed:

- It answers the reveal. The page asks `api/round` for the builders only after a visitor locks in a favourite and three guesses.
- It shows anonymous crowd tallies for a lineup, such as how many players pinned the same favourite, once at least five rounds have been played on it.
- It feeds the live line under the intro (`api/stats`): rounds played in total and today, and the average number of builders named. It appears from five rounds up and is cached for a minute.

If `api/round` is missing or fails, the page falls back to the static key file. The same file names the makers under "Show who built each" and at the end of the quick look. It is public, so the test relies on players not looking.

## What is stored

One row per completed round: the three build IDs, the favourite build ID, how many builders were named (0 to 3) and the day number. There is no cookie, account, IP address, fingerprint or free text. A daily keyed digest of the network address limits recording to 300 rounds per network per day. Rounds over the limit still reveal but are not counted. The scheduled cleanup removes rate buckets older than a day.

These are practice tallies for fun. They are not the study's L5 design preference, which needs its own dated public protocol, eligible pairs, exclusions and aggregation rules before any collection. Shared devices, repeat plays, prior familiarity and coordinated voting would all limit interpretation.

## Cloudflare setup

Cloudflare Workers Free with D1 is enough. The owner supplies:

- a D1 database bound as `DB`, created from [schema.sql](schema.sql)
- a secret `BALLOT_SECRET` used only for the rate-limit digest, separate from any study credential
- a secret `REVIEWED_CATALOG` holding the build-to-agent catalog as JSON
- the static files from `node release/site-assets.mjs NAME --worker` as the `ASSETS` binding, with [worker.mjs](worker.mjs) as the entry
- a daily cron trigger for cleanup

[wrangler.jsonc](../wrangler.jsonc) declares all of this, and [the deploy notes](../deploy/README.md) give the commands.

Keep provider request logging off and publish the retention settings with the deployment. [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)

## Check

`node ballot/check.mjs` exercises the reveal, the crowd threshold, origin and route checks, lineup validation, the rate cap, the stored fields, the live counts, the Worker routing behind the forwarder and cleanup against an in-memory SQLite database.
