---
title: A check that runs through a delegation tool says what it reads when nobody is present
area: plan
tags: [verification, delegation, sub-agents, t3-code, permissions, evaluate, loop]
created: 2027-01-01
status: active
public_safe: true
scope_ref: S-setup-records-multi-agent-instructions
plan_ref: P-multi-agent-instructions-in-setup-mpE2
---

## What we learned

One acceptance criterion was decided by "one run in T3 Code where
`/spades:review` starts its panel on the recorded model". The session started
each reviewer through T3 Code's `delegate_task` on the recorded model
(`gpt-6.3-astra` at high effort) in the tool's narrowest mode,
`approval-required`, which is what stands behind a delegated bundled agent's
read-only limit. In that mode a child's file read waits for a person to approve
it. The runs where a person approved the reads wrote their report. The run the
loop made for its post-evaluation re-check had nobody present: each child
stopped at its first read, the report was never written, and the loop waited on
a task that could not finish (issue #183).

What the run showed without a person was the start call itself: the provider
and model it named, its settings, and its task text (the agent's brief path,
then its tool limit). That was everything the criterion asked about.

## Why it matters for future work

A Plan whose check goes through a harness's delegation tool writes the row's
decider as what the start call shows: the model, the settings and the task
text. A row that needs the child's finished work, such as a written report, is
a Human row, because a person has to be there to approve the child's reads. The
loop re-runs AI rows after bot-review fixes with nobody present, so an AI row
that waits on an approval stalls the merge. When a delegated child has not
answered, read its thread for a pending approval before waiting longer.
