# Agent Bakeoff

Three AI coding assistants got the same job. Play their builds blind, pick your favourite and guess who built which. Then check what the scores actually measured.

This is the mid-tier CLI round of a pre-registered comparison of Claude Code, Antigravity with Gemini and Codex. Three briefs, three independent attempts per agent and brief, 27 builds. All 27 passed the execution audit. The functional grader changed twice after results were seen. Both amendments and the original results are part of the record.

**Start with a brief.** Build a [Malayalam and Tamil script explorer](rounds/mid-cli/briefs/prompt_A_script_explorer.md), a [Kerala festival timeline](rounds/mid-cli/briefs/prompt_B_festival_timeline.md), or a [transit and climate explorer](rounds/mid-cli/briefs/prompt_C_data_explorer.md). The briefs give each agent the same goals, offline constraints and interface hooks.

**Inspect the engineering.** Follow the [protocol](rounds/mid-cli/protocol.md) from randomized dispatch through offline grading. The [change record](rounds/mid-cli/changes.md) explains how a transit build went from 0/1 to 13/13 without a change to the build. The [commitments](rounds/mid-cli/commitments.json) anchor the private originals.

**Check the numbers.** The site's [numbers page](site/numbers.html) draws them as animated charts with plain explanations. Each prompt has three builds per arm. Average the recorded scores within each prompt, then weight the prompts equally. Pooled results follow. Parentheses give shared competition ranks.

| Primary endpoint | Gemini | Claude | Codex |
| --- | ---: | ---: | ---: |
| L1 wall time, seconds | 285.0 (1) | 523.9 (2) | 853.3 (3) |
| L1 API price equivalent, USD | 0.5172 (1) | 1.1699 (3) | 0.7031 (2) |
| L2 serious or critical axe findings | 0.78 (3) | 0.56 (2) | 0.11 (1) |
| L2 runtime errors | 0.22 (3) | 0 (1) | 0 (1) |
| L2 external runtime requests | 0 (1) | 0 (1) | 0 (1) |
| L2 code bytes | 112,491 (2) | 95,980 (1) | 290,252 (3) |
| L3 functional checks, Amendment 2 | 80.62% (3) | 99.53% (1) | 99.53% (1) |
| L3 hook coverage | 100% (1) | 100% (1) | 100% (1) |
| L8 verified claims | 100% (1) | 94.44% (3) | 97.22% (2) |

The frozen functional scores were Gemini 80.39%, Claude 82.87% and Codex 79.29%. Gemini's A builds passed 47/47, 6/47 and 6/47 under Amendment 2. A browser error recurred in the last two. All three arms passed every amended B and C check. [Per-build numerators, denominators and grader scores](rounds/mid-cli/runs.json) · [By-prompt results, coverage and descriptive 95% intervals](rounds/mid-cli/endpoints.json)

For L7 the A keyboard and clipboard checks passed 2/6 for Gemini, 6/6 for Claude and 6/6 for Codex. All had 9/9 READMEs. L9 test-named artifacts appeared in 2/9, 3/9 and 0/9 builds respectively. Neither layer gets an overall rank. L4 judge scoring was deferred. L5 visitor preference and L6 native-speaker review are follow-up collections.

The **secondary composite** scored Codex 64.42%, Claude 51.60% and Gemini 33.97%. It weights three qualified layer groups. The order held under six weight changes. Three briefs give limited evidence for a general ranking. [Weights and limitations](rounds/mid-cli/protocol.md) · [Sensitivity results](rounds/mid-cli/secondary.json)

## Run locally

Use Node 24. No package installation is needed.

```sh
node analysis/check.mjs
node ballot/check.mjs
node site/serve.mjs
```

Open the loopback address printed by the server. Set `BASE_PATH=/agent-bakeoff/` to preview the site under a subpath, and `PRACTICE_API=off` to preview it as a purely static host.

## The site

The page in [site/](site/) is a blind game. Each round shows the three builds of one brief and block in a random order. A visitor pins a ribbon on a favourite, tags each build with a builder, then sees the answers with each build's recorded time, price, checks and accessibility findings. Three rounds make a game, with a score out of nine and a shareable card. Votes are practice only and never enter the study.

The builds run inside sandboxed frames with no network access. The export dropped binary assets from twelve builds, all by Codex (nine) and Claude (three festival timelines). Every missing font is restored from the same open-source family the build requested, using unmodified [Fontsource](https://fontsource.org/) files listed in [site/fonts/OFL-NOTICES.txt](site/fonts/OFL-NOTICES.txt). Three Codex festival builds still miss their original photos. Any image that cannot load is hidden in every build alike, and the "missing assets" note appears only after the reveal, so it cannot give the builder away.

On a static host the answer key is [site/builds/key.json](site/builds/key.json), loaded only when a visitor reveals. With the optional Cloudflare Worker in [ballot/](ballot/), the key stays on the server and the page shows anonymous crowd tallies and a live count of rounds played. See [release/README.md](release/README.md) for both deployments and [deploy/README.md](deploy/README.md) for the Cloudflare project and the portfolio forwarder.

## What a reader can reproduce

The checker independently rebuilds prompt means, pooled endpoint ranks, normalized midranks, secondary scores and sensitivity scores from the public rows. Each L3 grade triple contains passes, denominator and the recorded three-decimal score used in aggregation. It also reproduces the archived 10,000-draw intervals. The [field guide](rounds/mid-cli/data.md) defines the units, denominators and join keys. The public checker does not rerun the hidden behavioral checks. The original suite stays sealed through the flagship round, with any later release subject to review.

Each round gets its own directory, protocol, commitments and ballot population. Future flagship and web UI runs belong in separate rounds. GitHub is the planned canonical home. The [release procedure](release/README.md) covers reviewed file hashes and later evidence mirrors. Project code uses MIT. The owner's study text and numerical evidence use CC BY 4.0. Contestant and third-party assets require their own notices. [License and attribution](LICENSE)
