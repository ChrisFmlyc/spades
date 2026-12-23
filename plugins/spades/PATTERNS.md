# Patterns

Approved patterns, conventions, and libraries for the SPADES framework
itself. AI agents must follow these patterns when generating Plans and
delivering code. If a better approach exists, flag it in the Plan and
get human approval before deviating.

## Code Patterns

- **Prose over code.** Skills are Markdown. Behaviour is described in
  natural language so the agent can reason about it. Describe
  workflow decisions in the skill rather than a helper script or binary.
  The marker-block state machine inside
  `skills/setup/SKILL.md` is the canonical example.
- **Idempotent writes.** Any prose flow that modifies a consumer repo
  (setup, marker-block refresh) must be safe to run twice. Replace
  existing marker blocks in place; insert a block once when absent. Same inputs →
  same outputs.
- **Markdown workflow.** Skill behaviour lives in prose and uses
  the harness's tools. The framework has no helper binaries on PATH
  or `bin/` directory. The plugin tree also contains JSON manifests,
  HTML templates, configuration, the display module in `pane/`
  (`ARCHITECTURE.md § The display module`), `scripts/lint/` CI helpers
  (Bash and TypeScript on Node built-ins, without a build step), and
  `evals/` cases with the Bash scripts that build their fixture.
- **Templates live inside the producing skill's directory.** Scope
  and Plan body shapes, INTENT.md / ARCHITECTURE.md / PATTERNS.md /
  ANTI-PATTERNS.md scaffolding, and the AGENTS.md marker block all
  ship with the skill that produces them — never in a shared
  `templates/` or `fragments/` directory at the plugin root.

  Within the skill directory:

  - **Small templates stay inline** in SKILL.md. Most producing
    skills carry their body shape this way.
  - **`template.html`** is a flat sibling of SKILL.md, addressed by
    exact path from `FRAMEWORK.md § worker-html-*`.
  - **`reference/<name>.md`** holds material the skill reads on
    demand — one mutually-exclusive branch of a flow, a long output
    format, a per-SCM driver. This is what keeps a SKILL.md body
    within its line limit without deleting content. The limits on a
    SKILL.md, a skill description and the consumer `AGENTS.md` block
    are the named values at the top of
    `scripts/lint/lint-context-budgets.sh`, which fails CI over them.

  Two rules bind any `reference/` file, both from the official Agent
  Skills guidance:

  1. **One level deep.** Every reference file links directly from
     SKILL.md and never points at another one. Nested references make
     the agent preview with partial reads and act on incomplete
     instructions.
  2. **A table of contents on anything over ~100 lines**, so a
     partial read still reveals the full scope.

  Point at them with explicit read-intent — *"Read
  `reference/flow-plan-pass.md` and follow it"* — the way
  `skills/ship/SKILL.md` dispatches to its SCM drivers.

## Project Structure

```text
spades/                                       # repo root (this repo)
├── .claude-plugin/
│   └── marketplace.json                      # marketplace entry
├── .github/workflows/lint.yml                # CI lint jobs
└── plugins/
    └── spades/                               # the SPADES plugin
        ├── .claude-plugin/
        │   └── plugin.json                   # plugin manifest
        ├── .codex-plugin/
        │   └── plugin.json                   # the manifest Codex reads
        ├── skills/<name>/
        │   ├── SKILL.md                      # one directory per skill (24 skills)
        │   ├── template.html                 # HTML-mode render target (producing skills)
        │   └── reference/<name>.md           # read on demand; keeps SKILL.md within its line limit
        ├── agents/<name>.md                  # subagent definitions (4 panel reviewers, diff reviewer, researcher)
        ├── pane/                             # display module: shows review text beside the chat in Claude Code
        │   ├── hooks.json                    # what Claude Code loads
        │   ├── register.tsx                  # the module
        │   ├── register.test.tsx             # its tests
        │   └── types/index.d.ts              # the values it keeps
        ├── docs/
        │   ├── FRAMEWORK.md                  # canonical framework reference
        │   ├── EXTENDING-BACKENDS.md         # contract for adding a backend driver
        │   └── EXTENDING-SCM.md              # contract for adding an SCM driver
        ├── examples/                         # worked example Scopes, Plans, Intent + fixture repos
        ├── scripts/lint/                     # CI lint scripts (TypeScript on Node + bash)
        ├── evals/                            # behavioural eval cases + fixture, run by `claude plugin eval`
        ├── tests/fixtures/local-frontmatter/ # planted fixtures for lint self-tests
        ├── .spades/                          # SPADES dogfooding its own loop
        │   ├── version                       # spades_version pin for this repo
        │   ├── config                        # backend + active project
        │   ├── projects/                     # project records
        │   ├── scopes/                       # scope records (S-<slug>.md)
        │   ├── plans/                        # plan records (P-<slug>-<suffix>[-<dep>...].md)
        │   ├── learnings/                    # compounding learnings store
        │   └── reviews/                      # persisted panel-review reports (gitignored)
        ├── ARCHITECTURE.md                   # this project's own architecture
        ├── PATTERNS.md                       # this file
        ├── ANTI-PATTERNS.md                  # this project's own anti-patterns
        ├── INTENT.md                         # this project's durable intent
        ├── AGENTS.md                         # mandatory rules for AI agents (cross-vendor)
        ├── CHANGELOG.md
        └── README.md                         # quick start + philosophy
```

## Data Patterns

- **Markdown + YAML frontmatter.** Skills, examples, and architecture
  docs are all Markdown. Structured metadata lives in flat-key YAML
  frontmatter (no nested structures — see the dependency-free parser
  in `scripts/lint/frontmatter.ts`).
- **Marker blocks** delimit framework-owned regions in consumer
  `AGENTS.md`: `<!-- SPADES-FRAMEWORK-START vX.Y.Z -->` /
  `<!-- SPADES-FRAMEWORK-END -->`. The marker-replace state machine
  inside `skills/setup/SKILL.md` is the single source of truth for
  the rewrite contract.
- **`.spades/version`** is a `key=value` text file, not YAML or JSON
  (the file is tiny and machine-readable as plain text).
- **`.spades/config`** is YAML, with the schema in
  `docs/FRAMEWORK.md` § `.spades/config` schema.
- **IDs are semantic.** See `docs/FRAMEWORK.md` § ID Format.
- **Plugin path references** resolve bundled resources through the
  installed plugin root. Skills read templates and reference files by
  explicit path; the runtime loads bundled agents by name.

## Integration Patterns

- **Backend interface** is documented in `docs/FRAMEWORK.md` § Backend
  Interface. Skills call the documented operations
  (`create_scope`, `record_approval`, etc.); the active backend driver
  (Linear MCP or local FS) implements them. Other MCPs become
  backends by writing a driver — see `docs/EXTENDING-BACKENDS.md`.
- **Explicit backend selection.** `.spades/config` carries an explicit
  `backend:` field set by `/spades:setup`. No auto-probe, no silent
  degradation.
- **No other external services** are wired in by default. Consumer
  projects add their own integrations.

## Deployment Patterns

- **"Deployment" is `/plugin update`.** Claude Code's plugin
  marketplace handles distribution. Release metadata and
  checks follow `AGENTS.md § Versioning`.
- **Versioning** is semver. The plugin's `version` field is the
  source of truth. The AGENTS.md marker block carries the independent
  `agents_version` from `.spades/version` so consumers can identify
  their operating rules.
  Re-running `/spades:setup` after a plugin upgrade re-stamps the
  marker block in place.
- **Breaking changes** to skill contracts or frontmatter schemas must
  bump the major version.

## Approved Libraries

| Purpose       | Library / Tool          | Version | Notes |
|---------------|-------------------------|---------|-------|
| Skill format  | Markdown + YAML frontmatter | n/a | All agent behaviour is written in it |
| Display module | TSX on Claude Code's plugin API | n/a | Lives in `pane/` only. It imports `claude-code`, which Claude Code provides, and nothing else |
| Backend       | Linear (via Linear MCP), local filesystem | n/a | Two drivers in-tree; others via `docs/EXTENDING-BACKENDS.md` |
| CI lints      | TypeScript on Node 22.18+ (built-ins only) + bash | n/a | Lives in `scripts/lint/` only; no skill or agent runs it. Run directly via native type-stripping — no build step, no `package.json` |
| CI runner     | GitHub Actions          | n/a     | For lint validation on every PR |
| Display module checks | `claude plugin validate` and `claude plugin test` (Claude Code) | pinned in `lint.yml` | CI installs it from npm; neither command needs an account |
| Behavioural evals | `claude plugin eval` (Claude Code) + bash + git | n/a | Cases and fixture live in `evals/` only; a maintainer runs them by hand, and no skill or agent reads them |
| Skill scan    | SkillSpector (`skillspector`) | n/a | A maintainer runs it by hand on each skill directory a change edits; nothing in the plugin tree calls it |

No npm / pip / cargo / go modules. No compiled code in the plugin
tree.

## Documentation Patterns

- **Every skill has a SKILL.md.** It defines the workflow and points
  to bundled resources used by that workflow.
- **Each skill owns its templates.** Follow the directory layout in
  Code Patterns above. Editing any bundled template changes its
  owning skill for versioning purposes.
- **The single source of truth** for framework contracts is
  `docs/FRAMEWORK.md`. Skills link to its sections (`§ ID Format`,
  `§ Backend Interface`, `§ Fast-Track Path`) rather than restating.
- **Architecture docs at the plugin root** (`ARCHITECTURE.md`,
  `PATTERNS.md`, `ANTI-PATTERNS.md`, `INTENT.md`) apply to this repo
  itself. Consumer repos get blank templates scaffolded by
  `/spades:setup` and fill them in with their own content.
- **Worked examples** (`examples/example-scope.md`,
  `examples/example-plan.md`, `examples/example-intent.md`) are the
  canonical shape consumers can reference. Keep them in sync with the
  v2 schemas.

## Verification

- **Lint.** `./scripts/lint/run-all.sh`, run from `plugins/spades/` on
  Node 22.18 or later with `jq` and Claude Code installed — exits 0 and
  ends `lint checks passed.`
- **Pane tests.** `claude plugin validate plugins/spades` and `claude
  plugin test plugins/spades`, run from the repository root — both exit
  0, with every test passing. They show what the module does with each
  input; how the pane looks takes a session in a terminal.
- **Evals.** `claude plugin eval plugins/spades --scaffold --no-publish
  --ablation none`, run from the repository root — exits 0, with every
  run of every case passing. `evals/README.md` gives the cost.
- **Skill scan.** `skillspector scan --no-llm
  plugins/spades/skills/<name>/`, run from the repository root for each
  skill directory the change edits — reports no static finding that
  the same scan on `main` lacks.
