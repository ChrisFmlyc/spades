---
id: Q-coderabbit-file-schema-version-by-host-UQ6S
id_suffix: UQ6S
project: spades-framework
title: "Write CodeRabbit's file in the schema version it reads for the host"
type: tweak
status: shipped
pr_url: https://github.com/ChrisFmlyc/spades/pull/208
branch: feat/coderabbit-config-v3
bookkeeping_branches: [chore/ship-coderabbit-file-schema-version-by-host]
delivery: ai
created: 2027-01-02
updated: 2027-01-02
---

# Write CodeRabbit's file in the schema version it reads for the host

## What
A `.coderabbit.yaml` that `/spades:review-rules` creates is version 3 for a repository on `github.com` that CodeRabbit's hosted service reviews, and version 2 for every other.

## Why
The human asked for it on 2027-01-02: the file the flow created was version 2, and CodeRabbit has moved to version 3. CodeRabbit's documentation reads version 3 for "hosted reviews of GitHub Cloud repositories on CodeRabbit Cloud" and says to "keep using V2 for central configuration files, other Git hosting platforms, and self-hosted CodeRabbit".

## Change
`skills/review-rules/reference/review-bot.md` § CodeRabbit holds both files and a table that picks one: version 3 where the remote is on `github.com` and CodeRabbit's hosted service reviews the repository, version 2 on a GitHub Enterprise Server or GitLab host, where the human says they host CodeRabbit themselves, and in an organisation's central CodeRabbit configuration repository. The message that shows the file names the version and what decided it, and for version 3 says that CodeRabbit's summary has no poem, sequence diagrams, effort estimate or linked-issue assessment under that schema, which CodeRabbit's migration guide lists as "Fixed off; V2 keys are not accepted". A file that exists keeps its version, as before. The section's opening sentence says that CodeRabbit reads `REVIEW.md` as a code guideline by default, which its schema states; the file still lists it. This repository's `.coderabbit.yaml` becomes the version 3 file. `review-rules` 1.6.0 → 1.7.0, plugin 6.25.1 → 6.26.0.

## Gate Check (retrospective)
- [x] Single concern
- [x] ≤ 50 LoC changed
- [x] One file / tight cluster
- [x] No new dependencies
- [x] No schema or migration changes
- [x] No architectural changes
- [x] No security-sensitive code
- [x] No public API or interface breaking changes
- [x] Revertible as one commit
- [x] Existing tests cover the area

## Audit Trail
- 2027-01-02: Quick-path opened. Type: tweak. Branch: feat/coderabbit-config-v3. Delivery: ai. Diff review: 1 important, 2 nit, 1 pre-existing, 2 unconfirmed (85c384b..the item's commit before this review record); F1 fixed: the item's commit. The second review, of the range with that fix, returned 0 important, 1 nit, 1 pre-existing, 1 unconfirmed and found F1 resolved.
    - U1 unconfirmed `plugins/spades/skills/review-rules/reference/review-bot.md:91-110`, `:127-128`, `:150-160`, `plugins/spades/README.md:135-136` reviewer's suspicion: a version 3 file with `inheritance: true` may not take settings from a version 2 central configuration file or from CodeRabbit's settings pages in the way the section describes for both versions; CodeRabbit's documentation says the repository file and the web settings "select their versions independently" and gives no merge order.
    - U2 unconfirmed `plugins/spades/skills/review-rules/reference/review-bot.md:133-135` reviewer's suspicion: the statement that version 3 has no poem, sequence diagrams, review effort estimate or linked-issue assessment was not sourced in the worktree. The second review found it answered: the Change above cites CodeRabbit's migration guide.
    - F1 (important): the table gave version 3 to an organisation's central CodeRabbit configuration repository, which CodeRabbit keeps on version 2; fixed by naming it in the version 2 row. Nits: F2 (the version 3 row required `scm: github`) taken with that fix, so the remote's host decides. F3 (§ Asking and `SKILL.md` are not reworded for CodeRabbit reading `REVIEW.md` by default) not taken: § CodeRabbit says why the list names `REVIEW.md`, and the question's wording is shared by every bot. F5 (the central repository met both rows) from the second review taken in the item's commit, after that review: the version 3 row is for a file that serves its repository alone. F4 (pre-existing: the section says CodeRabbit reviews requests into the default branch whatever the file says, and a file with `reviews.auto_review.enabled: false` reviews none) goes to `/spades:leads` with the item's bookkeeping.
- 2027-01-02: Checks on the item's commit: both fenced files validate against CodeRabbit's published JSON schema for their own version and fail the other's, and this repository's `.coderabbit.yaml` equals the version 3 file. Lints pass (`lint-plugin-version` all five at 6.26.0, scm-snippets 52/0, context budgets hold, `lint-pane` holds on the host); `claude plugin validate` passes. Skillspector on `skills/review-rules/`, static: 0/100, the same as `main`. No eval case runs `/spades:review-rules` or setup's Step 16. A fresh-context agent dry-ran the section on six repositories: `github.com` with no file gave the version 3 file, named the version and said what the summary lacks; GitLab and a GitHub Enterprise Server host each gave the version 2 file; a human who said they host CodeRabbit themselves was shown the version 2 file and asked again; a file with no `version` and one with `version: 3` each kept their version and took `REVIEW.md` under their own schema's key. The change outside this marker, the CHANGELOG and the version fields is 40 lines added and 9 removed.
- 2027-01-02: PR opened: https://github.com/ChrisFmlyc/spades/pull/208.
- 2027-01-02: Bot review, round 1, on 2f7a61f: CodeRabbit finished with no finding. It ran with this repository's version 3 file on the branch, reported the `chill` profile and raised no warning about the file; its summary does not say which guideline files it read. Bot review clean after 1 round: 10 of 10 checks passed and no thread open on 2f7a61f.
- 2027-01-02: Lead raised from the diff review's pre-existing finding F4: L-coderabbit-auto-review-off-not-asked-NNo6 (issue #209).
- 2027-01-02: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/208. Merge: 296a79454b6a17421450ee05a4a8014027e75f48. Merged by: ChrisFmlyc.
