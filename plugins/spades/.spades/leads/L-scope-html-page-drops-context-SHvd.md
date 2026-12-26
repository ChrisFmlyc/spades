---
id: L-scope-html-page-drops-context-SHvd
title: The Scope's HTML review page has no place for Context, and the skill and template name their fields differently
project: spades-framework
type: bug
area: plugins/spades/skills/scope/SKILL.md:343-360 (§ worker-html-scope); plugins/spades/skills/scope/template.html:186,255,285,292,299,308,315
effort: small
confidence: high
status: open
created: 2026-12-26
discovered_while: P-remove-shipped-worktrees-kSQt
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/167
linear_issue_id:
---

## What
In HTML mode the human reviews a new Scope on a page that a worker renders. The skill tells the worker which fields to supply, and the template asks for others:

| Part of the Scope | `skills/scope/SKILL.md` supplies | `skills/scope/template.html` asks for |
|---|---|---|
| Context, with its Sources line | `context_html` | nothing: the page has no such section |
| Architectural Constraints | `constraints_html` | `architectural_constraints_html` |
| Risk / Unknowns | `risk_unknowns_html` | `risk_html` |
| Each acceptance criterion | `text`, `checked` | `html` |
| Each dependency and out-of-scope item | `text` | `html` |
| Strategy link | not in the `frontmatter` list | `strategy_link`, which falls back to blank in the embedded frontmatter and to a dash in the property list |

`docs/FRAMEWORK.md § Placeholder substitution and output validation` makes a required field with no value an error that names the field, so a worker that follows both texts writes no page. `§ HTML rendering` says to extend a template that cannot hold the content before rendering (step 4), but its only name check covers block names (step 2), so nothing reports that `context_html` has no place to go.

## Why it matters
The page is what the human reads before confirming a Scope in HTML mode, and what it shows depends on how the worker bridges the names. In 15 Scope pages already rendered in another repository from template v2.0.1, which has these same names, 11 show the Context text under Architectural Constraints, one shows it under Statement of Intent, and three leave it out with no notice. The `.md` record holds the Context section in all 15, and CLI mode is not affected.

## Suggested action
Give the skill and the template one set of field names, add a Context section to the template and its section list, and add `strategy_link` to the fields the skill supplies.

## Sightings
- 2026-12-26 — while P-remove-shipped-worktrees-kSQt, the bot review round on PR #166; context: P-remove-shipped-worktrees-kSQt/bot-review-1; evidence: plugins/spades/skills/scope/SKILL.md:343-360 against plugins/spades/skills/scope/template.html:186,255,275-320, and docs/FRAMEWORK.md:2319-2326,2347-2349,2458-2459; the same names at 6fa3522 on `main` (SKILL.md:338-353; template.html:183,252,272-317), so it predates this Plan; section-by-section text comparison of 15 rendered Scope pages with their `.md` records; branch: feat/remove-worktrees-once-their-work-has-shipped; revision: 76aac85b30c893c2ef2aad62cdc713501811a22f.

## History
- 2026-12-26 — GitHub mirror created: issue #167 (https://github.com/ChrisFmlyc/spades/issues/167), labels spades:lead + bug (both already in the repo); result verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue; worker-leads in the bot review round on PR #166, dispatch mode degraded (mirror operations run in-worker).
