# Architecture

This document defines the system architecture, infrastructure, and
technical constraints for this project — the SPADES framework itself.
AI agents must read this file before generating any Plan. Proposed
solutions that conflict with this document must be flagged and require
explicit human approval before proceeding.

## System Overview

SPADES is a **convention + skills framework** for human–AI
collaboration on engineering work. It is not a runtime, a service, or
a package.

- **Users** are engineers working in any coding agent that honours
  `AGENTS.md` (Claude Code, Cursor, Codex, Aider, …). The SPADES
  Claude Code plugin adds 24 slash-commands; in other agents, the
  rules still apply via `AGENTS.md`.
- **Surface area** is a set of Markdown skill files
  (`plugins/spades/skills/<name>/SKILL.md`), six subagent definitions
  (`plugins/spades/agents/*.md`), framework reference docs under
  `plugins/spades/docs/`, one display module for Claude Code
  (`plugins/spades/pane/`), CI-only lint scripts, and maintainer-run
  behavioural eval cases under `plugins/spades/evals/`.
- **Core loop** is six phases with explicit ownership:
  Scope (H) → Plan (AI) → Approve (gate) → Deliver (routed) →
  Evaluate (gate) → Ship (mixed). Gate ownership follows
  `docs/FRAMEWORK.md § The human gate` when `/spades:loop` runs.

Agents execute the instructions in these files. SPADES owns no
server, database, compiled artefact, or runtime agent.

## Hierarchy

Projects contain independent Objectives and Scopes:

```
Project (a repo, a service, or a set of repos)
├── Objective (a strategic action, O-<description-slug>)
└── Scope (one outcome, S-<description-slug>)
    └── Plan (one unit of executable work, P-<slug>-<suffix>[-<dep>...])
```

Plans can depend on prior plans within the same Scope; the dependency
chain is encoded in the filename and authoritatively in the
`depends_on:` frontmatter field. See `docs/FRAMEWORK.md` § Hierarchy
and § ID Format for the contracts.

## Backend Abstraction

SPADES supports multiple backends. The active backend is named
explicitly in `.spades/config` (`backend: linear | local`) — no
auto-probe. Two drivers ship:

- **Linear** (via the Linear MCP) — Project ↔ Linear Project; Scope ↔
  parent Issue; Plan ↔ sub-issue; audit records post as comments.
  Local Markdown remains canonical; Linear mirrors it.
- **Local** (filesystem) — every artefact is a Markdown file under
  `.spades/`; audit records append to an `## Audit Trail` heading on
  the relevant record.

With `scm: github` or `scm: gitlab`, Leads are also published as issues
on that host labelled `spades:lead` and their type, whichever backend is
active. The SCM host holds only Lead issues and PRs (merge requests on
GitLab); it is not a backend for Scopes or Plans.

Adding a backend (Notion, Confluence, GitHub or GitLab Issues as a tracker, …)
means writing a driver against the contract in `docs/FRAMEWORK.md`
§ Backend Interface plus per-skill branches. See
`docs/EXTENDING-BACKENDS.md` for the worked example.

## Infrastructure

- **Distribution:** Claude Code plugin, installed from the
  marketplace at the root of this repo
  (`.claude-plugin/marketplace.json`). The plugin tree under
  `plugins/spades/` contains everything the framework needs at
  runtime — skills, agent definitions, docs, examples, and the
  display module. Codex reads the same tree through its own manifest,
  `.codex-plugin/plugin.json`, which leaves the display module out.
- **Storage:** per-repo state in `.spades/` (`config`, `version`,
  `projects/`, `objectives/`, `scopes/`, `plans/`, `quick/`,
  `learnings/`, `reviews/`, `leads/`).
  Intended to be committed alongside project code, except
  `.spades/reviews/` (full panel-review reports) which is gitignored
  by default.
- **Integrations:** any system reachable via an MCP server. Linear is
  the only MCP backend shipped in-tree; local storage uses the
  filesystem. Other MCP backends are extension points.
- **Runtime:** any coding agent that honours `AGENTS.md`. Skills are
  pure-Markdown prose the agent reads and follows; behaviour is
  described, not coded. Zero bash in the runtime path. In Claude Code
  the display module adds a place to read, per § The display module.

There is no cloud provider, no orchestration, no container runtime,
no helper binary on PATH owned by this framework.

## Data Flow

1. Human runs `/spades:setup` to bind a backend and bootstrap the
   repo.
2. Human runs `/spades:newproject` to create a Project record (or
   binds to an existing one).
3. Human runs `/spades:scope` to define an outcome. The skill writes
   `.spades/scopes/S-<slug>.md` (and the backend mirror).
4. `/spades:plan` reads the Scope + architecture docs + matching
   learnings, produces a structured Plan, writes
   `.spades/plans/P-<slug>-<suffix>[-<dep>…].md`.
5. `/spades:approve` gates the Plan; a human approves or rejects, and
   records the routing decision (`ai` / `human` / `hybrid`) on the
   Plan.
6. `/spades:deliver` executes per the routing.
7. `/spades:evaluate` checks delivered output against the Scope's
   acceptance criteria.
8. `/spades:ship` opens the shared Scope PR for GitHub code work, or
   the merge request for GitLab code work;
   `/spades:close` records shipment after verified merge. Local-git
   shipment records the commit directly. Artefact / action
   deliverables use their own recorded evidence.

`/spades:review` is available throughout as a panel-based second
opinion (advisory, never gating). `/spades:learn` captures
post-hoc knowledge under `.spades/learnings/`, which `/spades:plan`
later surfaces automatically on related Scopes.

## Tech Stack

| Layer            | Technology                              | Notes |
|------------------|------------------------------------------|-------|
| Skill format     | Markdown with YAML frontmatter           | `plugins/spades/skills/<name>/SKILL.md`. Plugin-namespaced as `/spades:<name>`. |
| Distribution     | Claude Code plugin marketplace           | `.claude-plugin/marketplace.json` at repo root; plugin at `plugins/spades/`. |
| Bundled resources| `agents/`, `docs/`, `examples/`          | All siblings of `skills/` in the plugin tree. The runtime loads agents by name; skills read their bundled templates and references by explicit path. |
| Display module   | TSX, loaded by Claude Code as a plugin hooks module | `pane/`. Shows review text in a pane beside the chat. See § The display module. |
| Backend drivers  | Linear MCP, local filesystem             | Linear is the only MCP-backed driver shipped; local is filesystem-only. Other MCPs (Notion, Confluence) are extension points documented in `docs/EXTENDING-BACKENDS.md`. |
| Agents           | Any AGENTS.md-honouring coding agent     | Skills target Claude Code first because of the plugin surface, but the rules in `AGENTS.md` apply to every agent. |
| Versioning       | Marker block + `.spades/version`          | `<!-- SPADES-FRAMEWORK-START vX.Y.Z -->` delimits the framework-owned block inside consumer `AGENTS.md`. The marker uses `agents_version` from `.spades/version`; the plugin version comes from `.claude-plugin/plugin.json`. |
| CI               | GitHub Actions (`.github/workflows/lint.yml`) | Parallel lint jobs — see `scripts/lint/README.md` for the list. Node 22.18+ (built-ins only) for the frontmatter parser, and a pinned Claude Code from npm for the display module's checks. |

## External Toolchain Policy

The display module uses TSX, CI lint uses TypeScript on Node and Bash,
and the eval fixture uses Bash, under the conditions below. New toolchain
additions require a new Scope.

### The display module

`pane/register.tsx` is the only code the plugin runs on a consumer's
machine. Claude Code loads it through `pane/hooks.json`, which
`.claude-plugin/plugin.json` names. It gives the agent one tool, `show`,
and the person one command, `/pane`; `docs/FRAMEWORK.md § CLI review
pane` says how skills use them.

- **It reads and draws.** It reads the Markdown files it is told to
  show and draws them in the pane. To see whether the repository uses
  SPADES, it looks for `.spades/config` in the session's folder and the
  folders under and above it, and for the `.git` that marks where the
  repository ends. It writes no files, starts no processes and makes no
  network calls. The one thing it sends is the person's own comments, into
  their own session, when they press Send.
- **It shows the file's own characters.** The title and the frontmatter
  stand on top. Under them it draws every mark, such as `**` or `##`, as the
  file has it, and only adds bold type and colour. It joins lines that were
  broken at the file's width and lines up tables, whose borders it draws
  itself. *As written* shows the whole file line by line.
- **It approves its own `show` tool.** The tool displays a Markdown file
  to the person, so it runs without a permission prompt. A deny or ask
  from the person's rules or hooks, or from their organisation, decides
  ahead of it, and in plan mode Claude Code asks the person itself.
- **It is optional.** It registers its tool and command only in a
  repository that has `.spades/config`. Where Claude Code does not load
  it, or in another harness, skills put the text in the chat.
- **It has no dependencies and no build step.** Claude Code compiles the
  source as it loads it.

`scripts/lint/lint-pane.sh` lists the calls the module may make, the
events it may hook, and the tool and command it adds. It compares that
list with Claude Code's own report of the module, and fails CI on any
difference. A change to the list is a change to this section.

### TypeScript under `scripts/lint/` is for CI only

`scripts/lint/frontmatter.ts` and any other `scripts/lint/*.ts` use
**Node built-ins only**. No `package.json`, no `node_modules`, no
`npm install`, no third-party packages, no build step. This is
acceptable because:

- CI-only: the parser never runs as part of a skill workflow.
  Maintainers run it locally or in GitHub Actions via
  `actions/setup-node@v4`.
- Built-ins only: no third-party packages beyond Node itself and the
  pinned GitHub Action version.
- No build step: Node 22.18+ runs `.ts` files directly via native
  type-stripping (`node frontmatter.ts`), so there is no transpiler,
  no `tsconfig.json`, and no compiled artefact in the tree.
- Bounded: Node runs `scripts/lint/` and nothing else here. Any
  proposal to use Node outside this directory is a runtime dependency
  and forbidden by `ANTI-PATTERNS.md#dependency-anti-patterns`.

Because Node strips types rather than compiling them, lint sources
must stay within **erasable** TypeScript syntax: type annotations,
interfaces, type aliases, generics, and `as` casts are fine; `enum`,
`namespace`, and parameter properties are not.

If a future lint genuinely needs a real YAML parser, the correct
response is to simplify the schema, not to add a `package.json`.

### Bash under `evals/` builds test fixtures only

`evals/_fixture/build.sh` and each case's `scaffold.sh` build the
fixture repository a case runs in. `claude plugin eval --scaffold` is
their only caller, on a maintainer's machine. No skill or agent reads
or runs them, and they need `bash` and `git` alone.

### No bash in the runtime path

The framework has no helper binaries on `PATH`, no `bin/` directory,
no setup scripts. Everything a skill needs to do — including the
marker-block state machine inside consumer `AGENTS.md` — is described
in skill prose and executed by Claude (or any other agent) through
the standard Read / Edit / Bash tools. This is the property that
makes SPADES cross-platform: it works on macOS, Linux, and native
Windows alike, with no PowerShell parity to maintain.

### Templates belong to the producing skill

Each producing skill directory contains its templates and references.
Small Markdown templates stay inline in `SKILL.md`; the setup marker
block lives in `skills/setup/reference/agents-md-block.md`. HTML
renderers read the sibling `template.html`. See `PATTERNS.md` for
the directory layout and reference rules.

## Security Requirements

- **No secrets in the repo.** Skills, examples, and embedded templates
  are public.
- **No arbitrary code execution from remote sources.** Skills never
  `curl | bash`, never download a script from a remote and run it.
  Plugin distribution is handled by Claude Code itself.
- **Backend MCP permissions** must be declared in
  `.claude/settings.local.json` per consumer project; the framework
  does not auto-grant. The display module's `show` tool is the only
  permission the framework grants, per § The display module.
- **Setup must be safe to re-run.** Idempotency is a security property
  here: non-idempotent setup can duplicate configuration and hide
  malicious insertions on re-run.

## API Conventions

- **Skill invocation:** slash-commands (`/spades:scope`,
  `/spades:plan`, …) — the plugin namespace is `spades`.
- **Skill frontmatter** (YAML) is the contract between the framework
  and the agent runtime. All skills carry at minimum `name`,
  `description`, and `version`.
- **Backend labels** (Linear): full-loop labels are `ai-planned`,
  `ai-delivered`, `human-delivery`, `hybrid-delivery`, `plan-rejected`,
  `deliverable_type:<value>`; fast-track labels
  are `spades:quick`, `type:bug|tweak|chore|docs|refactor`.
- **Marker block** (`<!-- SPADES-FRAMEWORK-START vX.Y.Z -->` …
  `<!-- SPADES-FRAMEWORK-END -->`) delimits framework-owned regions
  inside consumer `AGENTS.md`. Only content between these markers may
  be rewritten by `/spades:setup`.

## Testing Requirements

- **The display module** has unit tests beside it,
  `pane/register.test.tsx`, run by `claude plugin test`. Skills and
  agents are prose, so evals test them.
- **Framework validation tests** cover: (a) every skill's frontmatter
  parses and carries required fields; (b) every reviewer/researcher
  agent's frontmatter parses and carries the persona fields;
  (c) example Scopes and Plans under `examples/` conform to the v2
  schemas; and (d) every project/scope/plan/learning under `.spades/`
  conforms to the schema, with planted-fixture self-tests in
  `tests/fixtures/local-frontmatter/`.
- **CI** runs these on every PR via `.github/workflows/lint.yml`. The
  set of lint jobs is enumerated in that workflow.
- **Behavioural evals** under `evals/` run a skill or agent in a
  fixture repository through `claude plugin eval` and check one rule
  per case. A maintainer runs them by hand; `evals/README.md` gives
  the command, the cost and what the suite leaves untested.
- **Consumer projects** are responsible for their own test suites —
  SPADES does not mandate a testing approach, only that Plans declare
  one per task (via execution posture).
