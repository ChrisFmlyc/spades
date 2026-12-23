---
title: A view people approve from draws the file's own characters, and is checked against a real parser from its first task
area: plan
tags: [pane, claude-code-mods, markdown, rendering, fuzzing, testing, spike]
created: 2026-12-23
status: active
public_safe: true
scope_ref: S-show-review-text-in-the-claude-code-pane
plan_ref: P-ship-the-review-pane-68SN
---

## What we learned

The review pane first handed a file's text to Claude Code's own Markdown
drawing and tried to foresee how that would read it. Claude Code's reading
is not documented, so each diff review found another shape the pane got
wrong: a hidden HTML comment, a table cell lost in a code block, code drawn
as a list. The Plan took eleven PARTIAL verdicts before its PASS, and each
of them named text that the pane left out or showed as something else. More
rules for more shapes never ended it. Three changes did:

- The pane draws every character of the file itself, so marks such as `**`
  and `##` stay visible, and it offers the file as written beside the
  laid-out view.
- A checker compares what the pane draws with a CommonMark parser, over
  every Markdown file at hand (1,128) and millions of random ones, and
  planted bugs show that the tests catch each rule being removed.
- The human settled which input counts: the text SPADES writes holds no
  HTML tags, so the pane carries no code for them.

## Why it matters for future work

A Plan for anything that shows a file to a person who then approves it
starts with a spike that answers one question: does the other program's
drawing keep every character, in order? Where that is undocumented, the
Plan draws the characters itself. Its first task includes the comparison
with a real parser on random input, because reviewers find such shapes one
at a time and a checker finds them in minutes. The Plan also names the
input the view has to handle and asks the human about the rest before
delivery. When a second review reports the same class of finding, change
the approach rather than add a rule, as `REVIEW.md § Re-review` asks.
