---
id: L-tracked-scratch-file-escapes-ignore-rule-WfiX
title: Skills write drafts to the scratch folder without checking whether git already tracks the file, which no ignore rule covers
project: spades-framework
type: security
area: plugins/spades/docs/FRAMEWORK.md:2097-2099 (§ CLI review pane, step 1); plugins/spades/skills/setup/SKILL.md:383-398 (Step 13)
effort: small
confidence: medium
status: open
created: 2026-12-23
discovered_while: P-ship-the-review-pane-68SN
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/163
linear_issue_id:
---

## What
Before a skill writes a draft or view to `.spades/.tmp/`, step 1 of § CLI review pane makes sure that `.spades/.tmp/.gitignore` holds `*`. Its text claims only that git ignores every *new* file there, which is correct. A file that git already tracks at that path stays tracked, so a skill's new text in it shows as a change that a broad `git add` stages. No skill or framework step looks for tracked files in that folder.

A file gets there without being forced in: `/spades:setup` Step 13's rule does not reach a SPADES root in a subdirectory, and before 6.19.0 nothing wrote the nested ignore file, so a plain `git add` could commit scratch files. That gap in the rules is L-spades-root-ignore-rules-missing-LSEp; adding rules does not untrack a file.

## Why it matters
A draft or view can hold private detail, and a later commit could publish it. No case has been seen: this repository's history holds no scratch file. No SPADES skill stages with a broad `git add`, and § Carry-Forward has the whole diff inspected before each commit, so the exposure is mainly a person's own commit.

## Suggested action
Where the ignore file or rule is written, list the files git tracks in `.spades/.tmp/`, name them to the person and offer to untrack them. The text still goes to the pane.

## Sightings
- 2026-12-23 — while P-ship-the-review-pane-68SN; context: P-ship-the-review-pane-68SN/learn-1; evidence: CodeRabbit's reply https://github.com/ChrisFmlyc/spades/pull/161#discussion_r5038330851, which leaves its finding https://github.com/ChrisFmlyc/spades/pull/161#discussion_r5038228943 not addressed after cc57826; checked by worker-leads by reading FRAMEWORK.md:2097-2099 and setup/SKILL.md:383-398, by finding no `ls-files` or `check-ignore` in plugins/spades/skills or plugins/spades/docs, by `git log --all` over the scratch paths (no result), and in a throwaway repository, where a file added before the nested ignore file stayed tracked and a new one was ignored; branch: feat/show-review-text-in-the-claude-code-pane; revision: 1727141b09a4fa2ad19171023dd76a3da882013c.

## History
- 2026-12-23 — GitHub mirror created: issue #163 (https://github.com/ChrisFmlyc/spades/issues/163), labels spades:lead + security (both already in the repo); result verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key P-ship-the-review-pane-68SN/learn-1 present); find_issue before the create returned no issue and after it returns #163 alone; worker-leads completion check for Learn, mirror created by worker-leads itself, with no separate mirror worker.
