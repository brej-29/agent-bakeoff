# What was decided before the runs

This public account summarizes two private registrations: the tier study frozen at `tiers-v1`, and the GPT-6.3 Astra add-on frozen at `astra63-v2` and amended at `astra63-v2.1`. The [commitments](commitments.json) give the SHA-256 digest of each tagged record and of every scoring input it pinned. The [dated changes](changes.md) follow the freezes. A fourth study, Gemini Helium, was pre-registered as v1. Its digests are not in the commitments file, and only its summary figures and build screenshots are published. A fifth, Claude Opus 5.6 and Sonnet 5.6, was frozen at `claude56-v3`, whose digests are in the commitments file. Versions `claude56-v1` and `claude56-v2` were frozen and replaced before any job ran, each to close a scheduler gap found in review; no grader, prompt, scan rule or scoring rule changed. All of them reuse the frozen mid-tier design (`study-v1.1`, final scoring under Amendment 2), described in [the mid-tier protocol](../mid-cli/protocol.md). Only the differences are listed here.

## The models

The tier names are block groups. They fix which models ran together and when. They do not say that models are equivalent across vendors. Every model is reported on its own with its list price.

| Group | Claude Code | Codex CLI | Antigravity CLI | Dates in India |
| --- | --- | --- | --- | --- |
| High | claude-opus-5-5 | gpt-6.2-astra | gemini-4-carbon-high | December 10, 13 and 14, 2026 |
| Mid (`study-v1.1`) | claude-sonnet-5-5 | gpt-6.2-sol | gemini-4-hydrogen-high | November 29 and 30, December 8, 2026 |
| Low | claude-haiku-5-5 | gpt-6-luna | gemini-4-neon-high | December 10, 13 and 14, 2026 |
| Add-on | | gpt-6.3-astra | | December 14, 2026, all three replicates |
| Add-on, pre-registered v1 | | | Gemini Helium | December 19, 2026, smoke run, then three replicates on the same day |
| Add-on (`claude56-v3`) | claude-opus-5-6, claude-sonnet-5-6 | | | December 22, 2026 (smoke, replicate 1, first half of replicate 2) and December 27 to 28, 2026 (rest of replicate 2, replicate 3) |

| Model | Input / output, USD per 1M tokens | Read |
| --- | --- | --- |
| Claude Opus 5.5, Sonnet 5.5, Haiku 5.5 | 4 / 20, 2 / 10, 0.10 / 0.50 | December 9, 2026 |
| GPT-6.3 Astra, GPT-6.2 Astra, GPT-6.2 Sol, GPT-6 Luna | 8 / 40, 8 / 40, 2 / 10, 0.10 / 0.50 (up to 272K input) | December 9, 2026; GPT-6.3 Astra from the December 11 release notes |
| Gemini 4 Carbon, Neon, Hydrogen | 4 / 20, 3 / 15, 1.50 / 7.50 | December 9, 2026; Neon December 10 |
| Gemini Helium | 1.50 / 7.50 | December 19, 2026, from Google's [price page](https://aistudio.google.com/docs/pricing); kept in models.json because pricing.json is pinned |
| Claude Opus 5.6, Sonnet 5.6 | 4 / 20, 2 / 10 | December 28, 2026, from the vendor's [pricing page](https://platform.claude.com/docs/en/about-claude/pricing); the rows were registered at the 5.5 rates as unverified and matched the page |

The full rates, including cached input, are in [pricing.json](pricing.json), byte-identical to the table pinned by `claude56-v3`, which added the two Claude 5.6 rows and changed no other. Its `as_of` field is the date of the original mid-tier rows, and `tiers_added_as_of` dates the tier rows. The GPT-6.3 Astra cached-input rate was copied from GPT-6.2 Astra and is unverified.

The low group holds the lowest-priced Claude Code and Codex CLI models. Gemini 3.8 Flash was planned for it but was absent from the signed-in model list and failed a one-word probe, so by owner decision Gemini 4 Neon ran there. Neon is priced at twice Hydrogen per token, so the low group is not a cheaper tier for Gemini. Gemini 4 Argon was excluded because its CLI access ended on November 30, 2026. Claude Fable was left out because it bills in credits rather than the subscription.

Before any high or low run, the owner also matched models by role: Frontier (Opus 5.5, GPT-6.2 Astra, Gemini 4 Carbon), Balanced (Sonnet 5.5, GPT-6.2 Sol, Gemini 4 Neon) and Fast (Haiku 5.5, GPT-6 Luna, Gemini 4 Hydrogen). This matching was stated after the mid-tier results were known. Balanced and Fast each combine a Gemini model run in a different group and date range from the other two. It is an alternative view, not a pre-registered test.

## Runs

Two groups, three agents, three briefs and three replicates make 54 tier-study jobs, plus a high-group smoke outside the analysis. The GPT-6.3 Astra add-on had 9 jobs plus a one-job smoke. Gemini Helium had 9 jobs plus a smoke run. Claude 5.6 had 18 jobs, nine per model, plus a two-job smoke; within each brief the two models ran back to back, Opus first in replicates 1 and 3 and Sonnet first in replicate 2. Each replicate block reused the mid-tier seed `20261128` and the same seeded cell order as the mid-tier replicate with the same number, so a cell held the same position in every group.

Every job had a fresh session and workspace, a pinned contestant image, local file and shell tools only, enforced per-agent network allowlists, 2 CPUs, 4 GiB of memory, 256 PIDs and a 45 minute cap. Effort was HIGH, set by flag and verified from each run's own trace. A served model other than the planned one, including an automatic fallback, would have made a run invalid. None did.

The tier study used the same contestant image as the mid tier, with codex-cli 0.171.0. The client did not offer GPT-6.3 Astra, so the add-on used a second image with only the Codex package replaced by codex-cli 0.177.4. Those image digests are in the commitments. Gemini Helium ran on an image with agy 1.6.1, against 1.5.18 for the other Gemini models. Claude Opus 5.6 and Sonnet 5.6 ran on the tier-study image, with Claude Code 2.1.330, the same build as the 5.5 models. Their run was split by the usage meters into two sittings, December 22 and December 27 to 28, so their replicates are less independent.

Quota was read automatically before and after every job, with the mid-tier ceilings of 80% for five hours and 85% for the week. High-group reservations were derived from the smoke. Quota readings and their meaning differ by provider and are not published per job.

## Scoring

Scoring is exactly that of the mid tier: the same pinned offline grader with the Amendment 2 overlay, the same layers, endpoint directions, exclusion rules and secondary composite. Replicates are averaged within a brief and the three briefs weigh equally. Within each group of three, endpoints are ranked separately and ties share a rank. The 95% intervals use the same 10,000-draw hierarchical bootstrap with seed `20261128`. With three briefs they describe the sample, not model-wide differences.

The composite is a rank blend of L3 functionality (35/65), L2 accessibility, errors and external requests (20/65) and L8 claim checks (10/65), with six weight perturbations. It is computed within each group of three only.

Each add-on has one arm, so it has no between-arm bootstrap or composite. The comparison of GPT-6.3 Astra with GPT-6.2 Astra, of Gemini Helium with the other Gemini models, of Claude 5.6 with Claude 5.5, and every comparison across the thirteen models, is descriptive. A valid build the grader cannot score carries no scores; it is left out of every score average and kept in wall time and cost. The registrations call pooled ranks across groups exploratory.

## What stays private

The hidden functional tests, their oracles, rubrics and ground truth, raw run folders, session logs, tool traces, screenshots, quota ledgers and credentials stay private. Their bytes are committed only through the SHA-256 digests above. No contestant builds from these studies are published. The site shows the top of the grader's 1280-pixel screenshot of each valid build, the Claude 5.6 builds included.
