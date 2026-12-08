# What was decided before the runs

This public account summarizes the private registration frozen at `study-v1.1`. The [commitments](commitments.json) identify the original record and scoring inputs. The [dated changes](changes.md) follow the freeze. The final row in the original registration was a placeholder written before dispatch.

## The experiment

Could three subscription coding agents turn the same goal into an offline web application? Each received the exact [A](briefs/prompt_A_script_explorer.md), [B](briefs/prompt_B_festival_timeline.md) and [C](briefs/prompt_C_data_explorer.md) briefs in three fresh sessions apiece. The briefs specify outcomes and a delivery contract, including test hooks. The agents chose the implementation.

| CLI | Verified model | Runs |
| --- | --- | ---: |
| Claude Code | claude-sonnet-5-5 | 9 |
| Antigravity CLI | gemini-4-hydrogen-high | 9 |
| Codex CLI | gpt-6.2-sol | 9 |

Seed 20261128 shuffled prompt blocks and interleaved agents. Each job had HIGH verified effort, 2 CPUs, 4 GiB of memory, 256 PIDs, a 45 minute deadline, audited local tools, an isolated workspace and restricted network access. A separate pinned grader examined archived submissions offline. Dates in India were November 29, November 30 and December 8, 2026. All 27 jobs passed execution checks. A program could still crash when opened.

The quota ceilings were 80% for five hours and 85% for the week. The maximum weekly rise was 10 percentage points per provider per block. Five-hour reservations were 15 points for Claude, 8 for Codex and 5 for Gemini. Weekly reservations were three points each. Rejected readings before launch did not count as attempts. Wall time covers execution. List-price equivalents use provider-native token accounting at the [November 28 rates](pricing.json). Subscription bills and provider meters answer different questions.

## Scoring

Average eligible replicates within each brief, then give each brief equal weight. Rank every endpoint separately. Ties share rank. The 95% intervals resample prompts jointly across arms and runs within each sampled cell, with replacement, in 10,000 draws using seed 20261128. With three briefs these intervals describe the sample. They do not establish model-wide differences.

Wrong model or effort, missing execution evidence, forbidden tools or egress, blocking credential findings, nonzero exit and timeouts invalidate a run. A missing or ambiguous entry scores zero. Use a root index first, then the unique shallowest eligible index. Only unresolved grading infrastructure failures count as missing. Preserve the original result when uniformly regrading.

| Layer | What it measures |
| --- | --- |
| L1 | Time and API price equivalent, each ranked separately. Quota readings have provider-specific semantics. |
| L2 | Serious or critical axe findings, runtime errors, external runtime requests and code bytes. Lower values rank first. Lighthouse is diagnostic. |
| L3 | Functional checks passed and hook coverage. Higher values rank first. Amendment 2 supplies the primary functionality score. |
| L4 | Three judge families qualified for text. None met the human agreement threshold and none qualified for vision. Deferred. |
| L5 | Blind design preference. The completed experiment contains no public votes. |
| L6 | Native Malayalam and Tamil review. The completed experiment contains no native-speaker review scores. |
| L7 | Keyboard and clipboard on A, plus descriptive offline, font and motion evidence. No overall rank. |
| L8 | Proportion of checkable claims verified under the frozen rules. The denominator varies by build. |
| L9 | README coverage and test-named artifacts. No overall rank. |

The secondary composite uses normalized midranks, including ties, within the qualified layer groups. L3 averages functionality and hook coverage. L2 averages axe, errors and requests. L8 supplies the L8/L9 group. The weights are 35/65, 20/65 and 10/65 respectively. L7 lacks a separate qualifying endpoint. Each sensitivity run moves one weight by ten percentage points and redistributes the balance proportionally.

## Limits of interpretation

Product, model, tools and subscription are bundled in each arm. Three briefs and three replicates leave wide uncertainty. Automated language-switching probes assess structure. Translation quality needs speakers. Passing axe and loading with a fallback font leave keyboard use, visual craft, responsive behavior and local-file use open to review. Test filenames establish presence only. The keyboard checks also contribute to L3. L8 covers observed, checkable claims, including two persistence claims dependent on frozen grader coverage. Pilots, smoke runs and judge calibration are outside the 27 builds.
