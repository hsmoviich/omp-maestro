<p align="center">
  <img src="assets/banner.svg" width="100%" alt="Maestro — an oh-my-pi harness in one command. Claude thinks, GPT codes, Jev decides who plays.">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/omp-maestro"><img src="https://img.shields.io/npm/v/omp-maestro?style=flat-square&label=npm&labelColor=0B0C16&color=8B6CF6" alt="npm version"></a>
  <a href="https://github.com/can1357/oh-my-pi"><img src="https://img.shields.io/badge/for-oh--my--pi-19C39C?style=flat-square&labelColor=0B0C16" alt="built for oh-my-pi"></a>
  <img src="https://img.shields.io/badge/models-Claude%20·%20GPT%20·%20Jev-E07A5F?style=flat-square&labelColor=0B0C16" alt="Claude, GPT and Jev">
  <img src="https://img.shields.io/badge/runs%20with-npx%20·%20bunx-F4E9D8?style=flat-square&labelColor=0B0C16" alt="npx or bunx">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-A9ABC4?style=flat-square&labelColor=0B0C16" alt="MIT license"></a>
</p>

<p align="center">
  <b>The omp setup I use every day — curated public plugins &amp; skills, my own Jev Router,<br>and four model ensembles you can switch with a single command.</b>
</p>

<p align="center">
  <a href="#-quick-start">Quick start</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#update-an-existing-installation">Update</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#-model-ensembles">Ensembles</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#-jev-router">Jev Router</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#%EF%B8%8F-commands">Commands</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#-faq">FAQ</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#-credits">Credits</a>
</p>

<br>

```sh
npx omp-maestro@latest
```

<br>

> [!NOTE]
> **Maestro is mostly other people's work.** It is a collection of public plugins and skills I use in my own harness, packaged together with the one piece I wrote — the **Jev Router** — so you can try the whole setup in one go. Every plugin and skill is installed from its original source, and every author is credited [below](#-credits). Go star their repos. ⭐

<br>

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🎼 Install or update</h3>
      Install plugins, skills and model roles in one command. On an existing setup, preview updates and apply only the changes you select.
    </td>
    <td width="33%" valign="top">
      <h3>🎻 Four ensembles</h3>
      Choose Claude, ChatGPT / Codex, the default Claude + GPT mix, or a high-effort Claude Fable setup. Switch with <code>/maestro</code>.
    </td>
    <td width="33%" valign="top">
      <h3>🧭 Jev Router</h3>
      <a href="https://typesafe.ai">TypeSafe Jev</a> routes eligible prompts and subagent tasks to model roles. If Jev is unavailable, omp uses its normal model selection.
    </td>
  </tr>
</table>

<br>

## 🚀 Quick start

Run with **Node.js 18+** (`npx`) or **Bun** (`bunx`). [omp](https://github.com/can1357/oh-my-pi) is required for plugins; `git` is required for skills. **First installation** offers to install either if missing.

```sh
npx omp-maestro@latest              # 🎼 mix — Claude leads, GPT codes  (default)
npx omp-maestro@latest anthropic    # 🟠 Claude only
npx omp-maestro@latest openai       # 🟢 ChatGPT / Codex only
npx omp-maestro@latest claude-fable # Claude Fable 5.2 — high token usage

bunx omp-maestro@latest mix         # same thing, with Bun
```

Choose **First installation**. All skill libraries start selected. Use ↑/↓ to move, Space to toggle a library, and Enter to apply. Maestro installs the plugins and selected libraries, then applies your chosen ensemble.

1. **Optional:** Before starting omp, set `TYPESAFE_API_KEY` in your environment or in `~/.omp/agent/.env` to enable Jev routing.
2. **Start omp and log in** with `/login` to the [providers your ensemble uses](#-faq). The status line shows 🧭 `jev: ON` when routing is enabled and a key is set.

### Update an existing installation

**Maestro 1.1.0** adds selective updates. In an interactive terminal, run `npx omp-maestro@latest` (or `bunx omp-maestro@latest`) and choose **Update**. Maestro must already be installed as an omp npm plugin.

- Review available Maestro and ponytail changes, individual updates to installed skills, and skills newly added since your installed Maestro release. Skills you skipped on first install aren't offered again just because they're missing.
- Nothing is selected by default. Use ↑/↓ and Space to choose changes, then Enter to apply. Pressing Enter without selecting anything leaves your setup unchanged. Restart omp after updating either plugin.
- Model roles and fallbacks stay as they are. To change them too, pass an ensemble name (for example, `npx omp-maestro@latest openai`) and select **Apply the "openai" model setup** if it appears.

Review new skill entries before upgrading the Maestro plugin. Once upgraded, its catalog becomes the comparison baseline, so unselected additions from that release won't appear again in **Update**. Maestro skips skill checks if `git` or the skills runner is missing.

<br>

## 🎻 Model ensembles

Use `/maestro` to see your current ensemble or `/maestro <name>` to switch. If the new lead model is available, the live session switches to it immediately.

Maestro changes only the roles and fallback chains defined in the selected ensemble. The Claude and Codex roles in `anthropic` and `openai` fall back within their respective providers. `mix` includes cross-provider fallbacks.

<details>
<summary><b>Every role, every ensemble</b></summary>
<br>

| Role | `anthropic` | `openai` | `mix` | `claude-fable` |
| --- | --- | --- | --- | --- |
| `default` — main agent, the lead | Claude Opus 5.5 · medium | GPT-6.2 Sol · medium | **Claude Opus 5.5** · high | **Claude Fable 5.2** · max |
| `plan`, `slow` | Claude Opus 5.5 · high | GPT-6.2 Sol · high | Claude Opus 5.5 · high | Claude Fable 5.2 · max |
| `task` — default subagent, writes code | Claude Sonnet 5.5 · medium | GPT-6.2 Sol · medium | **GPT-6.2 Sol** · medium | **Claude Fable 5.2** · xhigh |
| `designer`, `vision` | Claude Sonnet 5.5 · medium | GPT-6.2 Sol · medium | Claude Sonnet 5.5 · medium | Claude Sonnet 5.5 · medium |
| `advisor` | Claude Opus 5.5 · medium | GPT-6 Sol · medium | GPT-5.6 Sol · medium | Claude Opus 5.5 · medium |
| `smol`, `tiny`, `memory`, `commit` | Claude Haiku 5.5 · low | GPT-6 Luna · low | GPT-6 Luna · low | Claude Haiku 5.5 · low |
| `jev-mechanical` | Claude Haiku 5.5 · low | GPT-6 Luna · low | GPT-6 Luna · low | GPT-6.2 Sol · low |
| `jev-bounded` | Claude Haiku 5.5 · medium | GPT-6 Luna · medium | GPT-6 Luna · medium | Claude Fable 5.2 · xhigh |
| `jev-reasoning` | Claude Sonnet 5.5 · medium | GPT-6.2 Sol · medium | GPT-6.2 Sol · medium | Claude Fable 5.2 · xhigh |
| `jev-architecture` | Claude Opus 5.5 · high | GPT-6.2 Sol · high | GPT-6.2 Sol · high | Claude Fable 5.2 · xhigh |
| `judge` | TypeSafe Jev | TypeSafe Jev | TypeSafe Jev | TypeSafe Jev |
| `web` | Exa → DuckDuckGo | Exa → DuckDuckGo | Exa → DuckDuckGo | Exa → DuckDuckGo |

Fallback chains for every role live in [`profiles.json`](./profiles.json).

</details>

### How the mix plays

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant Opus as 🎼 Claude Opus<br/>leads & plans
    participant Jev as 🧭 Jev Router
    participant GPT as 🎻 GPT Sol / Luna<br/>writes the code
    You->>Opus: "Add OAuth login"
    Opus->>Opus: understand, plan, split the work
    Opus->>Jev: task(…) × N
    Jev->>GPT: each task → the right worker size
    GPT-->>Opus: diffs and results
    Opus-->>You: reviewed, verified answer
```

The **thinker** reads the request, plans, splits the work and reviews what comes back. The **coders** do the implementation as subagents. Want the lead to *never* touch code itself? Turn on omp's built-in **`/vibe`** director mode: the main model only reads and directs, `fast` workers run on `@smol` and `good` workers on `@task` — in the mix that's exactly Opus conducting GPT.

<br>

## 🧭 Jev Router

> *The one part of Maestro I wrote.* An omp extension that asks [TypeSafe Jev](https://typesafe.ai) how much model each piece of work actually needs — before any tokens are spent on it.

```mermaid
flowchart LR
    P([Your prompt]) --> G{Layer 0 guards}
    G -- "image · huge prompt ·<br/>security / migration words" --> D[["@default"]]
    G -- pass --> J[/"Jev judges tier, complexity,<br/>safe downgrade, blast radius"/]
    J -- "every gate passes" --> S[["@smol"]]
    J -- "otherwise · error · timeout" --> D
    T([task tool call]) --> C[/"Jev picks a worker class<br/>and whether to delegate"/]
    C --> W[["@jev-mechanical · bounded<br/>reasoning · architecture"]]
    C -- "too entangled" --> K([parent keeps it])

    classDef lead fill:#2A1E2E,stroke:#E07A5F,color:#F4E9D8
    classDef small fill:#10261F,stroke:#19C39C,color:#E9FFF7
    classDef jev fill:#1F1A3A,stroke:#8B6CF6,color:#ECE8FF
    class D lead
    class S,W small
    class J,C jev
```

| | |
| --- | --- |
| **Main turns** | Jev judges eligible prompts in the interactive session. Only when *every* conservative gate passes — economy tier with high confidence, low complexity, safe to downgrade, low blast radius — does the turn run on `@smol`. Afterwards the session returns to `@default`. A manually selected model outside those two is left alone. |
| **Subagents** | Jev classifies work sent through `task` as `mechanical`, `bounded`, `reasoning` or `architecture`, and routes it to the matching `jev-*` role. Risky *changes* — auth, migrations, payments, concurrency — are floored to `architecture`. Work that depends on the parent's unfinished reasoning stays in the parent. |
| **Fails open** | No key, a 1.8 s timeout, or any Jev error means plain omp behaviour. You never get a weaker model because the router hiccuped. |

<details>
<summary><b>Tuning the router</b></summary>
<br>

All thresholds live in the `CONFIG` block at the top of [`extensions/jev-router.ts`](./extensions/jev-router.ts):

| Setting | Default | Meaning |
| --- | --- | --- |
| `timeoutMs` | `1800` | Give up on Jev after this long and stay on `@default` |
| `maxPromptChars` | `12000` | Longer prompts skip Jev and stay on `@default` |
| `economyChoiceConfidenceMin` | `0.88` | Confidence needed in the "economy" tier |
| `safeDowngradeMin` | `0.90` | Confidence that a weaker model is safe |
| `complexityMaxForSmol` | `1.25` | Highest complexity score (0–4) allowed on `@smol` |
| `highImpactMaxForSmol` | `0.15` | Highest blast-radius probability allowed on `@smol` |
| `subagentClassConfidenceMin` | `0.65` | Below this, a subagent goes to `reasoning` |
| `subagentDelegateMin` | `0.30` | Below this, the work stays in the parent |

</details>

<br>

## ⌨️ Commands

| Command | What it does |
| --- | --- |
| `/maestro` | Show the active ensemble and the choices |
| `/maestro mix` · `anthropic` · `openai` · `claude-fable` | Switch ensembles (`claude fable` also works) |
| `/jev-route status` | Router counters and the last decision |
| `/jev-route on` · `off` | Turn routing on or off for this session |
| `/jev-route verbose` · `quiet` | Show or hide each routing decision |
| `/jev-route test <prompt>` | Dry-run the main-turn router |
| `/jev-route test-task <task>` | Dry-run the subagent classifier |
| `/vibe` | omp's director mode — the lead only directs workers |
| `/ponytail` | Lazy-senior-dev mode from [ponytail](https://github.com/DietrichGebert/ponytail) |

<br>

## 📦 What gets installed

| | Piece | Source | What it adds |
| :-: | --- | --- | --- |
| 🎼 | **omp-maestro** | this repo | Jev Router, `/maestro`, the `smart-commit` agent |
| 🐴 | **ponytail** | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | "Lazy senior dev" mode — the smallest complete change |
| 🧰 | **up to 108 skills** | [`skills.json`](./skills.json), via the [`skills`](https://github.com/vercel-labs/skills) CLI | the libraries you tick in the checklist |
| 🎚️ | **model roles + fallbacks** | [`profiles.json`](./profiles.json) | written to your omp `config.yml` — only the roles listed |

Skills come straight from their authors' repositories, so you always get the current versions. A library that fails to install is skipped with a warning; everything else carries on.

<br>

## 🛠️ Make it yours

- **Change any role** with omp's `/model` (Roles view). `/maestro` shows `custom` once your roles no longer match an ensemble exactly.
- **Ship your own ensembles** — fork, edit [`profiles.json`](./profiles.json). The command, the installer and the router all read it; nothing else changes.
- **Add or drop skill libraries** — edit [`skills.json`](./skills.json); each entry is a repo, a one-line description and the skills to install.

<br>

## ❓ FAQ

<details>
<summary><b>Do I need both a Claude and a ChatGPT subscription?</b></summary>
<br>
<code>anthropic</code> uses Claude only, <code>openai</code> uses ChatGPT / Codex only, and <code>mix</code> uses both. <code>claude-fable</code> uses Claude for the lead and most roles, and Codex for Jev's <code>jev-mechanical</code> primary model. That role lists Claude Haiku as a fallback.
</details>

<details>
<summary><b>What happens without a TypeSafe key?</b></summary>
<br>
Everything works; the router simply stays out of the way and omp uses your model roles as normal. The status line shows 🧭 <code>jev: NO KEY</code>.
</details>

<details>
<summary><b>Will it overwrite my omp config?</b></summary>
<br>
Only the model roles and fallback chains that an ensemble defines. Your other roles, theme, keybindings and settings are left alone.
</details>

<details>
<summary><b>Can I run it in CI or a script?</b></summary>
<br>
Yes. With non-interactive input, Maestro runs **First installation** and selects all skill libraries if the skills runner and `git` are available. This also applies the requested ensemble (default: `mix`). **Update** requires an interactive terminal.
</details>

<details>
<summary><b>How do I uninstall?</b></summary>
<br>

```sh
omp plugin uninstall omp-maestro
omp plugin uninstall @dietrichgebert/ponytail   # if you don't want ponytail either
npx skills remove -g                            # pick skills to remove
```

Your model roles stay as they are — change them with `/model`.

</details>

<br>

## 🙏 Credits

Maestro is the conductor, not the orchestra. The music is made by these people and teams — thank you.

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="https://github.com/can1357/oh-my-pi"><img src="https://github.com/can1357.png?size=128" width="64" height="64" alt=""><br><b>oh-my-pi</b></a><br>
      <sub>Can Bölük &amp; contributors<br>the harness itself</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="https://github.com/badlogic/pi-mono"><img src="https://github.com/badlogic.png?size=128" width="64" height="64" alt=""><br><b>pi-mono</b></a><br>
      <sub>Mario Zechner<br>the original pi agent</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="https://github.com/DietrichGebert/ponytail"><img src="https://github.com/DietrichGebert.png?size=128" width="64" height="64" alt=""><br><b>ponytail</b></a><br>
      <sub>Dietrich Gebert<br>lazy-senior-dev mode</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="https://typesafe.ai"><img src="https://github.com/typesafe-ai.png?size=128" width="64" height="64" alt=""><br><b>TypeSafe Jev</b></a><br>
      <sub>TypeSafe<br>the judge &amp; <a href="https://www.npmjs.com/package/@typesafe-ai/sdk">SDK</a> behind the router</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top">
      <a href="https://github.com/vercel-labs/skills"><img src="https://github.com/vercel-labs.png?size=128" width="64" height="64" alt=""><br><b>skills</b></a><br>
      <sub>Vercel Labs<br>skills CLI &amp; find-skills</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/expo/skills"><img src="https://github.com/expo.png?size=128" width="64" height="64" alt=""><br><b>expo/skills</b></a><br>
      <sub>Expo<br>Expo, EAS &amp; React Native</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/heygen-com/hyperframes"><img src="https://github.com/heygen-com.png?size=128" width="64" height="64" alt=""><br><b>HyperFrames</b></a><br>
      <sub>HeyGen<br>video &amp; motion graphics</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/emilkowalski/skills"><img src="https://github.com/emilkowalski.png?size=128" width="64" height="64" alt=""><br><b>emilkowalski/skills</b></a><br>
      <sub>Emil Kowalski<br>design engineering &amp; animation</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top">
      <a href="https://github.com/sanity-io/agent-toolkit"><img src="https://github.com/sanity-io.png?size=128" width="64" height="64" alt=""><br><b>agent-toolkit</b></a><br>
      <sub>Sanity<br>schemas &amp; migrations</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/coderabbitai/skills"><img src="https://github.com/coderabbitai.png?size=128" width="64" height="64" alt=""><br><b>coderabbitai/skills</b></a><br>
      <sub>CodeRabbit<br>code review &amp; autofix</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/mattpocock/skills"><img src="https://github.com/mattpocock.png?size=128" width="64" height="64" alt=""><br><b>mattpocock/skills</b></a><br>
      <sub>Matt Pocock<br>engineering skills</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top">
      <a href="https://github.com/Graphify-Labs/graphify"><img src="https://github.com/Graphify-Labs.png?size=128" width="64" height="64" alt=""><br><b>Graphify</b></a><br>
      <sub>Graphify Labs<br>codebase knowledge graphs</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/cloudflare/skills"><img src="https://github.com/cloudflare.png?size=128" width="64" height="64" alt=""><br><b>cloudflare/skills</b></a><br>
      <sub>Cloudflare<br>Workers &amp; the Cloudflare platform</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/nextlevelbuilder/ui-ux-pro-max-skill"><img src="https://github.com/nextlevelbuilder.png?size=128" width="64" height="64" alt=""><br><b>UI/UX Pro Max</b></a><br>
      <sub>Next Level Builder<br>UI/UX design intelligence</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/kalil0321/reverse-api-engineer"><img src="https://github.com/kalil0321.png?size=128" width="64" height="64" alt=""><br><b>reverse-api-engineer</b></a><br>
      <sub>kalil0321<br>website traffic → API clients</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top">
      <a href="https://github.com/appariciojunior/video-editor-skills"><img src="https://github.com/appariciojunior.png?size=128" width="64" height="64" alt=""><br><b>video-editor-skills</b></a><br>
      <sub>appariciojunior<br>DaVinci Resolve video editing</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/guillaumemeyer/watermarks-remover"><img src="https://github.com/guillaumemeyer.png?size=128" width="64" height="64" alt=""><br><b>watermarks-remover</b></a><br>
      <sub>Guillaume Meyer<br>AI marks &amp; metadata cleanup</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://exa.ai"><img src="https://github.com/exa-labs.png?size=128" width="64" height="64" alt=""><br><b>Exa</b></a><br>
      <sub>Exa Labs<br>web search</sub>
    </td>
    <td align="center" valign="top">
      <a href="https://github.com/hsmoviich/omp-maestro/issues/new"><img src="https://github.githubassets.com/images/icons/emoji/unicode/2728.png" width="64" height="64" alt=""><br><b>Your plugin?</b></a><br>
      <sub>Built something great for omp?<br>Open an issue — I'd love to try it</sub>
    </td>
  </tr>
</table>

<sub>Each project keeps its own license. Maestro copies none of their code — it installs everything from the original sources.</sub>

<br>

## 📄 License

[MIT](./LICENSE) for the Maestro code — the Jev Router, `/maestro`, the installer and the ensembles.

<br>

<p align="center">
  <sub>Made with 🎼 by <a href="https://github.com/hsmoviich">hsmoviich</a> &amp; <a href="https://www.linkedin.com/company/cinnamoncode/">Cinnamon Code</a> — Software with a little more intelligence.</sub>
</p>
