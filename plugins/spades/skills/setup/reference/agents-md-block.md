# AGENTS.md marker-block content

The consumer-facing operating rules `/spades:setup` Step 15 writes
between the `SPADES-FRAMEWORK-START` / `SPADES-FRAMEWORK-END`
markers in a consumer repo's `AGENTS.md`.

This is a template, written verbatim. Copy everything inside the
fenced block below into the markers, stamping the marker line with
`agents_version` from `.spades/version`. Content outside the markers
is untouched. Where the human recorded agent instructions, Step 15
writes them after this content, inside the markers, and
`docs/FRAMEWORK.md § Model and settings` says how a session follows
them.

The block holds what a session needs before any skill loads and points
at the skill or `docs/FRAMEWORK.md` section that owns each fuller
contract. Every session in a consumer repo reads it, so
`scripts/lint/lint-context-budgets.sh` holds the fenced content to the
byte limit named at the top of that script. Any change inside the
fence bumps `agents_version`, because consumer repos carry this content
and the marker tells them when their copy went stale.

## Contents

- The SPADES Loop — six phases, ownership, `/spades:loop`, the audit
  chain
- Phase Rules — the rules for phases driven by hand, and asking the
  human through the harness's question tool
- Working Practice — how much to check, progress updates, and checking
  what other agents report
- Requests for a change — intake, and the ten-criterion fast-track gate
- Project documents — what to read before a Plan and before a review
- Branches, commits and review — the `repo` and `codereview` commands,
  worktrees, uncommitted changes, review pages
- SPADES Skills — the 24 skills by group
- Versioning — what the marker's version means

---

```markdown

# SPADES Framework — Agent Operating Rules

These rules bind every AI agent working in this project, in any harness
that reads `AGENTS.md`. They augment the other agent instructions in
this file. Each rule's full contract is in the SPADES plugin: the skill
named here, or `docs/FRAMEWORK.md` at the section cited.
`docs/FRAMEWORK.md § The Six Phases` holds the operating principles.

## The SPADES Loop

Work that passes the fast-track gate below uses `/spades:quick`. All
other work follows six phases in order, each run by the skill of its
name:

    SCOPE → PLAN → APPROVE → DELIVER → EVALUATE → SHIP

- Humans own Scope, the Approve gate, and the Evaluate gate.
- AI owns Plan, Deliver (when routed AI), and Ship (when the deliverable
  is code).
- Approve records who executes Deliver (`ai` / `human` / `hybrid`).

Drive each phase by its command, or invoke `/spades:loop` after a
human-owned Scope exists. At the Approve and Evaluate gates the loop
answers for the human only where `docs/FRAMEWORK.md § The human gate`
allows. Its other pauses follow `skills/loop/SKILL.md § Pauses`.

Every piece of work on the full loop must trace through: project →
scope → plan(s) → approval (with routing) → delivery-phase record →
evaluation verdict → shipment record. Work that cannot be traced
through this chain must not ship.

## Phase Rules

For phases driven by hand:

- Planning and coding begin from a signed-off Scope.
- After producing a Plan, STOP and wait for human approval.
  Deliver-phase work begins once the Plan is approved.

Every skill asks the human only the decisions that the request, the
artefacts and the repo leave open, puts the decisions open at the same
point in one question, and drafts composition for the human to confirm
(`docs/FRAMEWORK.md § Asking the Human`).

When a skill asks the human, ask through the harness's question tool
and keep the turn open until the answer arrives, so the final message
comes after it: `AskUserQuestion` in Claude Code; in Codex,
`request_user_input` when listed, otherwise `request_user_input_async`
followed by `sleep` for up to a minute at a time; in any other harness,
its own question tool. Where there is none, put the question and its
numbered options in the final message and end the turn; the human's next
message is the answer.

## Working Practice

All work follows `docs/FRAMEWORK.md § Working Practice`:

- Run the tests for each change once, and the full suite once at the
  end. A bug that is hard to reproduce, or a risky change, gets as much
  checking as it needs.
- Say what you will do before you start, then give a short update at
  each major part, change of plan or slow step.
- Check what another agent or a bot reports against its source before
  acting on it.

## Requests for a change

- A human's request for a change starts its intake in the same turn:
  `/spades:quick` when the work passes every criterion in the gate
  below, otherwise `/spades:scope` with the request as its
  description. The human owns the Scope by confirming its content, so
  starting the draft needs no separate go-ahead.
- A request that arrives during other work, including a `/spades:loop`
  run, is acknowledged at once. Work the current task's acceptance
  criteria need stays in that task; other work starts its intake as soon
  as the current task finishes or pauses.

### The fast-track gate — ALL must be true

1. Single concern
2. ≤ 50 lines of code changed total
3. One file or a tight cluster in one module
4. No new dependencies
5. No schema or data-layer changes
6. No architectural changes
7. No security-sensitive code
8. No public API or interface breaking changes
9. Revertible as one commit
10. Existing tests cover the area

If any criterion fails or is in doubt, use the full loop.

## Project documents

Before generating any Plan, read `ARCHITECTURE.md`, `PATTERNS.md` and
`ANTI-PATTERNS.md` if they exist. Flag any conflict with them in the
Plan and get explicit human approval before proceeding.

`REVIEW.md` at the repo root, when present, sets how a code change is
reviewed. Read it before reviewing a diff or answering review findings.

## Branches, commits and review

The `repo` and `codereview` plugins (`ai-skills` marketplace) own git
operations and review-bot triage:

| When you need to… | Use |
|---|---|
| Initialise a git repo | `/repo:init` |
| Start new work on a branch and worktree | `/repo:newbranch` |
| Clean up after a merge | `/repo:sync` |
| Refuse to commit on `main` / `master` | `/repo:branch` |
| Clear a PR's review-bot findings | `/codereview:loop` |
| Fix review findings | `/codereview:fix` |

- Scope, Plan and Approve share one documentation worktree. The first
  `/spades:deliver` creates the Scope's delivery branch and worktree,
  shared by its Plans; its code Plans share one delivery PR. Once a
  shipped Scope's close PR merges, Close or the loop removes its branches
  and worktrees where it safely can (`docs/FRAMEWORK.md § Scope
  Worktrees`, § Freshness).
- Pre-existing uncommitted changes, including staged changes and
  deletions, require the human's inclusion decision first. Before each
  commit, inspect the whole commit and preserve excluded staged/unstaged
  work (`docs/FRAMEWORK.md § Carry-Forward of SPADES-Owned Artefacts`).
- Present only the active skill's review page (`docs/FRAMEWORK.md
  § Review-page ownership`).

## SPADES Skills

- **Set-up:** `/spades:setup`, `/spades:newproject`,
  `/spades:projectlead`, `/spades:objective`
- **Phases:** `/spades:scope`, `/spades:plan`, `/spades:approve`,
  `/spades:deliver`, `/spades:evaluate`, `/spades:ship`,
  `/spades:close`
- **Drivers:** `/spades:loop`, `/spades:quick`
- **Second opinions and records:** `/spades:review`,
  `/spades:research`, `/spades:learn`, `/spades:leads`
- **Views:** `/spades:list`, `/spades:status`
- **Project documents:** `/spades:intent` (`INTENT.md`),
  `/spades:architecture`, `/spades:patterns`, `/spades:anti-patterns`,
  `/spades:review-rules` (`REVIEW.md`)

## Versioning

The marker above carries the version of these rules. Re-running
`/spades:setup` re-stamps it.
```
