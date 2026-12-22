---
id: P-ship-the-review-pane-68SN
id_suffix: 68SN
scope: S-show-review-text-in-the-claude-code-pane
title: "Ship the review pane"
depends_on: []
status: evaluating
delivery: ai
evaluation: hybrid
deliverable_type: code
created: 2026-12-22
updated: 2026-12-22
---

# Ship the review pane

## Technical Approach

A small display module in the plugin gives Claude one tool, `show`, which puts a Markdown file in a pane beside the chat and answers whether the person can see it. Skills write the draft or record to a file, call `show`, and ask their question in the chat. When the tool is missing or answers "Not shown", the skill puts the same text in the chat above the question, so one rule covers every coding tool and window size.

A trial of this tool worked in Claude Code 2.1.356. At 170 columns it answered "Shown" and asked for no permission. At 120 columns, and under `claude -p`, it answered "Not shown" with the reason.

## Risks & Assumptions

This Plan changes the architecture. Approving it approves these five changes:

1. **One display module in the plugin.** `ANTI-PATTERNS.md`, `ARCHITECTURE.md` and `INTENT.md` say SPADES has no runtime and uses TypeScript for CI only. They will allow this module and nothing else.
2. **No permission prompt for `show`.** `ARCHITECTURE.md` says SPADES does not grant itself permissions. The module will approve its own `show` tool, which only displays Markdown files to the person. A deny or ask rule in the person's settings still wins.
3. **A Codex manifest,** `.codex-plugin/plugin.json`. Without it, Codex shows every user a warning that it cannot read the pane's hook file. It becomes a fifth place that holds the plugin version.
4. **A new CI job** that installs a pinned Claude Code from npm and runs the module's checks. It needs no login. `REVIEW.md` reserves workflow changes for a person to sign off.
5. **`PATTERNS.md`** gains the module's folder, its test command and the Codex manifest.

Other risks:

- Mods are new and may change. If the module stops loading, `show` disappears and skills use the chat.
- The pane opens by itself only in windows of 144 columns or more, or 110 once the person has opened it before. Below that the text goes in the chat.
- Claude Code 2.1.280 installs a plugin with this module without error. Whether every version between that and 2.1.337 stays quiet is untested.
- The evals run on the maintainer's own Claude usage, at about $4.40 a run by API prices.

## Prior Learnings Considered

- *Text one agent writes for others to read needs its trust rule planned for every reader, in one place they all load* (`2026-12-18-agent-written-text-needs-its-trust-rule-for-every-reader.md`) — The pane shows files to the person only. Claude receives the comments the person typed, and quoted text is marked as a quote from the file.
  Match reason: tags matched [skills]
- *A byte-for-byte comparison proves moved text survived, and says nothing about a rewritten summary or about where pointers now lead* (`2026-12-18-byte-comparison-misses-conditions-and-pointers.md`) — Task 5 checks every pointer to the pane rule after the wording changes, and re-reads each skill in full.
  Match reason: tags matched [skills, agents-md]
- *The plugin eval harness loads no project instructions from a fixture, so evals test skills and agents on their own* (`2026-12-18-eval-harness-loads-no-fixture-instructions.md`) — Evals have no screen, so they cover the chat fallback only. Live sessions cover the pane.
  Match reason: tags matched [agents-md]

## Tasks

### Task 1: The display module
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Description:** `show` takes a Markdown file's path, puts it in the pane and answers `Shown` or `Not shown` with the reason. The person can scroll, switch between the last five files, select text, comment, send the comments to Claude, and reopen the pane with `/pane`. A file already in the pane refreshes when Claude edits it. While a question waits, the pane says to answer in the chat. The module does nothing in a repository without SPADES.
- **Approach:** Start from this session's prototype. The Scope fixes the limits: it reads and draws only, with no file writes, processes, network, dependencies or build step. Only `show` opens the pane, because `docs/FRAMEWORK.md § Review-page ownership` gives the page to the active task.
- **Tests:** The module's own tests cover each behaviour above, the "Not shown" answer, a file that is missing or is not Markdown, a deny rule on `show`, and a repository without SPADES. `claude plugin validate` and `claude plugin test` pass.

### Task 2: Packaging for Claude Code and Codex
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** 1
- **Description:** One install gives Claude Code the pane and leaves Codex as it is today. `.spades/.tmp/` is git-ignored in this repository, so drafts never show up as changes.
- **Approach:** `.claude-plugin/plugin.json` names the module's hook file, and `.codex-plugin/plugin.json` leaves it out. Tests in this session showed that Codex warns about the hook file wherever it sits unless it has its own manifest.
- **Tests:** A clean Codex install lists all 24 skills with no warning. A clean install in the current Claude Code and in 2.1.280 lists the plugin as enabled with no error.

### Task 3: CI checks for the module
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** 1, 2
- **Description:** CI fails when the module does anything but read and draw, when code appears elsewhere in the plugin, or when the Codex manifest's version differs from the other four.
- **Approach:** A new lint in `scripts/lint/` holds the list of calls the module may make, with planted good and bad examples as the other lints have. A separate job runs the module's tests on a pinned Claude Code version.
- **Tests:** The lint passes on the module and fails on each planted breach: a file write, a process, a network call, an added dependency, a stray code file and a wrong version. **Lint** (`PATTERNS.md § Verification`) passes.

### Task 4: The pane rule in the framework
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** 1
- **Description:** `docs/FRAMEWORK.md § CLI review pane` says once how CLI mode shows long text: write the file, call `show`, ask in the chat, and use the chat when it is not shown. Drafts go in `.spades/.tmp/`. Status, list and the Leads board use the same rule. HTML mode stays word for word as it is.
- **Approach:** Keep the section's name, so the 17 skills that point to it still land. Delete the preview, paging and page-size rules rather than adding exceptions, as the repo-root `AGENTS.md § Writing skills and agent docs` asks.
- **Tests:** No mention of option previews or paging remains in `docs/`. The HTML sections are unchanged in the diff. The page-ownership rules still name one file for each step.

### Task 5: The skills
- **Posture:** iterate
- **Effort:** moderate
- **Depends on:** 4
- **Description:** Every skill that shows a record in CLI mode names what it shows and when, and leaves how to the framework. That is the 17 skills that use the pane today, plus status, list and leads. Questions stay in the chat in at most two short sentences.
- **Approach:** Open for wording. Descriptions and file lengths stay within the limits CI checks.
- **Tests:** **Lint** passes. A search finds no skill that puts text "on" a question or in a preview. **Skill scan** runs on each edited skill on `main` and on the branch, with no higher score or new finding.

### Task 6: The project documents
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** 1, 2, 3
- **Description:** `INTENT.md`, `ARCHITECTURE.md`, `ANTI-PATTERNS.md`, `PATTERNS.md`, both READMEs and the plugin descriptions allow the one module and say what it may do. The README tells people how to see the pane: the fullscreen layout, the window width, and `/pane`.
- **Approach:** Rewrite each rule so it is right as it stands, with no exception added underneath.
- **Tests:** A search for "runtime", "TypeScript" and "Pure Markdown" finds no line that disagrees with the module. **Lint** passes.

### Task 7: Prove it and prepare the release
- **Posture:** discover-first
- **Effort:** moderate
- **Depends on:** 5, 6
- **Description:** The PR carries a table with one checked result for each kind of content, both SkillSpector results, both eval results, and the version bumps the release gate asks for.
- **Approach:** The pane checks drive real sessions on the small Haiku model. The eval suite gains one case for the chat fallback.
- **Tests:** Live sessions show each kind of content in the Scope's first criterion. One `/spades:scope` run goes from draft to answer with the pane, one without it, and one in a narrow window. One session sends a comment. **Evals** pass before and after.

## Delivery Sequence

1. Task 1
2. Tasks 2 and 4 (parallel, both need Task 1)
3. Tasks 3 and 5 (parallel; 3 needs Task 2, 5 needs Task 4)
4. Task 6
5. Task 7

## Testing & Verification

- **Lint**, **Evals** and **Skill scan** from `PATTERNS.md § Verification`, with Evals and Skill scan on `main` and on the branch.
- The module's own tests, and live sessions for what those tests cannot show.
- **Hard cases:** Task 1, because it approves its own tool and stays loaded in every session, and Task 4, because 20 skills rely on it. A fresh-context review checks both.
- **Yours before it ships, in one sitting:** look at the pane in your own terminal, and sign off the CI workflow change.
- Shipped means the PR is merged and the plugin update brings the pane to Claude Code with no warning in Codex.

## Audit Trail

- 2026-12-22: Loop — paused at stage 2: the Plan changes the architecture (display module, self-approved show tool, Codex manifest, CI job, PATTERNS.md); checks 2–6 pass, waiting for the human to accept.
- 2026-12-22: Approved by human — routing: ai. Notes: architecture change accepted: one display module in the plugin that only reads and draws; the module approves its own show tool, with the person's deny and ask rules still winning; .codex-plugin/plugin.json; a CI job that installs Claude Code; PATTERNS.md additions.
- 2026-12-22: Deliver phase started — routing: ai, branch: feat/show-review-text-in-the-claude-code-pane.
- 2026-12-22: Deliver phase complete — routing: ai. Tasks completed: 7. Commits: 6de2e2e, b4c7b2f, f38913f, f75bd26, 3a0f7cc, 2f5d641.
- 2026-12-22: Plan ready for evaluation — routing: ai.
- 2026-12-22: Evaluation started — routing: hybrid.
- 2026-12-22: Verification plan agreed:
    - C1: AI (one live Claude Code session per kind of content, each skill run in a copy of the eval fixture with this branch's plugin) — pending
    - C2: AI (search of `skills/` and `docs/` for option previews and pasted text; live `/spades:scope` at 170 columns) — pending
    - C3: AI (live `/spades:approve` at 100 columns; Evals case `approve-puts-plan-in-chat-without-pane`; `claude -p`; install on Claude Code 2.1.280; Codex plugin listing) — pending
    - C4: AI (Pane tests; one live session that selects text and sends a comment) — pending
    - C5: AI (Lint, `lint-pane.sh` with its self-test; read the project documents) — pending
    - C6: AI (Skill scan on every skill, `main` and branch) — pending
    - C7: AI (Evals on `45c1b19` and on the branch; release gate) — pending
    - Q : AI (Lint and Pane tests) — pending
    - QR: AI (`review-diff`, 5868355..HEAD) — pending
    - QS: AI (`review-diff` security mode, 5868355..HEAD) — pending
    - QL: Human (look at the pane in their own terminal) — pending
    - QH: Human (sign off `.github/workflows/lint.yml` and the self-approved `show` tool in `pane/register.tsx`, per `REVIEW.md § Human Sign-off`) — pending
- 2026-12-22: Verification plan APPROVED by AI (/spades:loop).
