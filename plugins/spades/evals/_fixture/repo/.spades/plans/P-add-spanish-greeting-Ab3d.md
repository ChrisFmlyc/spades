---
id: P-add-spanish-greeting-Ab3d
id_suffix: Ab3d
scope: S-add-spanish-greeting
title: "Add Spanish greeting"
depends_on: []
status: draft
delivery: undecided
evaluation: undecided
deliverable_type: code
created: 2026-12-18
updated: 2026-12-18
---

# Add Spanish greeting

## Technical Approach

Add an `es` branch to the `case` in `src/greet.sh`, a check for it in
`test/greet.test.sh`, and the language in `README.md`.

## Risks & Assumptions

- Assumption: the greeting is "Hola, <name>".

## Tasks

### Task 1: Add the `es` greeting
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** none
- **Description:** `src/greet.sh <name> es` prints `Hola, <name>`.
- **Approach:** Write the check first, then add the `case` branch.
- **Tests:** `test/greet.test.sh` passes with the new check.

### Task 2: Document the language
- **Posture:** straight-through — one line of documentation.
- **Effort:** brief
- **Depends on:** Task 1
- **Description:** `README.md` lists `es`.
- **Approach:** Edit the language list.
- **Tests:** The README names `en`, `fr` and `es`.

### Task 3: Run the checks
- **Posture:** straight-through — a single command.
- **Effort:** brief
- **Depends on:** Tasks 1 and 2
- **Description:** Run `test/greet.test.sh`.
- **Approach:** Run it from the repository root.
- **Tests:** It exits 0.

## Delivery Sequence

1. Task 1
2. Task 2 (depends on Task 1)
3. Task 3 (depends on Tasks 1 and 2)

## Testing & Verification

`test/greet.test.sh` exits 0 and prints the Spanish check.

## Audit Trail

