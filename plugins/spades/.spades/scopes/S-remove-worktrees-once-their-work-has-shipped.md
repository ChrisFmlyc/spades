---
id: S-remove-worktrees-once-their-work-has-shipped
title: "Remove worktrees once their work has shipped"
project: spades-framework
status: done
branch: feat/remove-worktrees-once-their-work-has-shipped
base_commit: 6fa35224979fbd4dbb1c5ad16e6a36e35cbf2d4f
documentation_branch: docs/remove-shipped-worktrees-scope
bookkeeping_branches: [chore/close-remove-worktrees-once-their-work-has-shipped]
type: feature
priority: high
origin: ad-hoc
created: 2026-12-26
updated: 2026-12-26
---

# Remove worktrees once their work has shipped

## Statement of Intent

When a Scope or Quick item has shipped, its worktrees and branches go away on their own, so finished work no longer piles up on disk. SPADES decides what has shipped and which branches belong to it. `/repo:sync --remove` does the safety checks and the deleting.

## Acceptance Criteria

- [ ] **Called only for shipped work.** Once the bookkeeping PR is confirmed merged, Close's last step calls `/repo:sync --remove <branch> [<branch> ...]` from the main checkout. It does so when the freshly fetched default branch shows the Quick item as shipped, or at least one of the Scope's Plans as shipped and every other one as shipped or rejected. A Plan that exists only in a worktree counts as not shipped. Rejected, abandoned, dropped and unfinished work gets no call. Decided by a rehearsal in a throwaway repository with one case for each of these, including a worktree whose own copy still says `shipping`.
- [ ] **Only that work's own branches, by recorded name.** The call names the delivery branch, the bookkeeping branch and the documentation branch. SPADES records only the first of these today, so Scope starts recording the documentation branch and Close the bookkeeping branch. A documentation branch shared by several Scopes is passed only when all of them have shipped. A branch with no recorded name is left alone, and the person is told. Decided by the same rehearsal, including one shared documentation branch and one older Scope with no recorded names.
- [ ] **SPADES's own leftovers don't block it.** Before the call, Close clears the uncommitted record copies that SPADES carried over from the worktree, and its own scratch files. It clears a record only when the copy is unchanged since it was carried over and the default branch has that record. Anything else stays, so `/repo:sync` sees it and refuses. Decided by a rehearsal where a worktree with only leftovers is removed, and one with a single edited line is kept.
- [ ] **Nothing private is lost.** Private learnings and review reports are ignored by git, so a "clean" worktree can hold the only copy. Close copies them to the main checkout first. If it can't, or git doesn't ignore them there, it leaves that branch out of the call and says why. Decided by a rehearsal with a private learning in the delivery worktree.
- [ ] **Once per loop, at the very end.** `/spades:loop` makes the call after its FINISHED checks pass, and the Close it runs leaves the call to it. A loop that pauses makes no call. The loop writes nothing to those worktrees after the bookkeeping PR merges, so `Loop — FINISHED.` is printed and no longer added to the Plan. Decided by reading the loop's steps in order, and one rehearsal that counts the calls.
- [ ] **A refusal never undoes the close.** When `/repo:sync` keeps a worktree, the person sees its reason word for word, with no retry and no force. When the installed `repo` plugin has no `--remove`, or is no longer there at that point, SPADES says so, names the branches it left, and finishes the close as normal. Decided by a rehearsal of both.
- [ ] **One rule, described the same everywhere.** `docs/FRAMEWORK.md § Scope Worktrees` holds the rule, and Close, Loop, Quick, `AGENTS.md` and the setup skill's `agents-md-block.md` point to it. No file still says worktrees are retained or that cleanup needs a request, and no SPADES file holds a worktree or branch deletion command. Status, List and the other readers treat a Scope as finished from the default branch when its worktree is gone. Decided by a search of the plugin, all lints, a skillspector scan of each edited skill before and after, the evals that cover them, and the release gate.

## Architectural Constraints

- `/repo:sync` is the only thing that deletes a worktree or branch (`AGENTS.md § Defer to the repo Plugin for Git Operations`).
- Shipped status comes from the default branch after a fresh fetch, never from a worktree.
- GitHub and GitLab behave the same. `local-git` stays as it is, because it has no bookkeeping PR and Close doesn't run there.
- Close still stops at the start when the `repo` plugin is missing, because it needs it to create the bookkeeping branch.
- Works in Claude Code and Codex, so the check for `--remove` reads the installed `/repo:sync` skill rather than a Claude-only path.

## Dependencies

- **Blocking: `/repo:sync --remove` in the `ai-skills` `repo` plugin.** Checked 2026-12-26: not released. The latest version is 0.12.0, and there is no branch or PR for it on GitHub. Delivery starts once it is released, and this Scope is checked against what it really does first.
- What SPADES needs from it:
  - It takes several branches in one call and gives a reason for each one it keeps.
  - It recognises merged work when the branch still exists on GitHub. This repository keeps merged branches there, so today's check for a deleted remote branch would never pass.
  - It can remove a documentation branch that was never pushed and has no commits of its own.

## Context

- **Upstream:** Close step B6 ("Retain the worktree"), the loop's close-out and FINISHED steps, and `docs/FRAMEWORK.md § Scope Worktrees → Retaining work`.
- **Downstream:** every repository that uses SPADES gets the new rule through its `AGENTS.md` block, so `agents_version` goes up.
- **Related:** Lead `L-spades-root-ignore-rules-missing-LSEp` (#145): Setup doesn't add the ignore rules for private learnings and review reports. Without them, those files make a worktree look unclean and it is kept.
- **Evidence:** all five delivery worktrees left by finished Scopes in this repository have uncommitted leftovers. Every record among them is an older or identical copy of one already on `main`, and the rest are four scratch diffs. Both documentation worktrees hold older copies too. `/repo:sync` refuses an unclean worktree today, so without the third criterion all seven would be kept.
- **Sources:** the request pasted on 2026-12-26 (when to call, what to pass, the rules, the files to update).

## Out of Scope

- A sweep of the whole repository, or anything for worktrees that already exist.
- Building `--remove` itself, which belongs to the `ai-skills` repository.
- The bookkeeping worktrees from rejecting, abandoning, archiving a Project or completing an Objective. They stay.
- Repositories using `scm: local-git`.
- Deleting branches on GitHub or GitLab.
- Fixing #145.

## Risk / Unknowns

- `--remove` may ship behaving differently from this description. The Scope is then edited before delivery.
- Clearing leftovers discards uncommitted files, so the "unchanged since it was carried over" test has to be exact. When in doubt, the file stays.
- Records written before this change have no documentation or bookkeeping branch name, so those branches are reported and left.
- The session may be sitting inside a worktree that is about to go, so the call has to run from the main checkout.

## Delivery Preference

Mostly AI-delivered.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-26: Blocking dependency met — `/repo:sync --remove` is released in `repo` 0.13.0 (ai-skills #37) and does what § Dependencies asks.
- 2026-12-26: Plan drafted — P-remove-shipped-worktrees-kSQt.
- 2026-12-26: Plan P-remove-shipped-worktrees-kSQt approved by AI (/spades:loop) — routing: ai.
- 2026-12-26: Scope worktree established. Branch: feat/remove-worktrees-once-their-work-has-shipped. Base: 6fa35224979fbd4dbb1c5ad16e6a36e35cbf2d4f.
- 2026-12-26: Records carried over from docs/remove-shipped-worktrees-scope: .spades/scopes/S-remove-worktrees-once-their-work-has-shipped.md 9535c0659d388c57035e9c03300a98dbf9a90c52, .spades/plans/P-remove-shipped-worktrees-kSQt.md b548cc1a99de5ac31f78841b02b6d9d69e62e314.
- 2026-12-26: Records carried over from feat/remove-worktrees-once-their-work-has-shipped: .spades/plans/P-remove-shipped-worktrees-kSQt.md 9e6461870c7b2eb8039ea5f14c456463f81c5333, .spades/learnings/2026-12-26-run-an-uncovered-skill-in-throwaway-repositories.md eae4dc19a2f793eb29079869ef414f4847444f9f.
- 2026-12-26: All plans shipped. Scope done. Outcome: none.
