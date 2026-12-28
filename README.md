<div align="center">

<a href="https://brejesh.is-a.dev/agent-bakeoff/"><img src=".github/media/hero.gif" width="800" alt="The Agent Bakeoff home page. Thirteen model names set themselves in heavier or lighter, wider or narrower letters, then re-sort by cost, build time and price group."></a>

# 🧁 Agent Bakeoff

### Thirteen AI models. Three coding agents. The same three apps. Every score beside its price.

[![Live site](https://img.shields.io/badge/live-brejesh.is--a.dev%2Fagent--bakeoff-111414?style=for-the-badge&logo=cloudflare&logoColor=white)](https://brejesh.is-a.dev/agent-bakeoff/)
[![GitHub Pages](https://img.shields.io/badge/mirror-GitHub%20Pages-2140c9?style=for-the-badge&logo=github&logoColor=white)](https://brej-29.github.io/agent-bakeoff/)

[![CI](https://github.com/brej-29/agent-bakeoff/actions/workflows/ci.yml/badge.svg)](https://github.com/brej-29/agent-bakeoff/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/brej-29/agent-bakeoff?color=b8301a&label=release)](https://github.com/brej-29/agent-bakeoff/releases/latest)
[![Code: MIT](https://img.shields.io/badge/code-MIT-08704a)](LICENSE)
[![Data: CC BY 4.0](https://img.shields.io/badge/data-CC%20BY%204.0-08704a)](LICENSE)
[![Node 24](https://img.shields.io/badge/node-24-111414?logo=node.js&logoColor=white)](#check-it-yourself)
[![Dependencies: none](https://img.shields.io/badge/dependencies-none-111414)](#check-it-yourself)

**[🌐 Live site](https://brejesh.is-a.dev/agent-bakeoff/)** · **[📊 The numbers](https://brejesh.is-a.dev/agent-bakeoff/results)** · **[🕵️ Blind test](https://brejesh.is-a.dev/agent-bakeoff/judge)** · **[🔬 Mid tier in depth](https://brejesh.is-a.dev/agent-bakeoff/numbers)** · **[📦 Release](https://github.com/brej-29/agent-bakeoff/releases/latest)**

</div>

---

## ✨ What this is

A small, pre-registered study of AI coding agents. Thirteen models, run through **Claude Code**, **Codex CLI** and **Antigravity CLI**, each built the same three apps three times on a fresh, locked-down machine. A separate offline grader then ran hidden checks on every build.

This repo holds the public record (protocols, per-run rows, results, dated changes) and the site that shows it. On the home page each model's name is **drawn from its own results**: heavier letters passed more hidden checks, wider letters cost more per run.

> [!IMPORTANT]
> Three apps are limited evidence. Orders across all thirteen models are **descriptive, not a ranking test**, and cost is a **list-price equivalent**, not what anyone paid. The [limits](#limits) say exactly what the numbers can and cannot carry.

## 🎬 A quick tour

<table>
<tr>
<td width="50%" valign="top"><img src=".github/media/blind.gif" width="100%" alt="On a phone, three anonymous builds of one app. A favourite is picked, each maker is guessed, and the reveal shows who built what with their scores."><br><b>🕵️ Blind test.</b> Three live builds of one app, names hidden. Pick a favourite, guess the makers, then see how each scored.</td>
<td width="50%" valign="top"><img src=".github/media/budget.gif" width="100%" alt="A cost against score chart on a log scale. A budget line sweeps from a cent to several dollars, shading the models that fit under it."><br><b>💸 Cost against score.</b> Drag the budget line to see which models fit under it.<br><br><img src=".github/media/finds.gif" width="100%" alt="The compared model names settle into their own weight and width as the findings scroll into view."><br><b>🔤 The type says it.</b> Each finding sets the names it compares in their own results.</td>
</tr>
<tr>
<td valign="top"><img src=".github/media/glyphs.gif" width="100%" alt="Malayalam letters split apart into their separate code points, then rejoin."><br><b>🧩 The three briefs.</b> One app takes Malayalam and Tamil letters apart into code points, so the page does too.</td>
<td valign="top"><img src=".github/media/midtier.gif" width="100%" alt="Three bars re-ordering as the composite weights change."><br><b>🔬 Mid tier in depth.</b> 27 builds measured nine ways, with the composite re-weighted live.</td>
</tr>
</table>

## 📊 The thirteen models

Scores are cut, never rounded up, except that Gemini Helium's, and Claude Sonnet 5.6's two functional scores, are the study report's rounded figures. Claude Sonnet 5.6's score leaves out one valid build the grader could not score; the figure in brackets counts it as zero. Grouped by price, then ordered by checks passed inside each group.

| Group | Model | Agent | Hidden checks passed | Cost per run | Build time | List price per 1M tokens, in / out | Valid builds |
|---|---|---|---:|---:|---:|---:|---:|
| 🔴 High | **Gemini 4 Carbon** | Antigravity CLI | 99.2% | $2.33 | 15 min 22 s | $4 / $20 | 9 of 9 |
| 🔴 High | **Claude Opus 5.5** | Claude Code | 97.4% | $3.27 | 14 min 21 s | $4 / $20 | 7 of 9 |
| 🔴 High | **GPT-6.2 Astra** | Codex CLI | 88.2% | $1.58 | 10 min 20 s | $8 / $40 | 8 of 9 |
| 🟡 Mid | **Claude Sonnet 5.5** | Claude Code | 99.5% | $1.16 | 8 min 43 s | $2 / $10 | 9 of 9 |
| 🟡 Mid | **GPT-6.2 Sol** | Codex CLI | 99.5% | $0.70 | 14 min 13 s | $2 / $10 | 9 of 9 |
| 🟡 Mid | **Gemini 4 Hydrogen** | Antigravity CLI | 80.6% | $0.51 | 4 min 45 s | $1.50 / $7.50 | 9 of 9 |
| 🟢 Low | **Gemini 4 Neon** | Antigravity CLI | 96.1% | $1.29 | 7 min 49 s | $3 / $15 | 9 of 9 |
| 🟢 Low | **Claude Haiku 5.5** | Claude Code | 84.6% | $0.08 | 7 min 08 s | $0.10 / $0.50 | 8 of 9 |
| 🟢 Low | **GPT-6 Luna** | Codex CLI | 72.1% | $0.01 | 6 min 13 s | $0.10 / $0.50 | 9 of 9 |
| ➕ Add-on | **GPT-6.3 Astra** | Codex CLI | 90.6% | $2.39 | 14 min 29 s | $8 / $40 | 9 of 9 |
| ➕ Add-on | **Gemini Helium** | Antigravity CLI | 96.6% | $0.66 | 4 min 36 s | $1.50 / $7.50 | 9 of 9 |
| ➕ Add-on | **Claude Opus 5.6** | Claude Code | 96.7% | $2.69 | 14 min 45 s | $4 / $20 | 8 of 9 |
| ➕ Add-on | **Claude Sonnet 5.6** | Claude Code | 95.4% (84.4%) | $0.89 | 10 min 51 s | $2 / $10 | 8 of 9 |

<sub>Each figure is a per-model mean across the three apps. Cost prices each run's recorded tokens at the provider's list rate; Gemini Helium's is worked out from its average tokens per run. Full per-run rows, for every model but Gemini Helium: <a href="rounds/tiers-cli/runs.json"><code>rounds/tiers-cli/runs.json</code></a>. Group results and intervals: <a href="rounds/tiers-cli/endpoints.json"><code>endpoints.json</code></a>.</sub>

**Four things the table shows**

- 💡 **The top score did not need the top price.** GPT-6.2 Sol and Claude Sonnet 5.5 both passed 99.5%, at $0.70 and $1.16 a run. The most expensive, Claude Opus 5.5 at $3.27, passed 97.4%.
- 🪙 **The cheapest came with gaps.** GPT-6 Luna cost about a cent a run and passed 72.1%.
- 🔁 **The newer Astra was close to the old one.** GPT-6.3 Astra passed 90.6% against 88.2% for GPT-6.2 Astra, at the same list price. A gap that size sits inside the spread between attempts.
- 🆕 **Claude 5.6 cost less a run than 5.5.** Claude Opus 5.6 passed 96.7% against 97.4% for Opus 5.5, at $2.69 against $3.27 a run. Claude Sonnet 5.6 passed 95.4% on its seven graded builds (84.4% if its ungraded one counts as zero), against 99.5% for Sonnet 5.5, at $0.89 against $1.16.

## 🧪 How a run works

```mermaid
flowchart LR
    B["📝 Brief<br/>same words for every model"] --> A["🤖 Agent<br/>Claude Code · Codex CLI · Antigravity CLI"]
    A --> M["🖥️ Fresh session<br/>pinned container, 2 CPUs, 4 GiB,<br/>network allowlist, 45 min cap"]
    M --> Bu["📦 Build"]
    Bu --> G["🧪 Offline grader<br/>pinned, hidden checks"]
    Bu --> X["♿ Audits<br/>axe scans, runtime errors"]
    G --> R["📈 Pre-registered analysis"]
    X --> R
    R --> P["🌐 Public rows + this site"]
```

- 📌 **Registered first.** The high and low groups were registered as `tiers-v1` before any of their runs, and GPT-6.3 Astra as `astra63-v2.1`. Gemini Helium was pre-registered as v1 and ran on December 19, 2026: a smoke run, then three replicates on the same day. Claude Opus 5.6 and Sonnet 5.6 were registered as `claude56-v3`, after v1 and v2 were frozen and replaced before any job ran. Hidden tests stay private behind SHA-256 commitments.
- 🎲 **Same order everywhere.** One seed fixed the order of jobs in every group, and the same pinned grader scored every build.
- 🧾 **Every change is dated.** See the [tier change record](rounds/tiers-cli/changes.md) and the [mid-tier change record](rounds/mid-cli/changes.md).

<a id="limits"></a>
## ⚠️ Limits

Read these before quoting any number.

- 📏 **Three briefs only.** Three apps and three replicates per model. Differences of a few points sit inside the spread between replicates.
- 🧭 **Order across all thirteen is descriptive.** Only the ranks inside a group of three follow the pre-registered analysis. Sorting the table is not a ranking test.
- 💵 **Cost is a list-price equivalent.** The runs used ordinary subscriptions, so this is not what anyone was charged.
- 📅 **GPT-6.3 Astra ran its replicates on one day.** An owner-approved amendment allowed same-day replicates, so they are less independent than the replicates of the three groups.
- 🛠️ **GPT-6.3 Astra used a newer Codex build:** codex-cli 0.177.4, against 0.171.0 for the other Codex models, because the older client did not offer it.
- 🔎 **Gemini Helium was one day old.** Google released it on December 18, 2026, and the study ran it on December 19. Its cost of about $0.66 a run is worked out from rounded average tokens, not run by run like the others.
- 🧰 **Gemini Helium used a newer Antigravity build:** 1.6.1, against 1.5.18 for the other Gemini models, so its comparison with them is descriptive. Its three replicates ran on one day, so they are less independent than the mid and tier replicates.
- 🗓️ **Claude 5.6 ran in two sittings.** Claude Opus 5.6 and Sonnet 5.6 ran on the same Claude Code build as the 5.5 models (2.1.330). The usage meters split the run between December 22 and December 27 to 28, 2026, so their replicates are less independent. Their cost uses the list rates on the vendor's pricing page, read on December 28, 2026; Claude Code's own figure for Opus 5.6 was exactly half of list price and is not used.
- ❔ **One Claude Sonnet 5.6 build was not graded.** It is valid, but its Content Security Policy blocked the frozen grader's accessibility script, and the grader was not changed. Sonnet 5.6's 95.4% leaves it out; scored as zero it would be 84.4%. Its time and cost still count.
- 🧊 **The Claude 5.6 registration was frozen three times** (v1, v2, v3) before any job ran, each time to close a scheduler gap found in review. No grader, prompt, scan rule or scoring rule changed.
- 🧮 **The add-ons have no composite or group rank.** The secondary composite and the group tables were not recomputed with Gemini Helium or the Claude 5.6 models in them.
- 🏷️ **Gemini 4 Neon is priced above Hydrogen.** It ran in the low group because the planned model was unavailable, yet costs twice as much per token as Gemini 4 Hydrogen in the mid group.
- 🚫 **Six attempts were excluded** and none was rerun. Three tripped a frozen scan rule on a package-manager link (no secret found), two stopped on a permission denial (Claude Opus 5.5 and Claude Sonnet 5.6) and one Claude Opus 5.6 attempt hit the 45 minute cap. All other attempts in all five studies are valid.
- 🔍 **72 scan flags were reviewed:** 22 from the tier study, 10 from the GPT-6.3 Astra add-on and 40 from Claude 5.6. None was a blocking finding or matched a real credential. They sat in the tools' own session logs and caches, not in delivered builds, and were closed as false positives.
- 🗓️ **Groups ran on different dates.** Mid from November 29 to December 8, 2026; the others from December 10, Gemini Helium on December 19, and Claude 5.6 on December 22 and 27 to 28.
- 👀 **Not everything was scored.** Automated accessibility scans find some problems, not all. Visual quality, translation quality and responsive behaviour were not scored.
- 🤝 **Disclosed conflict.** The harness operator was an AI model from one of the three tested vendors. Scoring was automated by the pinned grader, and every exclusion and review decision was made by the human owner.

## 🗂️ What's in here

```text
agent-bakeoff/
├── 📁 rounds/
│   ├── tiers-cli/      thirteen models: protocol, models and prices, per-run rows, results, changes
│   └── mid-cli/        the original 27-build round, with briefs and commitments
├── 📁 site/            the static site (no framework, no build step)
├── 📁 analysis/        check.mjs rebuilds every published number from the public rows
├── 📁 ballot/          optional Cloudflare Worker: blind-test reveal and live counts
├── 📁 release/         the release gate: exact allowlist, byte manifest, key scan
└── 📁 deploy/          Cloudflare and portfolio forwarder notes
```

<a id="check-it-yourself"></a>
## 🔍 Check it yourself

Node 24, nothing to install.

```sh
git clone https://github.com/brej-29/agent-bakeoff.git
cd agent-bakeoff
node analysis/check.mjs   # rebuilds means, ranks, intervals and composites from the public rows
node ballot/check.mjs     # reveal route, crowd threshold, rate cap and routing checks
node site/serve.mjs       # serves the site on a loopback address
```

Set `BASE_PATH=/agent-bakeoff/` to preview under a subpath, and `PRACTICE_API=off` to preview it as a static host.

The checker independently rebuilds prompt means, pooled endpoint ranks, normalized midranks, secondary scores and sensitivity scores from the public rows. Each L3 grade triple contains passes, denominator and the recorded three-decimal score used in aggregation. It also reproduces the archived 10,000-draw intervals. The [field guide](rounds/mid-cli/data.md) defines the units, denominators and join keys. The public checker does not rerun the hidden behavioral checks. The original suite stays sealed through the flagship round, with any later release subject to review.

## 📦 The data as a package

Each release publishes the public rows, briefs and checker to GitHub Packages as [`@brej-29/agent-bakeoff`](https://github.com/brej-29/agent-bakeoff/pkgs/npm/agent-bakeoff).

```sh
echo "@brej-29:registry=https://npm.pkg.github.com" >> .npmrc
npm install @brej-29/agent-bakeoff
npx agent-bakeoff-check
```

```js
import models from '@brej-29/agent-bakeoff/tiers/models.json' with { type: 'json' };
```

GitHub Packages asks for a token with `read:packages` even for public packages. Every [release](https://github.com/brej-29/agent-bakeoff/releases) also carries the exact verified site bytes with their `SHA256SUMS`.

## 🚀 How it ships

```mermaid
flowchart LR
    S["🗃️ Repo"] --> C["✅ CI<br/>data, ballot, syntax,<br/>axe on every page"]
    S --> Gt["🔐 Release gate (local)<br/>exact allowlist, byte manifest,<br/>key scan, pinned media"]
    Gt --> W["☁️ Cloudflare Worker<br/>brejesh.is-a.dev/agent-bakeoff"]
    Gt --> Pg["📄 GitHub Pages<br/>static mirror"]
    Gt --> Rl["🏷️ GitHub release<br/>verified bytes + SHA256SUMS"]
```

The live site runs as a Cloudflare Worker behind the portfolio, which answers the blind test's reveal and shows live counts. The [GitHub Pages mirror](https://brej-29.github.io/agent-bakeoff/) is the same verified build as a static site, without live counts. Both come only from a candidate that passed the [release gate](release/README.md). [Deploy notes](deploy/README.md).

The builds run inside sandboxed frames with no network access. The export dropped binary assets from twelve builds, all by Codex (nine) and Claude (three festival timelines). Every missing font is restored from the same open-source family the build requested, using unmodified [Fontsource](https://fontsource.org/) files listed in [site/fonts/OFL-NOTICES.txt](site/fonts/OFL-NOTICES.txt). Three Codex festival builds still miss their original photos. Any image that cannot load is hidden in every build alike, and the "missing assets" note appears only after the reveal, so it cannot give the builder away.

<details>
<summary><b>🔬 The mid-tier round in depth</b> (the original pre-registered 27-build comparison)</summary>

<br>

The mid-tier round is the original pre-registered comparison of Claude Code, Antigravity with Gemini and Codex. Three briefs, three independent attempts per agent and brief, 27 builds. All 27 passed the execution audit. The functional grader changed twice after results were seen. Both amendments and the original results are part of the record.

**Start with a brief.** Build a [Malayalam and Tamil script explorer](rounds/mid-cli/briefs/prompt_A_script_explorer.md), a [Kerala festival timeline](rounds/mid-cli/briefs/prompt_B_festival_timeline.md), or a [transit and climate explorer](rounds/mid-cli/briefs/prompt_C_data_explorer.md). The briefs give each agent the same goals, offline constraints and interface hooks.

**Inspect the engineering.** Follow the [protocol](rounds/mid-cli/protocol.md) from randomized dispatch through offline grading. The [change record](rounds/mid-cli/changes.md) explains how a transit build went from 0/1 to 13/13 without a change to the build. The [commitments](rounds/mid-cli/commitments.json) anchor the private originals.

**Check the numbers.** The site's [mid-tier page](site/numbers.html) draws them as animated charts with plain explanations. Each prompt has three builds per arm. Average the recorded scores within each prompt, then weight the prompts equally. Pooled results follow. Parentheses give shared competition ranks.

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

</details>

## 📜 License

Project code uses **MIT**. The owner's study text and numerical evidence use **CC BY 4.0**. Contestant builds and third-party assets keep their own notices; fonts are under the SIL Open Font License. See [LICENSE](LICENSE).

<div align="center">

<sub>⭐ Star the repo if the numbers were useful.</sub>

</div>
