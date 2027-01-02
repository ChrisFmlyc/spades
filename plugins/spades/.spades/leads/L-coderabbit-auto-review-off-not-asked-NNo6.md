---
id: L-coderabbit-auto-review-off-not-asked-NNo6
title: The review bot flow says CodeRabbit reviews requests into the default branch whatever its file says, so a file with automatic review turned off gets no question and no change
project: spades-framework
type: bug
area: plugins/spades/skills/review-rules/reference/review-bot.md:84-85 (§ CodeRabbit, which requests it reviews), :54-58 (§ Asking, the question about a skipped default branch), :137-148 (§ CodeRabbit, the changes to a file that exists), :239-240 (§ Brief lines, the two lines for a skipped default branch)
effort: small
confidence: medium
status: open
created: 2027-01-02
discovered_while: Q-coderabbit-file-schema-version-by-host-UQ6S
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/209
linear_issue_id:
---

## What
`skills/review-rules/reference/review-bot.md` brings a review bot's file in line with two rules. The second is that the bot reviews requests into the default branch, and no others (:11). § CodeRabbit says of that rule: "It reviews requests into the default branch whatever the file says, and `reviews.auto_review.base_branches` adds requests into other branches" (:84-85).

The two files the same section creates both set `auto_review.enabled: true` under `reviews` (:107-108 for version 3, :118-119 for version 2). A file that exists can hold `false` there, which turns CodeRabbit's automatic review off for every request, the default branch's included. The sentence at :84 is wrong for that file. Three things follow from it.

1. **The third question in § Asking is never asked for CodeRabbit.** It reads: "The file has the bot skip requests into the default branch → name the setting that does it, then ask: **Review requests into the default branch** *(Recommended)* / **Keep skipping the default branch**" (:54-58). § CodeRabbit names no setting that skips the default branch, and says no file can. An agent that trusts the sentence finds the file in line.
2. **A yes has no change to make.** The list for a file that exists (:137-148) has three entries: a file that sets only `remote_config`, adding `REVIEW.md`, and reviewing the default branch only. None turns automatic review on. § Greptile has that row in its table, "Review the default branch" (:223).
3. **The brief has nothing to report.** § Brief lines has `✓ <file>: reviews requests into the default branch (<entries> taken out of <setting>)` and `! <file>: still skips requests into the default branch (<setting> kept)` (:239-240). For CodeRabbit neither is reached, and the first is worded for an entry taken out of a list, where this change sets a value.

The sentence and the list were in the file before Q-coderabbit-file-schema-version-by-host-UQ6S (at 85c384b, :82-83 and :107-118) and that item left them as they were.

This is a reading of the text. The key's name and place, `reviews.auto_review.enabled` in both schema versions, were read from the two files the section itself creates, which both set it to `true`. No CodeRabbit run and no CodeRabbit schema was checked for it, or for what `false` does to a request a person asks CodeRabbit to review.

## Why it matters
`/spades:review-rules` can report a repository's CodeRabbit file as in line with both rules while CodeRabbit reviews nothing without being asked. `/codereview:loop` and `/spades:loop` wait for the bot's review of a request into the default branch. How long they wait for a review that does not come, and what they do then, was not looked at here.

It needs a repository that already has a CodeRabbit file with automatic review turned off. How many do is not known. A file this flow creates is not affected.

CodeRabbit's automatic review settings may hold other keys that skip some requests into the default branch. None was looked up, so whether the third question covers them is undecided.

## Suggested action
Check CodeRabbit's schema for both versions: the key that turns automatic review off, and any other that skips requests into the default branch. Then in § CodeRabbit:

- Word the sentence at :84-85 so it is true of every file: CodeRabbit reviews requests into the default branch while automatic review is on, and `reviews.auto_review.enabled: false` skips every request.
- Add an entry to the list for a file that exists, for a yes to the third question: set that key to `true`.
- Make the brief line at :239 fit a value that was set as well as an entry taken out.

Check the result with a fresh-context dry run of the flow on a file that has `reviews.auto_review.enabled: false`. The reviewer's suggested fix was the first two points; it is reviewer text, and the schema check decides the wording.

Related: the unconfirmed finding U1 in the same item's audit trail, on how a version 3 file with `inheritance: true` takes settings from other sources, is about the same section and a different rule.

## Sightings
- 2027-01-02 — while Q-coderabbit-file-schema-version-by-host-UQ6S; context: Q-coderabbit-file-schema-version-by-host-UQ6S/diff-review-1/auto-review-disabled; evidence: finding F4, severity `pre-existing`, from the fresh-context diff review of the item, reported in both of its reviews and recorded in the item's audit trail as going to `/spades:leads` (reviewer text, read as evidence): the section says CodeRabbit reviews requests into the default branch whatever the file says, a file with `reviews.auto_review.enabled: false` turns automatic review off, an agent that trusts the sentence does not ask the skipped-default-branch question, and the list for a file that exists has no entry for that setting; a fresh-context dry run of the same file for the item made a matching note, passed on by the coordinator: the third question in § Asking has no CodeRabbit setting named for it, and `auto_review.enabled: false` is undecided; checked by worker-leads by reading `skills/review-rules/reference/review-bot.md`:1-245 at 296a794, by `git show 85c384b:plugins/spades/skills/review-rules/reference/review-bot.md` (the same sentence at :82-83 and the same three-entry list at :107-118), and by `git diff 85c384b 296a794` on that file (no changed line holds the sentence, the question or the list); `auto_review` appears nowhere else under `plugins/spades/skills`, `docs` or `evals`; what CodeRabbit does with `enabled: false` was not run; branch: chore/ship-coderabbit-file-schema-version-by-host; revision: 296a79454b6a17421450ee05a4a8014027e75f48.

## History
- 2027-01-02 — GitHub mirror created: issue #209 (https://github.com/ChrisFmlyc/spades/issues/209), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #209 alone; worker-leads after the merge of PR #208 for Q-coderabbit-file-schema-version-by-host-UQ6S, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operation to be done in-worker).
