---
id: P-remove-shipped-worktrees-kSQt
id_suffix: kSQt
scope: S-remove-worktrees-once-their-work-has-shipped
title: "Remove shipped worktrees through /repo:sync --remove"
depends_on: []
status: delivering
delivery: ai
evaluation: undecided
deliverable_type: code
created: 2026-12-26
updated: 2026-12-26
---

# Remove shipped worktrees through /repo:sync --remove

## Technical Approach

One rule decides everything, and it lives in one place: a new part of `docs/FRAMEWORK.md § Scope Worktrees` called **Removing shipped worktrees**. It replaces **Retaining work**. Close and Loop follow it, and every other file points to it.

The rule runs in this order:

1. **Has the work shipped?** Fetch the default branch and read the records there. A Scope counts when at least one Plan is `shipped` and every other one is `shipped` or `rejected`. A Plan found only in a worktree counts as not shipped. A Quick item counts when its marker there says `shipped`. Otherwise nothing is removed.
2. **Which branches?** Only names the record holds: `branch:` (today's field), plus two new optional ones, `documentation_branch:` and `bookkeeping_branches:`. The second is a list, because closing a Scope can take more than one bookkeeping PR. A documentation branch that other Scopes also record goes only when all of them have shipped. A missing name is reported and never guessed.
3. **Is anything private in there?** Copy private learnings and review reports to the main checkout. If that can't be done safely, leave the branch out and say why. A draft in `.spades/.tmp/` whose record was never saved also keeps its branch.
4. **Is what's left only SPADES's own?** Clear a worktree's uncommitted files only when every one of them is provably a leftover. If one isn't, touch nothing there and let `/repo:sync` refuse.
5. **One call, from the main checkout:** `/repo:sync --remove <branch> …`. Pass on what it says, word for word. No retry and no force.

**How a leftover is proved.** When Deliver or Close carries records from one worktree to the next, it writes one audit line naming each file and its git hash at that moment. At cleanup, a file whose hash still matches that line, and whose record is on the default branch, is a leftover. One changed character gives a different hash, so an edited file stays.

**How an older `/repo:sync` is handled.** A release without `--remove` would ignore the option and run its normal reset, which switches branches and can delete one. So SPADES checks the text of the `/repo:sync` the session actually loaded. If it doesn't describe `--remove`, SPADES follows none of it, names the branches it left, and finishes.

**Who makes the call.** Close makes it as its last step, after the Linear update. Under `/spades:loop`, Close leaves it to the loop, which makes it once, after the four FINISHED checks pass. Once Close has committed the records, the loop prints its log lines and stops adding them to files, so the worktrees stay as they were carried over.

**Closing by hand.** Today, running `/spades:close` again after merging the bookkeeping PR stops with "already shipped", so its last steps never run. It will pick up where it left off while the recorded bookkeeping branch still exists.

## Risks & Assumptions

- **Losing an unsaved edit is the worst case.** The hash check, the all-or-nothing clearing and `/repo:sync`'s own refusal each guard against it. Any doubt keeps the file.
- **The Scope says `--remove` isn't released. It is now.** `repo` 0.13.0 has it, and it does the three things the Scope needs. The Plan follows the released version.
- **`/repo:sync` says deleting files to get past its check is the user's decision.** You made that decision in the Scope's third criterion, for SPADES's own leftovers only. SPADES clears those before the call and never after a refusal.
- **`/repo:sync` only looks at the `origin` remote.** A repository whose SPADES remote has another name keeps its worktrees, with that reason shown.
- **Work closed before this release has no recorded names or hashes.** Its delivery branch is the only one that could be passed, and leftovers there can't be proved, so it is normally kept. Nothing goes looking for it.
- **Changing GitLab's bot-status approval.** The loop's approval line for the bookkeeping MR is read at the end of the run, so it can no longer live in a worktree file. It holds for that run, and a run resumed in a new session asks again.
- No new dependency, pattern or framework, and no edit to `ARCHITECTURE.md`, `PATTERNS.md` or `ANTI-PATTERNS.md`. Audit lines and optional record fields are how SPADES already keeps state.

## Prior Learnings Considered

- *A byte-for-byte comparison proves moved text survived, and says nothing about a rewritten summary or about where pointers now lead* (`2026-12-18-byte-comparison-misses-conditions-and-pointers.md`): Close's steps are renumbered, so Task 4 checks every pointer to them, and Task 6 checks each shortened summary against the full rule.
  Match reason: tags matched [skills]
- *Text one agent writes for others to read needs its trust rule planned for every reader, in one place they all load* (`2026-12-18-agent-written-text-needs-its-trust-rule-for-every-reader.md`): the new audit line is only ever looked up. Files to clear come from `git status`, so a wrong path in the line can never cause a deletion.
  Match reason: tags matched [skills]
- *The plugin eval harness loads no project instructions from a fixture, so evals test skills and agents on their own* (`2026-12-18-eval-harness-loads-no-fixture-instructions.md`): the evals can't see the consumer `AGENTS.md` block and can't run git, so rehearsals decide this change.
  Match reason: tags matched [agents-md]
- *A view people approve from draws the file's own characters, and is checked against a real parser from its first task* (`2026-12-23-draw-a-file-yourself-when-people-approve-from-it.md`): nothing here draws a view.
  Match reason: tags matched [pane, markdown]

## Tasks

### Task 1: Set the baseline and write the rehearsals first
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Description:** Before any skill changes, record the skill scans and evals as they are today, and write down the rehearsal cases with the result each must give. The cases use throwaway repositories on this machine, with stand-ins for GitHub, and run the real 0.13.0 `/repo:sync` script.
- **Approach:** The Scope's criteria fix the cases, listed under Testing & Verification. The rehearsal files stay out of the repository, because `ANTI-PATTERNS.md` rules out helper scripts in the plugin.
- **Tests:** The builder makes each case's repository, and the real script gives the expected answer when called by hand. *Skill scan* on `main` for all nine skills, and *Evals* on `main`.

### Task 2: Write the rule and the record fields
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** 1
- **Description:** `docs/FRAMEWORK.md` gets the one rule in place of **Retaining work**, the two optional fields for Scopes, the same bookkeeping field for Quick markers, and the hash line. **Entering or resuming work** says that once the default branch shows the work finished, the record there is the one to read, whether or not a worktree still exists. The frontmatter check accepts the new fields.
- **Approach:** One rule in § Scope Worktrees (Scope, criterion 7). Text is written as if new, with each rule stated once (repo-root `AGENTS.md`).
- **Tests:** *Lint*, with the good Scope fixture carrying the new fields and passing with no warning.

### Task 3: Record the names and hashes
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** 2
- **Description:** Scope records the documentation branch when that branch was made for documentation, and leaves the field out when it writes on a branch that belongs to other work. Deliver and Close write the hash line when they carry records over. Close records its bookkeeping branch when it finalises a Plan, a Scope or a Quick item. Later edits keep the fields.
- **Approach:** Skills changed: `scope`, `deliver`, `quick`, `close`. Close step B2 is the one place that records for all three routes.
- **Tests:** Rehearsal cases 1, 6, 8 and 9 read the names and hashes these steps write.

### Task 4: Close removes worktrees as its last step
- **Posture:** specify-first
- **Effort:** significant
- **Depends on:** 2, 3
- **Description:** B6 becomes the Linear update and B7 the removal. Only the routes that finish shipped work use B7: Plan pass, Scope roll-up and a shipped Quick item. Reject, abandon, archive, complete and drop keep their worktrees and make no call. A second `/spades:close` picks up an unfinished close-out. The closing summary shows what was removed and what was kept, with the reason.
- **Approach:** The call comes last (your request). Close still stops at the start when the `repo` plugin is missing (Scope, constraints).
- **Tests:** Rehearsal cases 1 to 12, and a search that every mention of B6 and B7 names the right step.

### Task 5: The loop makes the call once, at the end
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** 4
- **Description:** The loop tells Close to leave the removal to it, prints its log lines once Close has committed the records, and makes the call after the FINISHED checks. The FINISHED block shows the result. A paused loop makes no call. A Scope that is already done, but whose recorded bookkeeping branch still exists, goes back to the FINISHED checks.
- **Approach:** Files changed: `loop/SKILL.md`, `reference/close-out.md`, `reference/finish-checks.md`. `SKILL.md` stays under 500 lines.
- **Tests:** Rehearsal case 13 counts one call, and none for a paused loop. Reading the steps in order shows no write to a worktree after Close's commit.

### Task 6: Update everything that describes the old behaviour
- **Posture:** straight-through — wording that points at the rule Tasks 2 to 5 settle; the search and lints decide it
- **Effort:** moderate
- **Depends on:** 4, 5
- **Description:** `AGENTS.md`, the setup skill's `agents-md-block.md`, `README.md`, both ship drivers, Status and List say the new thing and point to the rule. Versions go up: plugin 6.20.0 in all five places, `agents_version`, and each changed skill. The changelog gets its entry.
- **Approach:** The consumer block stays within 6,144 bytes; it has 10 to spare today. GitHub and GitLab text changes together, and the PR says why `local-git` stays as it is (repo-root `AGENTS.md`).
- **Tests:** *Lint*. A search of the plugin, outside its history, finds no text saying worktrees are kept or cleanup needs a request, and no command that deletes a worktree or branch.

### Task 7: Rehearse, scan and run the evals
- **Posture:** iterate
- **Effort:** significant
- **Depends on:** 6
- **Description:** Fresh subagents, given only the finished skill text and a throwaway repository, run the cases. What they get wrong is fixed in the text and run again. Then every edited skill is scanned with skillspector and the evals run again.
- **Approach:** The subagents don't see the expected results, so a pass shows the text is enough on its own.
- **Tests:** All 13 cases give the expected result. *Skill scan* finds nothing that `main` lacks. *Evals* and *Lint* pass.

## Delivery Sequence

1. Task 1 (no dependencies)
2. Task 2
3. Task 3
4. Task 4
5. Task 5
6. Task 6
7. Task 7, returning to Tasks 2 to 6 for anything a rehearsal gets wrong

## Testing & Verification

The hard cases are Task 4's clearing step and the check for an older `/repo:sync`, because a mistake there loses work. They get a rehearsal each, plus the security review at Evaluate.

| # | Case | Expected |
|---|---|---|
| 1 | Shipped Scope. Its delivery worktree still says `shipping`, holds only leftovers and one private learning | Three branches removed. The private learning is in the main checkout |
| 2 | One Plan shipped, one rejected | Same as case 1 |
| 3 | One Plan shipped, one still being evaluated | No call |
| 4 | One Plan shipped, one that exists only in a worktree | No call |
| 5 | Abandoned Scope, and a Scope with only rejected Plans | No call |
| 6 | Shipped Quick item | Quick and bookkeeping branches removed |
| 7 | Dropped Quick item | No call |
| 8 | Documentation branch shared with an unshipped Scope | That branch is left and named. The others go |
| 9 | Older Scope with no recorded names or hashes | Missing names are reported, nothing is guessed |
| 10 | One line edited in a carried record | That worktree is kept and untouched. `/repo:sync`'s reason is shown word for word |
| 11 | Private learning that the main checkout doesn't ignore | That branch is left out, with the reason |
| 12 | `/repo:sync` too old, and `/repo:sync` missing | Says so, names the branches left, close finishes. No branch switched or deleted |
| 13 | A full loop ending, and one that pauses at the end | One call, and none |

Project steps used, from `PATTERNS.md § Verification`: **Lint**, **Skill scan** for each edited skill before and after, and **Evals** before and after. **Pane tests** aren't needed, because nothing in `pane/` changes.

Shipped means the PR is merged into `main` with plugin 6.20.0 and the release gate is green.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-26: Approved by AI (/spades:loop) — routing: ai. Notes: six checks clean. Watch: read shipped status from the fetched default branch, never the main checkout's files; an older /repo:sync must never reach its normal reset.
- 2026-12-26: Deliver phase started — routing: ai, branch: feat/remove-worktrees-once-their-work-has-shipped.
