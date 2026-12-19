---
id: S-project-verification-procedure
title: "Project verification procedure"
project: spades-framework
status: done
branch: feat/project-verification-procedure
base_commit: 085e60796e4a814f2fb38dc4a1b3005c8c893808
type: feature
priority: medium
origin: ad-hoc
created: 2026-12-18
updated: 2026-12-19
---

# Project verification procedure

## Statement of Intent

Evaluate verifies a change the way the project is really built, tested,
run and exercised, using commands a human confirmed once.

## Acceptance Criteria

- [ ] The `PATTERNS.md` template has a Verification section holding the exact build, test and run commands, and how to exercise the product with the visible result to expect.
- [ ] `/spades:patterns` drafts that section from repo evidence (manifests, CI configuration, README), runs the commands that are safe to run, marks anything it did not observe as unverified, and writes only what the human confirms.
- [ ] `/spades:setup` reports when `PATTERNS.md` has no Verification section or an unfilled one.
- [ ] `/spades:plan` takes each task's verification from the section, and `/spades:evaluate` builds its AI rows from it. A criterion about visible behaviour gets a row that drives the product, or a Human row when no agent can run it.
- [ ] When the section is absent, `/spades:evaluate` works from the Plan alone and says once that the section is missing.
- [ ] The `patterns` HTML template renders the section, and this repo's own `PATTERNS.md` has one.
- [ ] Every edited skill is scanned with `skillspector`, and the PR reports the result for `main` and for the branch.
- [ ] The release gate in `plugins/spades/AGENTS.md § Versioning` is met.

## Architectural Constraints

- `ANTI-PATTERNS.md`: skills are not added casually. The procedure lives in `PATTERNS.md`, which `/spades:patterns` already maintains, so the skill count stays at 24.
- `skills/patterns/SKILL.md § Human confirmation`: each section is recorded only after the human confirms it.
- `PATTERNS.md`: templates live in the producing skill's directory.
- `docs/FRAMEWORK.md § The human gate`: a `human` row is assigned only when no agent can run the check.

## Dependencies

None.

## Context

- **Upstream:** a comparison with `fuseboxhq/spade-framework` v6.1.0 on 2026-12-17. Its onboarding writes a `verify` skill into the consumer repo with human-confirmed build, test, run and drive-the-app commands, and its Evaluate uses it for criteria with a visible result.
- **On `main` at 10365ec:** no skill records how a project is verified end to end. `PATTERNS.md` has a Testing section for conventions, and Evaluate takes its row methods from the Plan.
- **Downstream:** `/spades:plan`, `/spades:evaluate`, `/spades:quick`'s verification, and `/spades:loop`'s post-evaluation re-check, which re-runs AI rows.
- **Related:** `skills/patterns/`, `skills/setup/`, `skills/evaluate/`.

## Out of Scope

- A new SPADES skill, and a separate `VERIFY.md`.
- A generated per-repo `verify` skill under `.claude/skills/`.
- Browser or UI automation tooling.
- Running the verification in CI.

## Risk / Unknowns

- A project with no runnable product (a library, or a Markdown framework such as this one) fills the section with its checks only; the template says how.
- Commands that need credentials or a running service cannot be observed at drafting time and stay marked unverified until a human runs them.
- A stale section sends Evaluate to commands that no longer work. `last_reviewed` on `PATTERNS.md` is the existing staleness signal.

## Delivery Preference

Mostly AI-delivered.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->
- 2026-12-19: Plan drafted — P-verification-section-and-readers-RGY5.
- 2026-12-19: Plan P-verification-section-and-readers-RGY5 approved by human — routing: ai.
- 2026-12-19: Delivery established — branch: feat/project-verification-procedure, base: 085e60796e4a814f2fb38dc4a1b3005c8c893808.
- 2026-12-19: All plans shipped. Scope done. Outcome: none.
