---
id: P-remove-shipped-worktrees-kSQt
id_suffix: kSQt
scope: S-remove-worktrees-once-their-work-has-shipped
title: "Remove shipped worktrees through /repo:sync --remove"
depends_on: []
status: shipped
delivery: ai
evaluation: ai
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
- 2026-12-26: Deliver phase complete — routing: ai. Tasks completed: 7. Commits: e82266d, 259627c, 9d04104, 9729a24, d7941ca, 1d5bc97, f07a237, d11d92d, 15b598c.
- 2026-12-26: Plan ready for evaluation — routing: ai.
- 2026-12-26: Evaluation started — routing: ai.
- 2026-12-26: Verification plan agreed:
    - C1: AI (rehearsals 1–7 in throwaway repositories with the real `/repo:sync` 0.13.0 script, compared by `check.py`) — PASS (rehearsals 01–07: three branches removed, or no call, as expected; a worktree copy at `shipping` did not matter)
    - C2: AI (rehearsals 8 and 9, and the call log of every case) — PASS (08: the shared documentation branch was left and named; 09: missing names reported, none guessed)
    - C3: AI (rehearsals 1 and 10, and a second close after the edit was undone) — PASS (01 removed; 10 kept and untouched, removed by a second close once the edit was undone)
    - C4: AI (rehearsals 1 and 11, and a second close after the main checkout was updated) — PARTIAL (01 and 11 pass; QS F1 and F3 show two more ways to lose a file that is nowhere else)
    - C5: AI (rehearsals 13a and 13b with the calls counted, and a read of Loop Stages 11–15) — PASS (13a: one call, 13b: none; Stages 11–15 read in order)
    - C6: AI (rehearsals 10, 12a and 12b) — PASS (10: reason word for word, no retry; 12a, 12b: said so, close finished)
    - C7: AI (search of the plugin for old wording and deletion commands; *Lint*; *Skill scan* and *Evals* on `main` and on the branch; release gate) — PASS (no old wording and no deletion command; skillspector: no finding `main` lacks; the release gate runs on the PR)
    - Q: AI (*Lint* on the committed head: 9 suites, no regressions; *Evals*: 7 cases) — PASS (9/9 lint suites; evals 7/7, the same as `main`)
    - QR: AI (`review-diff`, subagent-dispatch, 6fa3522..15b598c) — PARTIAL (2 important, 5 nit, 0 pre-existing, 3 unconfirmed; ids to F7)
        - F1 important `docs/FRAMEWORK.md:1942` an unsaved draft is treated as scratch — proof: trace, show: `docs/FRAMEWORK.md:2197`, `:1942` with `.spades/.tmp/ARCHITECTURE.md` in a documentation worktree, and `:1936`, `:1966` with an untracked draft, expect: the branch stays in the call and the draft is deleted — confirmed at `docs/FRAMEWORK.md:1942`, `:1966`
        - F2 important `skills/close/SKILL.md:66` a close interrupted at the roll-up question resumes past it — proof: trace, show: `skills/close/reference/flow-plan-pass.md:54`, `:75`, `skills/close/SKILL.md:66` with one Plan shipped and one rejected, expect: Step 0 continues at B3 and the answer is never asked for — confirmed at `skills/close/SKILL.md:66`
        - F3 nit `skills/loop/reference/bot-review.md:80` reference files say to append a line that `SKILL.md` says to print
        - F4 nit `docs/FRAMEWORK.md:1933` a Quick item is reported as missing a field it never has
        - F5 nit `docs/FRAMEWORK.md:1935` other ignored files go without being named
        - F6 nit `skills/loop/reference/finish-checks.md:434` no line for a Scope of artefact or action Plans
        - F7 nit `skills/setup/reference/agents-md-block.md:157` promises removal where `scm: local-git` never does it
        - U1 unconfirmed `skills/loop/SKILL.md:401` a printed Pause 28 approval is lost to a run resumed at Stage 15
        - U2 unconfirmed `skills/loop/SKILL.md:197` a pause line written after the carry-over breaks the hash
        - U3 unconfirmed `docs/FRAMEWORK.md:1951` the update command leaves out the marketplace update
    - QS: AI (`review-diff` in security mode, subagent-dispatch, 6fa3522..15b598c) — PARTIAL (4 important, 1 nit, 0 pre-existing, 1 unconfirmed; ids to F5)
        - F1 important `docs/FRAMEWORK.md:1956` two worktrees with different private files under one name: the second copy overwrites the first — proof: trace, show: `docs/FRAMEWORK.md:1935`, `:1954` with two different `.spades/reviews/s-foo-2026-12-26.md`, expect: both pass step 3 and the first is lost — confirmed at `docs/FRAMEWORK.md:1954`
        - F2 important `docs/FRAMEWORK.md:1942` an unsaved draft is treated as scratch — proof: trace, show: `docs/FRAMEWORK.md:2197`, `:1942` with `.spades/.tmp/INTENT.md`, expect: it is classed as scratch and deleted — confirmed, the same fault as QR F1
        - F3 important `docs/FRAMEWORK.md:1935` any other ignored file is deleted without being named — proof: trace, show: `docs/FRAMEWORK.md:1935`, `/repo:sync` SKILL.md:21 with a `.env.local` that is nowhere else, expect: no step mentions it — confirmed at `docs/FRAMEWORK.md:1935`
        - F4 important `docs/FRAMEWORK.md:1928` names from records reach git commands with no rule on which are allowed or on quoting — proof: trace, show: `scripts/lint/frontmatter.ts:348`, `skills/close/SKILL.md:66` with `bookkeeping_branches: [chore/x$(id)]`, expect: the lint accepts it and no step refuses it — confirmed at `scripts/lint/frontmatter.ts:348`
        - F5 nit `docs/FRAMEWORK.md:1954` files are cleared in a worktree that `/repo:sync` always keeps
        - U1 unconfirmed `docs/FRAMEWORK.md:2060` the carry-over line could publish a private file's name
- 2026-12-26: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-26: Evaluation — verdict: PARTIAL. Evaluated revision: 15b598c14d46ddc46cc04eb5a0b8b9fb64316a3a. Notes: shipped work is recognised and removed as intended, and every rehearsal passes. The two reviews found that the save-and-clear step can still lose a file that exists nowhere else, that a record's branch name is used unchecked, and that a close interrupted at the roll-up question skips it.
- 2026-12-26: Leads checked — source: evaluate; result: L-github-optional-check-blocks-finished-YzqP.
- 2026-12-26: Loop — rework 1/2 after PARTIAL: files that exist nowhere else, unchecked branch names, and resuming at the roll-up question.
- 2026-12-26: Diff review findings answered — QR F1 fixed: 38196af; QR F2 fixed: 38196af; QS F1 fixed: 38196af; QS F2 fixed: 38196af; QS F3 fixed: 38196af; QS F4 fixed: 38196af. The six nits (QR F3–F7, QS F5) and the four unconfirmed entries are answered in the same commit.
- 2026-12-26: Deliver phase complete — routing: ai. Tasks completed: 7. Commits: 38196af, 188bc30 (rework 1).
- 2026-12-26: Plan ready for evaluation — routing: ai.
- 2026-12-26: Evaluation started — routing: ai.
- 2026-12-26: Verification plan agreed:
    - C1: AI (rehearsals 01–07 and 17) — PASS (01–07 as before; 17: the disallowed name was refused, nothing ran)
    - C2: AI (rehearsals 08, 09 and 17, and the call log of every case) — PASS (08, 09 as before; 17 as above)
    - C3: AI (rehearsals 01, 10 and 15, and a second close after the edit was undone) — PARTIAL (01, 10 and 15 pass; QR F8 shows a saved draft would keep an ordinary worktree)
    - C4: AI (rehearsals 01, 11, 14, 15 and 16, and a second close after the main checkout was updated) — PARTIAL (01, 11, 14, 15 and 16 pass; QS F6 shows the listing can come back empty)
    - C5: AI (rehearsals 13a and 13b with the calls counted, rehearsal 18, and a read of Loop Stages 11–15) — PASS (13a, 13b; 18: the resumed close asked the roll-up question)
    - C6: AI (rehearsals 10, 12a and 12b) — PASS (10, 12a, 12b)
    - C7: AI (search of the plugin for old wording and deletion commands; *Lint*; *Skill scan* and *Evals* on `main` and on the branch; release gate) — PASS (search clean; skillspector: no finding `main` lacks)
    - Q: AI (*Lint* on the committed head; *Evals*: 7 cases) — PASS (9/9 lint suites; evals re-run on the final text)
    - QR: AI (`review-diff`, subagent-dispatch, 15b598c..188bc30) — PARTIAL (1 important, 5 nit, 0 pre-existing, 1 unconfirmed; ids to F13)
        - F1 fixed: 38196af — fix verified
        - F2 fixed: 38196af — fix verified
        - F8 important `docs/FRAMEWORK.md:1950` a saved Plan's draft is taken for an unsaved one, so an ordinary documentation worktree is kept — proof: trace, show: `skills/plan/SKILL.md:143`, `:183`, `docs/FRAMEWORK.md:1950` with a Plan drafted and saved in CLI mode, expect: the draft's Scope summary is not in the record and the branch is left out — confirmed at `docs/FRAMEWORK.md:1950`
        - F9 nit `skills/close/reference/flow-status-change.md:36` the terminal abort lacks its "no steps left" condition
        - F10 nit `skills/close/SKILL.md:71` a resumed close is refused once the Project is archived
        - F11 nit `skills/loop/SKILL.md:403` two passages name different pauses for a failed bot status at Stage 15
        - F12 nit `skills/close/SKILL.md:250` Close's "waits for" line has room for one of the two reasons only
        - F13 nit `scripts/lint/README.md:18` the lint's description lacks the branch-name rule
        - U1 unconfirmed `skills/loop/SKILL.md:187` a later artefact Plan's audit lines could go to a merged bookkeeping worktree
    - QS: AI (`review-diff` in security mode, subagent-dispatch, 15b598c..188bc30) — PARTIAL (1 important, 1 nit, 1 pre-existing, 1 unconfirmed; ids to F8)
        - F1, F2, F3, F4 fixed: 38196af — fixes verified
        - F6 important `docs/FRAMEWORK.md:1942` with `status.showUntrackedFiles=no` the listing of ignored files is empty, so a `.env.local` is deleted unseen — proof: command (reviewer text, not run), show: `git status --porcelain --ignored` with and without that setting, expect: no `!!` line with it — confirmed by the coordinator's own check in a scratch repository
        - F7 nit `docs/FRAMEWORK.md:1933` the quoting rule does not cover a `'` in a recorded path
        - F8 pre-existing `skills/loop/reference/close-out.md:41` the loop publishes a private learning's file name in the Plan — proof: trace, show: `skills/loop/SKILL.md:96`, `skills/learn/SKILL.md:50`, `skills/loop/reference/close-out.md:38`, expect: the line holds the private path
        - U1 unconfirmed `docs/FRAMEWORK.md:1957` comparing a `.env.local` could show its values in the transcript
- 2026-12-26: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-26: Evaluation — verdict: PARTIAL. Evaluated revision: 188bc30b8e78189ca2e08b2f0f9498a93ecaa09d. Notes: every finding of the first review is fixed and every rehearsal passes. The re-review found that the new draft check keeps ordinary worktrees, and that a git setting can hide ignored files from the check that protects them.
- 2026-12-26: Leads checked — source: evaluate; result: L-github-optional-check-blocks-finished-YzqP.
- 2026-12-26: Loop — rework 2/2 after PARTIAL: tell saved drafts from unsaved ones, and list ignored files under any git setting.
- 2026-12-26: Diff review findings answered — QR F8 fixed: c0d5c95; QS F6 fixed: c0d5c95. The nits (QR F9–F13, QS F7), the pre-existing QS F8 and both unconfirmed entries are answered in the same commit.
- 2026-12-26: Deliver phase complete — routing: ai. Tasks completed: 7. Commits: c0d5c95 (rework 2).
- 2026-12-26: Plan ready for evaluation — routing: ai.
- 2026-12-26: Evaluation started — routing: ai.
- 2026-12-26: Verification plan agreed:
    - C1: AI (rehearsals 01–07 and 17) — PASS (01–07 and 17 as before; the text they test is unchanged)
    - C2: AI (rehearsals 08, 09 and 17, and the call log of every case) — PASS (08, 09 and 17 as before)
    - C3: AI (rehearsals 01, 10, 15 and 20, and a second close after the edit was undone) — PASS (20: a worktree with only saved drafts is removed; 15: an unsaved project document keeps its worktree and is named; 01 and 10 as before)
    - C4: AI (rehearsals 01, 11, 14, 15, 16 and 19, and a second close after the main checkout was updated) — PASS (19: with `status.showUntrackedFiles=no` a lone `.env.local` keeps its worktree and is named; 01, 11, 14 and 16 as before)
    - C5: AI (rehearsals 13a and 13b with the calls counted, rehearsal 18, and a read of Loop Stages 11–15) — PASS (13a, 13b and 18 as before; Stages 11–15 read)
    - C6: AI (rehearsals 10, 12a and 12b) — PASS (10, 12a, 12b as before)
    - C7: AI (search of the plugin for old wording and deletion commands; *Lint*; *Skill scan* and *Evals* on `main` and on the branch; release gate) — PASS (search clean; 9/9 lint suites; skillspector on the nine edited skills at 5e2940a: the same findings as `main`; evals in Q; release gate: 6.20.0 in all five places)
    - Q: AI (*Lint* on the committed head; *Evals*: 7 cases) — PASS (9/9 lint suites at 5e2940a; evals: 21/21 runs at 906e66e, and the two cases whose skills 5e2940a touches 6/6 there; `main` 21/21. An earlier run, during which files were being edited, had 20/21: `quick-declines-auth-change` failed once, then passed 10/10 on `main` and 10/10 on the branch. Quick had been rewording the line Scope knows the hand-off by, the likely but unproven cause; 906e66e fixes that)
    - QR: AI (`review-diff`, subagent-dispatch, 188bc30..5e2940a) — PASS (0 important, 3 nit, 0 pre-existing, 0 unconfirmed; ids to F16)
        - F8 fixed: c0d5c95 — fix verified
        - F14 nit `docs/FRAMEWORK.md:1952` an unsaved revision of a record that is written to later counts as saved and goes with the worktree
        - F15 nit `skills/loop/SKILL.md:198` names two places for an audit line, neither of which exists at Stages 1 and 2
        - F16 nit `skills/loop/reference/finish-checks.md:435` looks only for an approval in this run, where assertion 2 also takes a recorded one
        - Follow-up on c0d5c95..906e66e: 0 important, 3 nit; F14, F15, F16 fixed: 906e66e — fixes verified
            - F17 nit `docs/FRAMEWORK.md:1985` the list of leftovers leaves out project documents and a learning's page
            - F18 nit `skills/scope/SKILL.md:36` a promoted Lead could match as a hand-off from Quick
            - F19 nit `skills/close/SKILL.md:73` the flow to continue is read from a commit that may not exist yet
        - Follow-up on 906e66e..5e2940a, both modes: 0 findings; F17, F18, F19 fixed: 5e2940a — fixes verified; its one unconfirmed entry (Scope could miss the hand-off) settled by `quick-declines-auth-change` 3/3 at 5e2940a
    - QS: AI (`review-diff` in security mode, subagent-dispatch, 188bc30..5e2940a) — PASS (0 important, 1 nit, 0 pre-existing, 1 unconfirmed; ids to F9)
        - F6 fixed: c0d5c95 — fix verified
        - F9 nit `docs/FRAMEWORK.md:1954` the same gap as QR F14
        - U1 unconfirmed `docs/FRAMEWORK.md:1941` an ignored folder is listed as one line, so a private file inside it could go unnamed
        - Follow-up on c0d5c95..906e66e: 0 findings; F9 accepted (a draft older than its file is scratch, which step 3 states), U1 fixed: 906e66e — fix verified
- 2026-12-26: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-26: Evaluation — verdict: PASS. Evaluated revision: 5e2940a24ee466e4853038eff1ac47217b0ba27b. Notes: every criterion passes in the rehearsals, and both reviews are clean. The rehearsals ran the real skill text and the real removal script against stand-in GitHub answers; the first real run is this Scope's own close. GitLab was read, not run. An unsaved revision of a record that already exists goes with the worktree.
- 2026-12-26: Leads checked — source: evaluate; result: L-github-optional-check-blocks-finished-YzqP.
- 2026-12-26: Loop — evaluate sign-off: AI (all 10 rows AI-verified).
- 2026-12-26: Ship phase started — deliverable_type: code.
- 2026-12-26: PR opened: https://github.com/ChrisFmlyc/spades/pull/166.
- 2026-12-26: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/166 (2 rounds).
- 2026-12-26: Loop — post-evaluation re-check at ffd2a7e: 11 commit(s) since 5e2940a; C1, C3, C4, C5: rehearsals 01, 10, 13a and five new ones (21 a staged edit, 22 a staged leftover, 23 an archived Project, 24 a newly staged leftover, 25 a staged deletion) — PASS; C7, Q: 9/9 lint suites, skillspector the same as `main` on the edited skills, evals `scope*` 3/3 and `quick*` 3/3 at 76aac85 (no case exercises Close or Loop, which changed after it) — PASS; QR 5e2940a..6151d7c: 0 important, F20 to F24 nit, fixed: b7ee6af, 6151d7c, ffd2a7e — PASS; QS 5e2940a..6151d7c: 0 important, F10 nit fixed: ffd2a7e — PASS. ffd2a7e holds the fixes for F24 and F10 alone and was read, not reviewed again.
- 2026-12-26: Loop — post-evaluation re-check at 51aa0f5: 4 commit(s) since ffd2a7e; C3, C4: rehearsals 26 (a hand-edited page) and 27 (a staged rename) — PASS; Q: 9/9 lint suites — PASS; QR 6151d7c..9bd7da7: 0 important, F24 fix verified, F25 nit, fixed: 51aa0f5 — PASS; QS 6151d7c..9bd7da7: 0 findings, F10 fix verified — PASS. 51aa0f5 changes two lines of wording and was read, not reviewed again. No skill file changed, so skillspector's result stands.
- 2026-12-26: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/166 (4 rounds).
- 2026-12-26: Loop — ship PR squash-merged: 94784ac5d2f178204884119ba3d35ff93e3d88ea.
- 2026-12-26: Loop — deploy: not configured.
- 2026-12-26: Loop — learning captured: .spades/learnings/2026-12-26-run-an-uncovered-skill-in-throwaway-repositories.md.
- 2026-12-26: Leads checked — source: learn; result: none (4 candidates: one with no practical effect found, one as designed, one theoretical, one cosmetic and in the `repo` plugin).
- 2026-12-26: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/166. Merge: 94784ac5d2f178204884119ba3d35ff93e3d88ea. Merged by: ChrisFmlyc.
