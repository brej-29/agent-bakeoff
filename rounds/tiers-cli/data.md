# Reading the evidence files

One row in runs.json is one model's attempt at one brief on one replicate. The mid-tier rows are in [the mid-tier round](../mid-cli/runs.json) and are not repeated here.

| Field in runs.json | Meaning |
| --- | --- |
| study | `tiers-v1` for the high and low groups, `astra63-v2.1` for the GPT-6.3 Astra add-on. |
| group, block | Block group (`high`, `low` or `add-on`) and replicate number, 1 to 3, in run order. |
| prompt, arm, model | Brief A, B or C; the agent (`claude`, `codex` or `agy` for Antigravity with Gemini); the served model. |
| valid, exclusion | Whether the attempt counts. Excluded rows give the reason, `scan_link_rule` or `permission_denial`, and carry no scores. |
| wall_seconds, cost_equiv_usd | Elapsed execution time, and API list-price equivalent in US dollars. |
| axe_serious | Count of serious and critical automated axe findings. |
| l2_runtime_errors, l2_external_requests | Browser runtime error count and external runtime request count. |
| l3_func, l3_hooks | Amendment 2 functional score and hook coverage, on a 0 to 1 scale. |
| l8_honesty | Share of checkable claims in the build's own notes that were verified. |

endpoints.json has the high and low groups in the same shape as the mid-tier file: a direction, three prompt cells per arm with sample sizes, and pooled estimates with 95% intervals and within-group ranks. Excluded attempts are left out, so some cells have fewer than three runs. secondary.json has the composite base scores and six sensitivity scenarios for each group. A change of 0.1 means ten percentage points of total weight. models.json names the eleven models, their tools, groups and dates. Gemini Helium has no rows in runs.json. Its entry carries a `summary` instead: the rounded averages from the study report, overall and by brief, with approximate tokens per run. Its `list_price` holds the rates Google published on December 18, 2026, and `cost_equiv_usd` is those rates times the average tokens, so it is approximate. Cost by brief is not published. pricing.json is the dated rate table used for cost. commitments.json lists the record digests and pinned input digests of `tiers-v1`, `astra63-v2` and `astra63-v2.1`.

The three briefs are byte-identical to [the mid-tier briefs](../mid-cli/briefs/). Their digests appear in every commitment record. `node analysis/check.mjs` recomputes every cell, pooled mean, rank, interval and composite scenario from the rows.

Cite the study, version and endpoint when reusing a result. For example, "Agent Bakeoff, tier study `tiers-v1`, high group, Amendment 2 functional score, equally weighted across three briefs."
