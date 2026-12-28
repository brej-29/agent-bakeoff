# What changed, and when

| Date in India | What happened | Change and effect |
| --- | --- | --- |
| December 10, before freeze | Gemini 3.8 Flash was not in the signed-in model list and its probe failed. | By owner decision, Gemini 4 Neon ran in the low group. Neon is priced above the mid-group Gemini model, so it is labelled wherever it appears. |
| December 10, before freeze | The owner matched models by role (Frontier, Balanced, Fast). | Shown as an alternative view only, because it came after the mid-tier results. |
| December 10 to 14 | Three tier-study run folders held a package-manager link, which the frozen scan rule treats as blocking: Claude Opus 5.5 on brief B, GPT-6.2 Astra on brief A and Claude Haiku 5.5 on brief B. | Marked invalid and never rerun, under a rule the owner chose not to amend. No credential or secret was found in any of them, so these exclusions are conservative. |
| December 14, third high replicate | One Claude Opus 5.5 attempt on brief B stopped on a tool permission denial. | Marked invalid and never rerun. Claude Opus 5.5 has 7 of 9 valid attempts and a single valid run on brief B. |
| December 14, before the add-on | The pinned codex-cli 0.171.0 did not offer GPT-6.3 Astra. The first add-on registration, `astra63-v1`, was frozen but never run. | `astra63-v2` changed only the Codex build, to 0.177.4. The GPT-6.3 Astra comparison with the other Codex models spans two client builds. |
| December 14, after the first add-on replicate | The first replicate was complete, graded and valid. The owner asked for the remaining two without waiting for a new date. | **Amendment, `astra63-v2.1`.** Removed the distinct-date requirement for the add-on only. Its three replicates ran on one day, so they share day-to-day conditions and are less independent than the replicates of the three groups. Nothing else changed. |
| December 19 | Gemini Helium was found in the Antigravity model list, one day after Google [released it](https://aistudio.google.com/docs/changelog). | Run as a fourth study, pre-registered v1: a smoke run, then three replicates on the same day, on agy 1.6.1. The secondary composite and the group tables were not recomputed with it in them. |
| December 19, after release v1.1.0 | That release said Google had not announced Gemini Helium and had published no price. Both were wrong: it became generally available on December 18, 2026 at 1.50 / 7.50 USD per 1M input and output tokens, with cached input at 0.075. | Corrected everywhere. Its cost of about $0.66 a run comes from the published average tokens at those rates. Screenshots of its nine builds were added. No score changed. |
| December 22, before the Claude 5.6 runs | Claude Opus 5.6 and Sonnet 5.6 were found current, and both were served on the pinned tier-study image in a one-word probe. | Run as a fifth study. Its registration was frozen as `claude56-v1`, then twice more, as `claude56-v2` and `claude56-v3`, each time to close a scheduler gap found in an automated review. No job had run, and no grader, prompt, scan rule or scoring rule changed. The runs follow `claude56-v3`. |
| December 22 to 28 | The usage meters paused the run after the first half of replicate 2. It resumed on December 27. Three operator interventions were logged: a weekly-meter baseline reset before the first job, a relaunch after the operator's own log watcher locked the log file, and marking replicate 2 posted despite one grading failure so the schedule could continue. | Replicates are less independent than in the mid and tier studies. |
| December 22 to 28 | Claude Opus 5.6 on brief B, replicate 3, stopped at the 45 minute cap. Claude Sonnet 5.6 on brief B, replicate 1, stopped on a permission denial. | Both marked invalid and never rerun. Each model has 8 of 9 valid attempts. |
| December 22 to 28 | Claude Sonnet 5.6 on brief A, replicate 2, is valid, but the frozen grader crashed on it: the build's Content Security Policy blocked the grader's inline accessibility script. | The grader was not changed. The row is marked `ungraded` and keeps its wall time and cost. Its functional score leaves the build out (0.954, seven graded runs); scored as zero it would be 0.844. |
| December 28 | Claude Code's own dollar figure for Opus 5.6 was exactly half of list price, because its built-in table predates the model. One Sonnet 5.6 run (brief A, replicate 3) had its one-turn usage block under-counted by the parser. | Cost uses the list rates on the vendor's pricing page, read on December 28, times each run's per-model token counts. The under-counted run uses its per-model totals, which agree with the tool's own figure for that Sonnet run. |
| December 28, after release v1.3.0 | That release published no screenshots of the Claude 5.6 builds and showed 95.3% and 84.3% for Sonnet 5.6, where the study report gives 95.4% and 84.4%. | The top of the grader's 1280-pixel screenshot of each of the 16 valid builds is now shown on the home page, as for the other models. Sonnet 5.6's two functional scores now use the report's rounded figures. No result changed. |

The record now covers five studies: the mid tier, the high and low tiers, the GPT-6.3 Astra add-on, Gemini Helium and Claude 5.6. 72 private scan review flags (22 in the tier study, 10 in the GPT-6.3 Astra add-on, 40 in the Claude 5.6 study, none from the Gemini Helium study) were examined. All 40 Claude 5.6 flags were the same text signature inside the agents' own session traces. None was a blocking finding and none matched a real credential. They sat in the tools' own session logs and caches, not in delivered builds, and the owner closed them as false positives. Archive clearance is separate from the export scan of these public files.

All other attempts in all five studies were valid. Valid attempts by model: Claude Opus 5.5 7/9, GPT-6.2 Astra 8/9, Claude Haiku 5.5 8/9, Claude Opus 5.6 8/9, Claude Sonnet 5.6 8/9, every other model 9/9.

## Limits

- Three briefs and three replicates per model. Differences of a few points sit inside the spread between replicates.
- Ranks across the thirteen models are descriptive. Only ranks within a group of three follow the registered analysis.
- The groups ran on different dates: the mid group from November 29 to December 8, the others from December 10, Gemini Helium on December 19, and Claude 5.6 on December 22 and 27 to 28.
- GPT-6.3 Astra ran its three replicates on one day, by an owner-approved amendment, on a newer Codex build.
- Gemini Helium was released on December 18, 2026 and run on December 19. Its cost comes from rounded average tokens per run, not from each run.
- Gemini Helium ran on a newer Antigravity CLI build (1.6.1) than the other Gemini models (1.5.18), so its comparison with them is descriptive.
- Gemini Helium ran its three replicates on one day, so they are less independent than the mid and tier replicates.
- Claude Opus 5.6 and Sonnet 5.6 ran in two sittings split by the usage meters, so their replicates are less independent. Their comparison with Claude 5.5 is descriptive.
- One valid Claude Sonnet 5.6 build is ungraded. Its functional score leaves it out, with the zero-score reading given beside it.
- The secondary composite and the group tables were not recomputed with Gemini Helium or the Claude 5.6 models in them.
- Gemini 4 Neon ran in the low group but is priced above Gemini 4 Hydrogen in the mid group.
- Six attempts were excluded and never rerun.
- Cost is an API list-price equivalent from pinned rates and each tool's own token accounting. It is not what a subscription charges.
- The harness operator was an AI model from one of the three tested vendors, which is a disclosed conflict. Scoring was automated by the pinned grader. Exclusions and review dispositions were decided by the human owner.
- The browser and accessibility probes do not establish full accessibility. Visual quality, translation quality and responsive behaviour were not scored.
