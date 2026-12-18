---
title: A byte-for-byte comparison proves moved text survived, and says nothing about a rewritten summary or about where pointers now lead
area: plan
tags: [skills, reference-files, refactor, agents-md, verification, review-diff]
created: 2026-12-18
status: active
public_safe: true
scope_ref: S-skill-and-rules-context-budgets
plan_ref: P-context-budget-lint-and-trims-zthj
---

## What we learned

The Plan that brought `loop`, `setup` and the consumer `AGENTS.md` block
within their size limits checked "no rule is lost" by comparing each old
file with the new files block for block. That check passed and the first
evaluation still came back PARTIAL, on two faults it cannot see:

- **A summary drops conditions.** The consumer block went from the full
  phase rules to a summary with citations. The comparison does not apply
  to rewritten text, and the passage list tracked rules, so the sentence
  that scoped them ("The rules below describe manually driven phases")
  went missing. "STOP and wait for human approval" then read as
  unconditional under `/spades:loop`.
- **A move changes what a pointer is.** Stage 8 and Stages 9 to 14 moved
  out of `loop/SKILL.md` word for word, pointers included. A pointer from
  `SKILL.md` to `reference/finish-checks.md` became a pointer from one
  reference file to another, which `PATTERNS.md` § Reference files rules
  out ("One level deep").

The fresh-context diff review found both, and each cost part of a rework.

## Why it matters for future work

A Plan that moves skill text into reference files lists every pointer in
the moved text and says where `SKILL.md` will carry that read. A Plan
that cuts a document to a summary lists the conditions, prefaces and
exceptions that scope its rules, beside the rules themselves, and checks
each against the new text. `scripts/lint/lint-context-budgets.sh` checks
that every reference file is linked from its `SKILL.md`; no lint checks
that a reference file names no other.
