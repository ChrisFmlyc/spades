---
title: A skill the eval suite does not cover is planned with practice runs in throwaway repositories
area: plan
tags: [skills, testing, evals, rehearsal, git-worktrees, loop, close]
created: 2026-12-26
status: active
public_safe: true
scope_ref: S-remove-worktrees-once-their-work-has-shipped
plan_ref: P-remove-shipped-worktrees-kSQt
---

## What we learned

No eval case runs Close or the loop, so passing evals said nothing about this
change. What tested it was a set of small throwaway repositories, each built
into one state (a staged edit, an archived Project, an old `repo` plugin), with
a stand-in `gh` and the real `/repo:sync` script. An agent that had not seen the
change followed the skill text in each one, and a script compared the result
with the expected one. After the lints, the diff reviews and a CodeRabbit round
had come back clean, these runs still found that the loop never fetched before
it decided where to resume, and that the commands Close printed for clearing a
file left out the worktree they had to run in. The reviews found what the runs
did not, such as a staged deletion that counted as nothing staged, so neither
replaces the other.

## Why it matters for future work

A Plan that changes a skill with no eval case, above all one that deletes or
moves work, lists its practice runs as a task: one repository for each state the
rule names, the expected result written down before the run, and a script that
checks it. Ask each agent for the sentences that made it guess, because most of
the wording fixes came from that list. Have it follow the printed instructions
as the person would, then run the skill again. Keep the skill text unchanged
while a run is under way.
