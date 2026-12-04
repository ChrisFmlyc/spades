---
name: setup
description: Configures SPADES in a repository by choosing the backend, review format, SCM (local git, GitHub or GitLab), an optional review tool and security tool, and the active project, writing .spades/config, and scaffolding agent rules and project documents. Checks that the `repo` plugin and the chosen SCM's CLI (`gh` or `glab`) are installed and authenticated, and with the Linear backend can register the Linear MCP server. Works in a branch worktree from /repo:newbranch, and in a directory that is not a git repo first runs /repo:init, which creates one and can push it to a remote. With the Linear backend it creates or binds a Linear Project and, on a backend switch, can copy projects, Scopes and Plans between local files and Linear. Use for initial setup, reconfiguration or a scaffolding refresh, including "set up SPADES", "configure SPADES", "initialise SPADES", or "I want to use SPADES in this repo". Preserves existing content on re-runs.
version: 4.17.0
---

# /spades:setup

Configure SPADES in this repository. Every other skill assumes setup
has run and `.spades/config` exists.

Setup invokes `/repo:init` for a missing git repo (Pre-Flight 2) and
`/spades:newproject` for a missing project after writing the config
(Step 10), following `docs/FRAMEWORK.md § Bootstrap Order`.

Steps 1 to 6 each record one choice, asked on every run; the
recorded value is the human's answer to it, even when
the repo or the current config makes it look obvious. Steps 2 to 5
are a menu: each is one pick, made on its own, so every review host
takes any review tool with any security tool.

| Step | Pick one | Asked |
|---|---|---|
| 2 — Review format | HTML or CLI | Always |
| 3 — SCM | Local git, GitHub or GitLab | Always |
| 4 — Review tool | CodeRabbit, Greptile, GitLab Duo, another bot, or none | With GitHub or GitLab |
| 5 — Security tool | Wiz Code, another scanner, or none | With GitHub or GitLab |

Re-runs show the current value as context above each prompt. Step 7
diffs old against new and confirms before any write; Step 8 offers
migration on a backend switch.
Human-written content survives every re-run: Scope, Plan, and
learning files stay, and the `AGENTS.md` marker block is replaced in
place with everything outside it untouched.

Read `docs/FRAMEWORK.md` § Hierarchy, § .spades/ Local Layout,
§ Bootstrap Order, and § Output Format before running.

## Self-init guard

In the SPADES framework repo itself (`.claude-plugin/plugin.json` has
`name: spades`, or `plugins/spades/` exists at the root), setup runs
only on an explicit request to *"set up the dogfood project"*. Any
other request there aborts: *"This is the SPADES framework's own
repository. Setup is for consumer repos that use SPADES."*

## Pre-Flight

### 1. The `repo` plugin

SPADES defers git operations to `/repo:init`, `/repo:branch`, and
`/repo:newbranch`:

```bash
[ -d "$HOME/.claude/plugins/cache/ai-skills/repo" ] && echo found || echo missing
```

`missing` → show the install block and re-probe once the human has
installed it:

```
/plugin marketplace add ChrisFmlyc/ai-skills
/plugin install repo@ai-skills
```

### 2. Git repo

```bash
git rev-parse --git-dir >/dev/null 2>&1 && echo found || echo missing
```

`found` → continue. `missing` → announce *"No git repo here — I'll
initialise one via `/repo:init`, then continue setup."* and run
`/repo:init` inline. It initialises git, writes a placeholder README,
wires `origin`, pushes `main`, and asks its own questions.

Re-probe after `/repo:init` returns. Still `missing` (cancelled or
failed) → abort: *"No git repo was initialised, so there's nothing to
configure yet. Re-run `/spades:setup` once you're ready; it will
initialise one via `/repo:init`."*

### 2.5. Setup worktree

Before writing configuration or scaffolds, invoke `/repo:newbranch` for
setup work (or resume the already-established worktree for this same run).
Use its returned directory for every following step and delegated writer.
Default-branch cleanliness and remote updates belong to that skill.

### 3. Existing config

```bash
[ -f .spades/config ] && echo present || echo missing
```

`missing` → fresh install; Steps 7 and 8 are skipped. `present` →
capture `current_backend`, `current_scm`, `current_project`,
`current_linear_team` / `current_linear_project`,
`current_github_remote` / `current_gitlab_remote`, the `gitlab:` block's
`host`, `project` and `review_bots`,
`current_review_format` (default `cli`), `current_review_tool`,
`current_security_tool`, and `current_leads` (default `on`).

Where the config has no `review_tool:` field, the current review tool
is every `gitlab.review_bots` entry of a kind other than `wiz`; where
it has no `security_tool:` field, the current security tool is every
`wiz` entry. Each entry shows as `<username> (<kind>)`, and a tool
with no entry is `none`.

## Step 1 — Backend

With a current value, print *"Currently configured: `backend:
<value>`. The choice below replaces it — re-pick or switch."* The
recommended option is never "keep current". Ask:

- **Linear** — artefacts mirrored to Linear Issues (Project, parent
  Issue, sub-issues); requires the Linear MCP.
- **Local** — artefacts live only as Markdown under `.spades/`.

Both keep the local files canonical; Linear adds a mirror.

**Linear chosen** → probe the Linear MCP (list teams). A failed
probe (no MCP tool, 401/403, connection refused) walks the human
through the install:

```bash
claude mcp add --transport http linear https://mcp.linear.app/mcp
```

Scopes: default local (this project — recommended for a first run),
`--scope user`, or `--scope project` (a committed `.mcp.json`). Then
`/mcp` inside Claude Code → Linear → OAuth in the browser. Verify
with `claude mcp list` and `/mcp` (Linear connected, ~25 tools), and
re-run `/spades:setup`.

With teams listed: ask for the team with the picker of
`docs/FRAMEWORK.md § Target Resolution` step 3, then for the Linear
Project (up to three existing ones plus **Create new Linear Project**;
a typed name is matched against the team's Projects as in step 4, so
the human confirms one Project before its ID is recorded).
Record `team_id`, and the chosen Project's ID as `project_id` or, for
*Create new*, set `create_linear_project`: Step 8's migration creates
that Linear Project when it binds Step 6's existing project, and
Step 10 creates it otherwise. Step 6 pairs it with the active project.

## Step 2 — Review format

Ask: *How should SPADES present reviews and
artefacts?*

- **HTML** *(Recommended)* — every producing skill writes its `.md`
  and additionally an `.html` companion rendered from the bundled
  template; review happens on the rendered page in the browser.
- **CLI** — the `.md` only; review happens in the CLI review pane
  (`docs/FRAMEWORK.md § CLI review pane`).

Recorded as `review_format:`. The choice changes the presentation
surface only; every flow, prompt, and decision is the same.

## Step 3 — SCM

Same "currently configured" preamble on re-run. An SCM's remote is
the one configured for it (`github.remote` for GitHub, `gitlab.remote`
for GitLab), else `origin`, else the sole remote. The current SCM's
remote (on a fresh install, `origin` or the sole remote) marks one
option *(Recommended)* by its URL: a `github.com` host recommends
GitHub, a host containing `gitlab` recommends GitLab, and no remote
recommends Local git; any other host marks none. Ask:

- **Local git** — commits to local git; with a remote,
  `/spades:ship` pushes and records the commit. Single-phase ship.
- **GitHub** — work flows through pull requests; `/spades:ship` opens
  the PR, `/spades:close` finalises after the merge, and Leads are filed
  as GitHub issues. Requires `gh` installed and authenticated.
- **GitLab** — the same flow through merge requests on gitlab.com or a
  self-managed instance, with Leads filed as GitLab issues. Requires
  `glab` installed and authenticated.

Other SCMs follow `docs/EXTENDING-SCM.md`. GitHub records its remote
as `github.remote`, GitLab as `gitlab.remote`.

**GitHub chosen** → probe `gh auth status`. Unauthenticated →
install (`brew install gh`; `winget install --id GitHub.cli`; the
apt/dnf steps at <https://cli.github.com/manual/installation>), then
`gh auth login` (HTTPS or SSH to match the remote), verify
`gh auth status` shows the `repo` scope, and re-run `/spades:setup`.

**GitLab chosen** → **read
[`reference/gitlab.md`](reference/gitlab.md) and follow §§ 1–4.** They
return `gitlab.host` and `gitlab.project` for Step 9.

## Step 4 — Review tool

The review tool is the bot that reviews the code of each pull or
merge request. Same "currently configured" preamble on re-run. Ask:
*Which bot reviews this repository's pull requests?*

| Choice | `review_tool:` | Offered with |
|---|---|---|
| **CodeRabbit** | `coderabbit` | GitHub, GitLab |
| **Greptile** | `greptile` | GitHub, GitLab |
| **GitLab Duo** | `duo` | GitLab |
| A bot typed under *Other* | `other` | GitHub, GitLab |
| **None** — no bot reviews the code | `none` | GitHub, GitLab |

With `scm: local-git` there is no review request for a bot to review,
so this step puts no question: it records `none` and says so in one
line.

With `scm: gitlab` and a bot chosen, follow
[`reference/gitlab.md`](reference/gitlab.md) § 5 for its account. It
returns the bot's `gitlab.review_bots` entry for Step 9.

`/codereview:loop` drives the chosen bot's findings
(`docs/FRAMEWORK.md § Review tool and security tool`).

## Step 5 — Security tool

The security tool is the scanner that checks each pull or merge
request for vulnerabilities, secrets and misconfiguration. It works
beside the review tool, and a repository commonly runs one of each.
Same "currently configured" preamble on re-run. Ask: *Which security
scanner checks this repository's pull requests?*

| Choice | `security_tool:` | Offered with |
|---|---|---|
| **Wiz Code** | `wiz` | GitHub, GitLab |
| A scanner typed under *Other* | `other` | GitHub, GitLab |
| **None** — no scanner checks them | `none` | GitHub, GitLab |

With `scm: local-git` there is no review request for a scanner to
check, so this step puts no question: it records `none` and says so in
one line.

With `scm: gitlab`, follow
[`reference/gitlab.md`](reference/gitlab.md) § 5 for a chosen
scanner's account and for each account the config already lists. It
returns the `gitlab.review_bots` list for Step 9.

## Step 6 — Active project

Ask, offering up to three existing
`.spades/projects/<slug>.md` records, most recently updated first,
plus **Create a new project** (a typed slug selects any other);
with no records, only the latter. Record the intent and write
nothing yet:

- **Existing project** → `new_project: <slug>`; clear
  `create_new_project`.
- **Create a new project** → set `create_new_project` and keep
  `new_project` unset. The project is created at Step 10, after
  the config is written, so `/spades:newproject`'s precondition
  holds.

With `backend: linear`, the active project's `linear_project_id` and
the config's `linear.project_id` are the same Linear Project. A new
project gets Step 1's Linear Project at Step 10. For an existing
record, its `linear_project_id` decides:

- **Step 1's Project, or none** → Step 1's answer stands; Step 8's
  migration or Step 10 writes it to a record without one.
- **Another Project** (any, when Step 1 chose *Create new*) → ask:
  **Use `<its Linear Project>`** *(Recommended)* — the Project its
  Scopes mirror to; record its ID as `project_id`, keep Step 1's team
  when the Project is on it and otherwise record the Project's team as
  `team_id` (with Step 1's team picker when it is on several), and
  clear `create_linear_project` / **Choose another project** — ask
  this step again.

## Step 7 — Diff and confirm

- **Fresh install** → Step 9.
- **Nothing changed** → *"Nothing changed — backend, review format,
  SCM, review tool, security tool and active project all match.
  Refresh the scaffolding (marker block re-stamp, doc scaffold
  prompts)?"*
  Ask: **Yes, refresh** / **Cancel — exit without
  writes**.
- **Something changed** → show the diff and confirm:

```
Detected pre-existing SPADES config. Confirm these changes
before any writes happen:

  Backend:        <current_backend>  →  <new_backend>
  Review format:  cli                (unchanged)
  SCM:            <current_scm>      →  <new_scm>
  Review tool:    none               →  coderabbit
  Security tool:  none               →  wiz
  Active project: <current_project>  (unchanged)
  Linear team:    (unset)            →  <new_linear_team>      # backend: linear
  Linear project: (unset)            →  <new_linear_project>   # backend: linear
  GitHub remote:  origin             (unchanged)               # scm: github
  GitLab remote:  origin             (unchanged)               # scm: gitlab
  GitLab project: gitlab.com/acme/app  (unchanged)             # scm: gitlab
  Bot accounts:   (none)             →  acme-coderabbit (coderabbit), acme-wiz (wiz)   # scm: gitlab

.spades/config and the AGENTS.md marker block will be updated.
Existing scopes, plans, and learnings on disk are never deleted
by this skill.
```

List only fields present in either config. With
`create_new_project`, the project line reads `<current_project> →
(new project, created after config is written)`, and with
`create_linear_project` the Linear project line reads
`<current_linear_project> → (new Linear Project, created once the
changes are applied)`. Each account the human removed at
`reference/gitlab.md § 5` has a line of its own below `Bot accounts:`,
reading `Removing bot:   <username> (<kind>) — /spades:loop pauses on
its threads`.
Ask: **Apply changes** (→ Step 8 when the backend
changed, else Step 9) / **Cancel — exit without writes**.

## Step 8 — Backend-switch migration

Fires only when `current_backend != new_backend`. **Read
[`reference/backend-migration.md`](reference/backend-migration.md)
and follow it.** It owns both directions and their error handling.
Continue to Step 9 after completion or Skip; cancelling the backend switch
returns to Step 1.

## Step 9 — Write `.spades/config`

```yaml
backend: linear            # or: local
project: <project-slug>
review_format: html        # or: cli
scm: github                # or: gitlab, local-git
review_tool: coderabbit    # or: greptile, duo, other, none
security_tool: wiz         # or: other, none
leads: on                  # or: off — a kill switch; Leads mirror to Linear per backend: and to GitHub or GitLab issues per scm:
linear:                    # backend: linear
  team_id: <uuid>
  project_id: <uuid>
github:                    # scm: github
  remote: origin
gitlab:                    # scm: gitlab
  remote: origin
  host: gitlab.com          # the remote's host
  project: acme/app         # the project path on that host
  review_bots:              # the list reference/gitlab.md § 5 returns; [] when it has no entry
    - username: acme-coderabbit
      kind: coderabbit      # or: greptile, duo, generic
    - username: acme-wiz
      kind: wiz             # or: generic
```

With `backend: linear`, `project:`, `linear.team_id` and
`linear.project_id` are written together, once the project's Linear
binding is in place: the active project, its Linear Project, and a
team that Linear Project is on. `team_id` stands alone only in a
config with no `project_id`.

An existing project is written here when it is ready: with `backend:
local`, its slug; with `backend: linear`, a record with a
`linear_project_id`, as its slug, the recorded `team_id` and the
recorded `project_id`. Step 10 writes a new project
(`create_new_project`) once it exists and, with `backend: linear`, an
existing record without `linear_project_id` once it is bound. Until
then a **fresh install** and a **switch to `backend: linear`** write
`project:` unset (and, for Linear, Step 1's `team_id` alone), and any
other **re-run** keeps the existing `project:`, `linear.team_id` and
`linear.project_id`, writing Step 1's `team_id` only when there is no
`project_id` to keep.

## Step 10 — Create or bind the project

Runs with `create_new_project`, or with `backend: linear` when Step
6's existing record has no `linear_project_id`.

**A new project** → invoke `/spades:newproject` inline as a
sub-routine, passing Step 6's decision to make it the active project
and, with `backend: linear`, Step 1's `team_id` and, when recorded,
its `project_id` as the Linear Project to bind. It gathers title,
description, repos, and owners, writes `.spades/projects/<slug>.md`,
binds that Linear Project or creates one on that team through its
fan-out, and sets `project:` (and `linear.team_id` with
`linear.project_id`) in `.spades/config`. Setup resumes with
`project:` populated.

**An existing record without `linear_project_id`** → bind it to Step
1's Linear Project: with `create_linear_project`, first create that
Project on `team_id` with the record's title and description through
the Linear MCP and record its ID as `project_id`. Write `project_id`
to the record as `linear_project_id`, set its `updated:` to today,
append `- YYYY-MM-DD: Bound to Linear Project <project_id>.` to its
Audit Trail, and then write `project: <slug>`, `linear.team_id` and
`linear.project_id` to `.spades/config`.

If creation fails, the human cancels, or the project's Linear binding
is pending or failed (`/spades:newproject` then leaves a new project
created but not active, per its Step 4), the config keeps what Step 9
wrote: no active project after a fresh install or a switch to
`backend: linear`, and the prior project with its Linear pair after
any other re-run. Report that state, with the chosen project not
active, and finish the remaining scaffolding. Point to `/spades:setup`
to retry, choosing that project again at Step 6: for a new project,
the record `/spades:newproject` wrote, or **Create a new project** when
it wrote none.

## Step 11 — Write `.spades/version`

From `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json` (`version`)
and `${CLAUDE_PLUGIN_ROOT}/.spades/version` (`agents_version`):

```
spades_version=<plugin-version>
agents_version=<agents-version>
```

Overwrite is fine.

## Step 12 — Scaffold `.spades/`

Create when missing, empty: `projects/`, `objectives/`, `scopes/`,
`plans/`, `quick/`, `learnings/`, `reviews/`, `leads/`.

## Step 13 — Ignore transient scratch

`.spades/.tmp/` holds regenerated HTML for `/spades:status`,
`/spades:list`, `/spades:leads`, and the doc skills' previews.
Idempotently:

1. No `.gitignore` → create it with the one line `.spades/.tmp/`.
2. Already lists `.spades/.tmp` (with or without the slash) → done.
3. Otherwise append:

   ```
   # SPADES transient HTML scratch — regenerated on every status/list/intent run
   .spades/.tmp/
   ```

The rest of `.gitignore` is left as it is.

## Step 14 — `AGENTS.md` marker block

Create `AGENTS.md` with `# AGENTS.md` and a blank line when it
doesn't exist. Insert or replace the block between the markers,
stamped with the **AGENTS.md version** (`agents_version`), so the
marker reads stale only when the rules themselves changed:

```markdown
<!-- SPADES-FRAMEWORK-START v<agents-version> -->
…
<!-- SPADES-FRAMEWORK-END -->
```

Markers present (any version) → replace in place; absent → append.
Content outside the markers is untouched. **Read
[`reference/agents-md-block.md`](reference/agents-md-block.md) and
write its fenced content verbatim** between the markers.

## Step 15 — Project documentation

Five durable docs at the repo root, each owned by a facilitator
skill:

| File | Skill | Owns |
|---|---|---|
| `INTENT.md` | `/spades:intent` | Why the project exists, for whom, success, non-goals |
| `ARCHITECTURE.md` | `/spades:architecture` | How the system is built |
| `PATTERNS.md` | `/spades:patterns` | Approved conventions |
| `ANTI-PATTERNS.md` | `/spades:anti-patterns` | Explicit prohibitions |
| `REVIEW.md` | `/spades:review-rules` | How a code change is reviewed: what blocks, what is noise, where a person signs off |

For each, in that order:

1. **Detect** — *Missing*; *Scaffolded but unfilled* (two or more
   `<!-- Describe … -->` / `<!-- List … -->` placeholders);
   *Complete*. `REVIEW.md` is *Missing* or *Complete*: its scaffold
   carries working defaults.
2. **Complete** → print `✓ INTENT.md complete (last reviewed
   YYYY-MM-DD).` and move on.
3. **Otherwise ask**: **Scaffold the template** *(recommended on a
   first run)* — write the facilitator's inline template verbatim
   with `last_reviewed: <today>`; / **Skip** — write nothing. For
   `REVIEW.md` the template is the SPADES default review rules, in
   force from the first review.

The facilitator skills fill or tune the content later, when the human
runs them; Step 16 lists them as next steps.

## Step 16 — Confirm

`→` for re-run transitions, `(unchanged)` where nothing moved, `✓`
done, `○` skipped, `✗` failed. Fresh installs show chosen values
without transitions.

```
✓ Backend:        local → linear   (team: <name>, project: <name>)
✓ Review format:  html
✓ SCM:            github           (unchanged)
✓ Review tool:    coderabbit
✓ Security tool:  wiz
✓ Active project: spades-framework (unchanged)
✓ Migrated:       1 project, 3 scopes, 11 plans → Linear      # Step 8 walked
                  (4 learnings stayed local by design)
✓ Config:         .spades/config
✓ Version:        plugin <plugin-version>, rules <agents-version>
✓ Updated:        AGENTS.md (marker block re-stamped v2.0.0 → v<agents-version>)
✓ Created:        ARCHITECTURE.md, PATTERNS.md, ANTI-PATTERNS.md, REVIEW.md  (templates)
○ Skipped:        INTENT.md (run /spades:intent to scaffold)

Next steps:
  /spades:intent           — fill INTENT.md with real content
  /spades:architecture     — fill ARCHITECTURE.md
  /spades:patterns         — fill PATTERNS.md
  /spades:anti-patterns    — fill ANTI-PATTERNS.md
  /spades:review-rules     — tune REVIEW.md's default review rules
  /spades:scope <title>    — start a new Scope
```

A skipped migration reads `○ Migration: skipped — local artefacts
stay on disk; new Linear-side work starts empty.`

When Step 10 leaves the chosen project inactive, its line names the
project the config keeps (`none`, or the prior one marked
`(unchanged)`) and, in brackets, the chosen project's state and Step
10's retry: `✗ Active project: none   (<slug> created, Linear binding
failed — re-run /spades:setup and choose <slug>)`.

## Why `AGENTS.md`

`AGENTS.md` is the cross-agent convention honoured by Claude Code,
Cursor, Codex, Aider, and most agentic tools. A consumer repo gets
one operating-rules file every agent reads, and it is the only
agent file SPADES maintains.
