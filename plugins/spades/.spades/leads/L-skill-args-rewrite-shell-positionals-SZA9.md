---
id: L-skill-args-rewrite-shell-positionals-SZA9
title: Claude Code replaces $1 and $2 in an invoked skill body with the invocation's arguments, rewriting the awk snippet in loop Stage 8
project: spades-framework
type: bug
area: plugins/spades/skills/loop/SKILL.md:524 (Stage 8 § 3. Merge assertions, human changes-requested check; scm-test github-human-changes-requested)
effort: small
confidence: high
status: closed
created: 2026-12-18
discovered_while: P-behavioural-eval-suite-bWOU
sightings: 1
promoted_to:
closed_reason: done
github_issue: https://github.com/ChrisFmlyc/spades/issues/139
linear_issue_id:
---

## What
When a skill is invoked with arguments, Claude Code replaces `$ARGUMENTS`, `$ARGUMENTS[N]` and `$N` (0-based, where no word character follows the digits) in the skill's body with those arguments, so a shell or awk snippet that uses `$1` or `$2` reaches the agent rewritten. plugins/spades/skills/loop/SKILL.md:524 (loop 1.18.0) has `awk '{ last[$1] = $2 }` in the human changes-requested check of Stage 8; it is the only `$<digit>` in any `plugins/spades/skills/*/SKILL.md`. Reference files read with the Read tool, such as skills/setup/reference/gitlab.md:28, are not substituted. Observed on Claude Code 2.1.352 in the `codereview` and `repo` plugins of the ai-skills repository: `case $1 in` arrived as `case PR in`, and `awk '$1 == "hostname" { print $2 }'` arrived with the second and third argument words in place of `$1` and `$2`, while `${1%%:*}` stayed intact. The loop snippet has the same pattern and was not observed rewritten; what an index past the last argument becomes was not determined.

## Why it matters
`/spades:loop` is normally invoked with arguments (`S-…`, or `L-… --promote`), so at the merge gate the agent can read an awk program that is a syntax error or counts the wrong fields. A wrong count can let a PR merge with a human's changes-requested review standing, or pause a clean one. CI cannot see it: `scripts/test/scm-snippets.sh` runs the snippet from the source file, where `$1` is intact.

## Suggested action
Rewrite the snippet so the skill body carries no `$<digit>` (awk `$(1)` and `$(2)`, or move the snippet to `skills/loop/reference/finish-checks.md`, which is read with the Read tool), keep the `github-human-changes-requested` case passing, and add a lint that fails on `$<digit>` in a `skills/*/SKILL.md` body. Related, in a separate repository: the same defect in the ai-skills `codereview` skills `fix` and `loop` and the `repo` skill `pr`.

## Sightings
- 2026-12-18 — while P-behavioural-eval-suite-bWOU; context: learn:bWOU:skill-arguments-replace-shell-positionals; evidence: during the loop's bot-review and ship stages on PR #137, `/codereview:fix` invoked with arguments beginning "GitHub PR <PR URL> (branch …" showed its snippets as `case PR in`, `awk 'PR == "hostname" { print <PR URL> }'` and `(branch == "HEAD"` where its source has `case $1 in`, `awk '$1 == "hostname" { print $2 }'` and `$3 == "HEAD"`, and `/repo:pr` showed `'title: == "ref:"` for the same reason; the Claude Code 2.1.352 binary carries the pattern `\$ARGUMENTS\[\d+\]|\$ARGUMENTS|\$\d+(?!\w)`; `grep -nE '\$[0-9]'` over plugins/spades/skills/*/SKILL.md and plugins/spades/agents/*.md returns skills/loop/SKILL.md:524 alone, and the file is identical on main at 5ff3fc2; branch: chore/behavioural-evals-for-skills; revision: c65c992c104cf08b363bae279e062d962bf01f22.

## History
- 2026-12-18 — GitHub mirror created: issue #139 (https://github.com/ChrisFmlyc/spades/issues/139), labels spades:lead + bug (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key learn:bWOU:skill-arguments-replace-shell-positionals present, body identical to the one sent); find_issue before the create returned no issue and after it returns #139 alone; worker-leads completion check for Learn, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
- 2026-12-18 — Closed as done on branch fix/skill-bodies-keep-shell-positionals (plugin 6.13.2): skills/loop/SKILL.md writes the awk fields as `$(1)` and `$(2)` (loop 1.18.1), `scripts/lint/lint-skill-frontmatter.sh` fails on a bare `$<digit>` in any `skills/*/SKILL.md`, and repo-root AGENTS.md states the rule. The ai-skills side merged as ChrisFmlyc/ai-skills#35 (551d3c5). GitHub issue #139 closes as completed when the fix PR merges.
