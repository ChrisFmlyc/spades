---
id: L-azure-devops-advanced-security-unsupported-AU7M
title: Azure DevOps Advanced Security has no rules as a security tool, and SPADES has no Azure DevOps SCM driver for it to run on
project: spades-framework
type: feature
area: plugins/spades/docs/FRAMEWORK.md (§ .spades/config schema, `scm:`; § SCM Drivers; § Review tool and security tool); plugins/spades/docs/EXTENDING-SCM.md (§ Adding a driver — the touchpoints); plugins/spades/skills/setup/SKILL.md (§ SCM step; § Security tool step); plugins/spades/skills/loop/SKILL.md (§ Boundaries)
effort: large
confidence: high
status: open
created: 2026-12-04
discovered_while: pr-132-wiz-security-tool
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/134
linear_issue_id:
---

## What
The human's setup menu of 2026-12-04 names Azure DevOps Advanced Security as one of three pick-one security tools, beside Wiz Code and GitHub Advanced Security (L-github-advanced-security-unsupported-VCsY). SPADES has no rules for it and no SCM it could run on: `scm:` is `github`, `gitlab` or `local-git` (docs/FRAMEWORK.md § .spades/config schema and § SCM Drivers), and `/spades:setup`'s SCM step offers those three. The only security-tool rules are Wiz Code's (skills/loop/SKILL.md § Boundaries). PR #132 adds `security_tool: wiz | other | none` and ends at Wiz Code.

## Why it matters
GitHub Advanced Security for Azure DevOps is understood to work on Azure Repos, so this option appears to depend on an Azure DevOps SCM driver that SPADES lacks; offered at setup without one, it would record a tool that no driver reads. The gap is verified from the repository (confidence high). The dependency is stated from general knowledge and was not checked against Microsoft's documentation (confidence medium). A team on Azure DevOps has `scm: local-git` only, which has no review-request flow and where `security_tool:` reads `none`.

## Suggested action
Confirm against Microsoft's documentation where Azure DevOps Advanced Security runs and how its results reach a pull request. Then choose between:
- an Azure DevOps SCM driver per docs/EXTENDING-SCM.md § Adding a driver (config block, operation columns, setup option, ship driver file, loop probes), with the security-tool rules built on it;
- a statement at setup that the tool is unavailable with the configured `scm:`.
On either route, setup's security-tool step offers only the tools the configured `scm:` supports.

## Sightings
- 2026-12-04 — while pr-132-wiz-security-tool (PR #132, https://github.com/ChrisFmlyc/spades/pull/132, teaching /spades:loop and /spades:setup about Wiz Code); context: pr-132-wiz-security-tool/menu-1; evidence: the human's setup menu, "wiz code vs azure devops advanced security vs github advanced secuirty (pick one) - security tool", optional, alongside a review tool (CodeRabbit or Greptile), and their choice "A Lead for each now" when asked when the other two tools should be supported; at the revision below, plugins/spades/docs/FRAMEWORK.md:320,339-340,761-765, plugins/spades/docs/EXTENDING-SCM.md:126-183, plugins/spades/skills/setup/SKILL.md:128-148 and plugins/spades/skills/loop/SKILL.md:790-800, and a search of plugins/spades for "azure devops" and "advanced security" that returns nothing; PR #132's uncommitted edits in the working tree (plugins/spades/docs/FRAMEWORK.md § Review tool and security tool; plugins/spades/skills/setup/SKILL.md § Step 5 — Security tool), which record `security_tool: wiz | other | none` and `none` under `scm: local-git`; branch: feat/loop-wiz-false-positives-and-bot-status; revision: 94614360ce1c1a270145ae80e2326e38d031f7c5 plus uncommitted edits.

## History
- 2026-12-04 — GitHub mirror created: issue #134 (https://github.com/ChrisFmlyc/spades/issues/134), labels spades:lead + feature (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key pr-132-wiz-security-tool/menu-1 present, body identical to the one sent); find_issue and keyword searches ("advanced security", "azure", "code scanning", "codeql", "security tool") found no earlier issue; worker-leads, capture requested by the human during PR #132, mirror operations run in-worker.
