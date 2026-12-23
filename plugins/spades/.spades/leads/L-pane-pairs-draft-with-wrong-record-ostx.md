---
id: L-pane-pairs-draft-with-wrong-record-ostx
title: The review pane pairs a draft with its record by name alone, and keeps the old text of a file it can no longer read
project: spades-framework
type: bug
area: plugins/spades/pane/register.tsx:82-90 (isDraftOf), :494-495 (heldAs), :609-640 (place), :731-755 (Write/Edit hook)
effort: small
confidence: high
status: open
created: 2026-12-23
discovered_while: P-ship-the-review-pane-68SN
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/162
linear_issue_id:
---

## What
`heldAs` (plugins/spades/pane/register.tsx:494-495) picks the tab a saved or shown file takes: the tab with the file's own path, else a draft of the same name (`isDraftOf`, :82-90). It never compares their text. `place` (:614) and the Write/Edit hook (:748) both rely on it, which gives faults 1, 2 and 4; fault 3 is in the same two places. Each is confirmed by reading the code:

1. **The draft stays when its record already has a tab.** The record's own path matches first, so saving or showing the record leaves the draft's tab in the pane, and the draft's unsent comments keep the draft's path.
2. **A record takes over a newer draft that was never saved to it.** When the record has no tab of its own, showing or editing it replaces the draft of the same name, and the draft's unsent comments are then sent as comments on the record.
3. **A file that can no longer be read keeps its older text on show.** `place` returns early (:612) and the hook only writes a debug log (:741-745), so nothing in the pane says the text is old. `show` answers `Not shown`, and the skill puts the text in the chat.
4. **A project document saved above the folder that holds `.spades` is shown beside its draft.** `isDraftOf` accepts only that folder itself or a path inside its `.spades`. In this repository `REVIEW.md` is at the repository root and the SPADES root is `plugins/spades`.

Unconfirmed, with no failure seen: `place` can store text it read just before another write of the same file (:611-617); a comment added in the instant its draft is saved can keep the draft's path (:972-988); a file name with a control character is drawn as it is (:153, :888-901).

## Why it matters
The person can see a stale draft or old text beside the current record, and Claude can receive a comment under the wrong file's path. No comment is lost, and each fault needs an unusual order of steps.

## Suggested action
Make one small change to how `place` and the Write/Edit hook pair a draft with its record: take the draft's place only when the record holds the draft's text, also when the record has its own tab, and take a file that cannot be read out of the pane. For fault 4 the pairing also has to reach a document above the SPADES root; the test "a file of the same name elsewhere leaves a draft in the pane, with its comments" (plugins/spades/pane/register.test.tsx:833) expects the opposite for `/INTENT.md` and changes with it.

## Sightings
- 2026-12-23 — while P-ship-the-review-pane-68SN, the re-check of its QR and QS rows after evaluation and before the merge of https://github.com/ChrisFmlyc/spades/pull/161; context: P-ship-the-review-pane-68SN/post-evaluation-recheck-1727141; evidence: re-check findings F58 (fault 1), F48 (fault 2), F49 (fault 3) and F47 (fault 4), which are not the earlier QR F47 to F49 in the Plan's audit trail; each re-read by worker-leads at plugins/spades/pane/register.tsx:82-90, :494-495, :611-614, :635-638 and :739-752; branch: feat/show-review-text-in-the-claude-code-pane; revision: 1727141b09a4fa2ad19171023dd76a3da882013c.

## History
- 2026-12-23 — GitHub mirror created: issue #162 (https://github.com/ChrisFmlyc/spades/issues/162), labels spades:lead + bug (both already in the repo); result verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); find_issue before the create returned no issue; worker-leads for the post-evaluation re-check of P-ship-the-review-pane-68SN, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
