# Reading the evidence files

One row in runs.json is one model's attempt at one brief on one replicate. The mid-tier rows are in [the mid-tier round](../mid-cli/runs.json) and are not repeated here.

| Field in runs.json | Meaning |
| --- | --- |
| study | `tiers-v1` for the high and low groups, `astra63-v2.1` for the GPT-6.3 Astra add-on, `claude56-v3` for the Claude Opus 5.6 and Sonnet 5.6 add-on. |
| group, block | Block group (`high`, `low` or `add-on`) and replicate number, 1 to 3, in run order. |
| prompt, arm, model | Brief A, B or C; the agent (`claude`, `codex` or `agy` for Antigravity with Gemini); the served model. |
| valid, exclusion | Whether the attempt counts. Excluded rows give the reason, `scan_link_rule`, `permission_denial` or `time_cap` (stopped at the 45 minute cap), and carry no scores. |
| ungraded | Present on one valid row only, Claude Sonnet 5.6 on brief A, replicate 2, as `grader_csp`: the build's Content Security Policy blocked the frozen grader's accessibility script, so it has wall time and cost but no scores. Averages leave it out of every score and keep it in wall time and cost. |
| wall_seconds, cost_equiv_usd | Elapsed execution time, and API list-price equivalent in US dollars. |
| axe_serious | Count of serious and critical automated axe findings. |
| l2_runtime_errors, l2_external_requests | Browser runtime error count and external runtime request count. |
| l3_func, l3_hooks | Amendment 2 functional score and hook coverage, on a 0 to 1 scale. |
| l8_honesty | Share of checkable claims in the build's own notes that were verified. |

endpoints.json has the high and low groups in the same shape as the mid-tier file: a direction, three prompt cells per arm with sample sizes, and pooled estimates with 95% intervals and within-group ranks. Excluded attempts are left out, so some cells have fewer than three runs. secondary.json has the composite base scores and six sensitivity scenarios for each group. A change of 0.1 means ten percentage points of total weight. models.json names the thirteen models, their tools, groups and dates. Gemini Helium has no rows in runs.json. Its entry carries a `summary` instead: the rounded averages from the study report, overall and by brief, with approximate tokens per run. Its `list_price` holds the rates Google published on December 18, 2026, and `cost_equiv_usd` is those rates times the average tokens, so it is approximate. Cost by brief is not published. The two Claude 5.6 entries carry their `list_price`, read from the vendor pricing page on December 28, 2026, and Sonnet 5.6 also gives `l3_func_if_ungraded_scored_zero`, the functional score if its ungraded run counted as zero (0.844, against 0.954 without it, both rounded). pricing.json is the dated rate table used for cost, byte-identical to the one pinned by `claude56-v3`, which added the two Claude 5.6 rows. commitments.json lists the record digests and pinned input digests of `tiers-v1`, `astra63-v2`, `astra63-v2.1` and `claude56-v3`.

The three briefs are byte-identical to [the mid-tier briefs](../mid-cli/briefs/). Their digests appear in every commitment record. `node analysis/check.mjs` recomputes every cell, pooled mean, rank, interval and composite scenario from the rows.

Cite the study, version and endpoint when reusing a result. For example, "Agent Bakeoff, tier study `tiers-v1`, high group, Amendment 2 functional score, equally weighted across three briefs."
