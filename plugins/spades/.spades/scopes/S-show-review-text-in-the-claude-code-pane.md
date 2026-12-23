---
id: S-show-review-text-in-the-claude-code-pane
title: "Show review text in the Claude Code pane"
project: spades-framework
status: done
branch: feat/show-review-text-in-the-claude-code-pane
base_commit: 58683550ab923d4a6096c8ed6a4877a2d0502dff
type: feature
priority: high
origin: ad-hoc
created: 2026-12-22
updated: 2026-12-23
---

# Show review text in the Claude Code pane

## Statement of Intent

In CLI mode, everything SPADES would otherwise put on an HTML page shows in a pane beside the chat, and its questions stay in the chat. This replaces the preview box beside each question, which Claude Code removed from the terminal in 2.1.339, so people can read what they are approving again.

## Acceptance Criteria

- [ ] With `review_format: cli` in Claude Code, the pane shows the same content the HTML page would, for each of these: Scope, Plan, verification plan, evaluation report, review report, learning, Objective, Project, the five project documents, status, list and the Leads board. Approve, Ship and Close show the record they act on. All other long text shows there too, such as a research report, a single Lead, Approve's checklist and the CodeRabbit file. Decided by a table in the PR with one checked result per kind.
- [ ] Every decision is still asked in the chat with the question tool, in at most two short sentences. No skill pastes the text into the chat while the pane shows it, and nothing in the skills or `docs/FRAMEWORK.md` relies on option previews. Decided by a search of the plugin and one live `/spades:scope` run.
- [ ] Where the text cannot be seen in a pane, the skill puts it in the chat above the question and carries on. This covers Codex, `claude -p`, an older Claude Code, mods switched off, and a window too narrow to place the pane. Decided by one run without the pane and one in a narrow window.
- [ ] In the pane, a person can scroll, switch between recent records, select text and comment on it, send the comments to Claude, and reopen the pane with a command. Decided by the module's own tests and one live session that sends a comment.
- [ ] `INTENT.md`, `ARCHITECTURE.md`, `ANTI-PATTERNS.md`, the README and the plugin description allow exactly one code file set in the plugin: a display module that only reads and draws. It writes no files, starts no processes, uses no network, and has no dependencies or build step. Decided by a CI check that fails when the module does any of these.
- [ ] Every skill this changes is scanned with skillspector on `main` and on the branch, and the PR reports both results. No score is higher than on `main` unless the PR explains it.
- [ ] The evals that cover the changed skills are run before and after, and the release gate in `AGENTS.md § Versioning` is met.

## Architectural Constraints

- This changes a rule: `ANTI-PATTERNS.md` says "do not introduce a runtime", `ARCHITECTURE.md` allows TypeScript for CI checks only, and `INTENT.md` says SPADES is not a runtime. Approving this Scope approves allowing the one display module described above. The rest of those rules stay.
- Markdown files stay the source of truth. The pane shows a file; it never holds the only copy.
- `review_format: html` keeps working exactly as it does today.
- Skill text stays readable by any coding agent. How each tool shows the text is stated once, in `docs/FRAMEWORK.md`.
- The module does nothing in a repository that does not use SPADES.
- `SKILL.md` files, descriptions and the consumer rules block stay within the limits CI checks.

## Dependencies

None. Panes that scroll need Claude Code 2.1.337 or later; earlier versions use the chat.

## Context

- **Upstream:** Claude Code mods, which let a plugin draw a pane.
- **Downstream:** every skill that shows a record in CLI mode, which is the default.
- **Related:** `S-skill-and-rules-context-budgets` sets the size limits these skills must stay within.
- **Sources:** the working prototype from this session, which showed a real Scope, opened by itself when Claude wrote a draft, and stayed visible beside a question.

## Out of Scope

- Changing or removing HTML mode.
- A pane for Codex, Cursor or other tools.
- Commenting in the pane while a question is waiting. The question has the keyboard, so changes go in its own answer box.
- Editing records in the pane.
- Fine-tuning the look in the desktop app and VS Code. The module must draw there without errors.

## Risk / Unknowns

- Mods are new, and Claude Code may change how they work. The fallback to the chat covers a pane that stops loading.
- A pane that opens by itself waits, unseen, in windows narrower than 144 columns, or 110 once the person has opened it before. The skill has to know when that happens.
- CI may need Claude Code installed to run the module's tests. The Plan has to settle how.
- Drafts need a git-ignored folder. `/spades:setup` adds `.spades/.tmp/` to other repositories, but this one lacks it.

## Delivery Preference

Mostly AI-delivered. A person looks at the pane once in their own terminal before it ships.

## Audit Trail

- 2026-12-22: Plan drafted — P-ship-the-review-pane-68SN.
- 2026-12-22: Plan approved — P-ship-the-review-pane-68SN, routing: ai.
- 2026-12-22: Scope worktree established. Branch: feat/show-review-text-in-the-claude-code-pane. Base: 58683550ab923d4a6096c8ed6a4877a2d0502dff.
- 2026-12-23: Scope edited — acceptance criteria. The human asked for all long text in the pane, in CLI mode only, so text without a page is included: a research report, a single Lead, Approve's checklist, findings to decide and the CodeRabbit file.
- 2026-12-23: All plans shipped. Scope done. Outcome: none.
