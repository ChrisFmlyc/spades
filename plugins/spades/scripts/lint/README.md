# SPADES Lint

Small lints that guard the framework's shape. CI runs them on every PR;
run them locally before pushing with:

```bash
./scripts/lint/run-all.sh
```

## What each check does

| Script                          | What it guards |
|---------------------------------|----------------|
| `lint-skill-frontmatter.sh`     | Every `skills/*/SKILL.md` parses and carries `name`, `description`, and a plain `X.Y.Z` `version`, and holds no bare `$<digit>`: Claude Code replaces `$0`, `$1`, `$2` and so on with the invocation's arguments, so a skill writes `${1}` in shell and `$(1)` in awk. |
| `lint-agents.sh`                | Every `agents/*.md` parses and carries `name`, `description`, `model`, `tools`, `persona`, `focus`. Skips cleanly if the directory is absent. |
| `lint-examples.sh`              | `examples/example-scope.md` and `examples/example-plan.md` conform to the v2 Scope and Plan schemas; `examples/example-intent.md` has the six locked INTENT sections + `last_reviewed:`; the local-mode fixture's scopes/plans conform. |
| `lint-learnings.sh`             | `.spades/learnings/*.md` carry the required learning frontmatter (`title`, `area`, `tags`, `created`, `status`, `public_safe`); `area` is one of `scope|plan|approve|deliver|evaluate|ship|other`; `created` is `YYYY-MM-DD`. Warns on active entries older than 180 days. |
| `lint-local-frontmatter.sh`     | `.spades/projects/*.md`, `.spades/scopes/S-*.md`, and `.spades/plans/P-*.md` are schema-valid — hard-fails on invalid IDs, invalid enum values, missing required fields, or a Scope branch name that `/repo:branch` does not allow. Validates optional Project lead strings and the paired Linear user UUID. Self-tests cover legacy/local/Linear Projects, invalid lead fields, good/bad scopes and plans, and a shipping plan. |
| `lint-context-budgets.sh`       | Every `skills/*/SKILL.md`, every skill `description` and the consumer `AGENTS.md` block in `skills/setup/reference/agents-md-block.md` is within its size limit, and every file under a skill's `reference/` is linked from that skill's `SKILL.md`. The limits are the named values at the top of the script. Self-tests run planted plugin trees from `tests/fixtures/context-budgets/`. |
| `lint-pane.sh`                  | The display module in `pane/` calls, hooks and registers exactly what the script lists, by Claude Code's own report of it (`claude plugin validate --json`), and imports nothing else. `pane/` holds only its named files, `plugin.json` loads no other hooks and sets no other key, and no other code ships in the plugin. Self-tests plant one breach at a time in a copy of the module. Needs `claude` and `jq`. |
| `lint-plugin-version.sh`        | The plugin version is the same `X.Y.Z` in all five places `AGENTS.md` § Versioning lists. Self-tests change one place at a time in a copy. |
| `../test/scm-snippets.sh`       | Every shell snippet the docs tag `<!-- scm-test: <name> -->` (in `docs/FRAMEWORK.md`, `skills/loop/SKILL.md`, `skills/loop/reference/finish-checks.md` and `skills/loop/reference/merge.md`) runs against recorded `gh`, `glab` and `git` output from `tests/fixtures/scm/`, offline, and must print the case's `expected` output. Covers GitHub and GitLab review state, thread sweeps with listed and unlisted bots, merge readiness, failed and misconfigured pipelines, FINISHED checks, deploy status, and push rejections (push rules, SAML SSO, protected branches, push protection). Every tag needs a case. Needs `jq`. |

## Dependencies

- `bash`
- `node` (**22.18+**, or 23.6+; only used by `frontmatter.ts`, built-ins
  only — no `package.json`, no `node_modules`, by design)
- `awk`, `grep`, `diff` (POSIX; any modern shell has these)
- `jq` (for `scm-snippets.sh` and `lint-pane.sh`; preinstalled on GitHub's
  Ubuntu runners)
- `claude`, Claude Code's command (only for `lint-pane.sh`, which needs no
  account; CI pins its release via `CLAUDE_CODE_VERSION`)

`frontmatter.ts` runs **directly**, with no build step:

```bash
node scripts/lint/frontmatter.ts <file> --require name,description,version
```

Node 22.18+ strips TypeScript types natively, so there is no
transpiler, no `tsconfig.json`, and no compiled output in the tree.
Older unsupported Node versions cannot parse the file directly.
CI pins it via `NODE_VERSION` in `.github/workflows/lint.yml`.

Because Node *strips* types rather than compiling them, lint sources
must stay within **erasable** TypeScript syntax: annotations,
interfaces, type aliases, generics, and `as` casts are fine; `enum`,
`namespace`, and parameter properties are not.

No npm install, no external YAML libraries. If a future check needs
more than flat-key frontmatter, simplify the schema.

## Running a single check

```bash
./scripts/lint/lint-skill-frontmatter.sh
./scripts/lint/lint-agents.sh
./scripts/lint/lint-examples.sh
./scripts/lint/lint-learnings.sh
./scripts/lint/lint-local-frontmatter.sh
./scripts/lint/lint-context-budgets.sh
./scripts/lint/lint-pane.sh
./scripts/lint/lint-plugin-version.sh
```

Each script exits 0 on success and non-zero with a clear failure line on
error. `run-all.sh` is a thin wrapper that runs them all and aggregates
exit status.

## Adding a new check

1. Drop a `lint-<name>.sh` in this directory.
2. Make it executable (`chmod +x`).
3. Add it to the `scripts` array in `run-all.sh`.
4. Add a matching job in `.github/workflows/lint.yml`.
5. Document it in the table above.

Keep each lint small and focused. A lint that covers two orthogonal
concerns is two lints.
