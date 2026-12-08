# Reading the evidence files

One observation is one agent's submission for one prompt on one replicate date. Join by prompt, block and arm. A, B and C denote the three committed briefs. Blocks 1 to 3 are chronological. The arm codes agy, claude and codex denote Antigravity with Gemini, Claude Code and Codex CLI. All 27 rows passed the frozen execution audit.

| Field in runs.json | Meaning |
| --- | --- |
| wall_seconds, cost_equiv_usd | Elapsed execution time and API list-price equivalent in US dollars. |
| axe_serious | Count of serious and critical automated axe findings. |
| l2_runtime_errors, l2_external_requests | Browser runtime error count and external runtime request count. |
| code_bytes, font_bytes | Code and font payload sizes in bytes. |
| grades | Three arrays in chronological order for frozen, Amendment 1 and Amendment 2. Each contains passed checks, total scored checks and recorded fractional score. Use the recorded fraction for replication. |
| l3_func, l3_frozen, l3_hooks | Final functional score, frozen functional score and hook coverage, on a 0 to 1 scale. |
| hooks, claims | Pairs of observed passes and total checks. Claims are the frozen L8 verification counts. l8_honesty is the recorded L8 score. |
| keyboard | Number of two keyboard and clipboard checks passed on A. Null for B and C. |
| readme, test_named | Whether a README or a test-named artifact was observed. |
| reduced_motion_marker | A reduced-motion marker was found. Its presence leaves behavior unverified. |
| automated_contract | True when all automated checks passed and manual review remained open. |

Each endpoint in endpoints.json has a direction, three prompt cells per arm, their sample sizes, and pooled estimates with 95% intervals. The five scopes are each block, the first two blocks together and all three blocks together. The historical frozen L3 endpoint uses the same aggregation. Ranks are assigned from the full-precision values before display rounding.

secondary.json contains base scores and six sensitivity scenarios for each scope. A change of 0.1 means ten percentage points of total weight. commitments.json lists SHA-256 commitments to input bytes, named frozen versions and document digests. pricing.json preserves the dated rates used by the study.

Cite the round, version and endpoint when reusing a result. For example, “Agent Bakeoff, mid-tier CLI, all blocks, Amendment 2 functional score, equally weighted across three briefs.”
