---
title: A mark that keeps work for the human is planned through the human gate and every routing that acts on it
area: plan
tags: [human-gate, routing, evaluate, contracts, diff-review, verification]
created: 2026-12-19
status: active
public_safe: true
scope_ref: S-project-verification-procedure
plan_ref: P-verification-section-and-readers-RGY5
---

## What we learned

The Plan for `PATTERNS.md § Verification` let `/spades:patterns` keep
commands that deploy or publish off its own drafting run, and said
nothing about who runs such a step later. The security review found
that Evaluate under the loop would run it as an ordinary AI row. The
first fix added a `(human)` mark and cost a second rework, because the
mark was written as the agent's safety judgement and three passages
already decided the same question another way:
`docs/FRAMEWORK.md § The human gate` assigned a human row only when no
agent can run the check, Evaluate's AI routing had no way to hold a
Human row or pause on it, and `/spades:deliver` ran task Tests without
reading the new section. The version that passed made the mark the
human's own choice, recorded in a project document as
`REVIEW.md § Human Sign-off` paths already are, named that in § The
human gate, turned Evaluate hybrid for the row as it does for `QH`, and
kept the step out of every task's Tests.

## Why it matters for future work

A Plan that adds a rule about who runs or decides something lists, in
its Technical Approach, each place that already answers that question:
§ The human gate, the loop's § Routing, Evaluate's routing and hand-off
lines, and every skill that runs the thing. It says how the new rule
reaches each one, and it reuses an existing route (a Human row, `QH`,
a project document's reservation) where one fits. A limit a skill
applies to its own run is checked against the later skills that run the
same command.
