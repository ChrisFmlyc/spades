# Evaluate sign-off — who confirms the verdict

`/spades:loop` Stage 5, entered when `/spades:evaluate` has run its AI
rows. Pause numbers are those of
[`../SKILL.md § Pauses`](../SKILL.md#pauses).

---

## Stage 5 — Evaluate sign-off

### 5A — Human rows pending (the human gate)

Print one block, start the intake of any request held under
[`../SKILL.md § Requests during the run`](../SKILL.md#requests-during-the-run),
then end your turn:

```
⏸ Loop paused — <n> check(s) need you.

  Plan:     P-<plan-id> — <title>
  Scope:    S-<scope-slug>
  AI rows:  <p>/<q> PASS
  Yours:    <each Human row: id, criterion, method>
            <one line each: the reason it is yours, such as that no
             agent can run it, which project document keeps it for
             you, or that you chose to run it yourself>
            <each diff-review finding that awaits your decision:
             its row and id, what it says, and how it was answered>
  Review:   <.spades/evaluations/<…>-plan.html — open in your browser>
            (CLI mode: .spades/.tmp/<…>-verification-plan.md)

  Run those when it suits. I'm here while you do — ask me anything:
  why a row passed, what a command actually output, what a failure
  means, or to re-run a check.

  Tell me what you found and I'll compile the verdict for you to
  confirm, then take it through ship, review, merge, and close-out.
```

The pause is a free conversation, so it asks no structured question.
Answering questions and re-running AI rows keeps the stage where it
is; the human's own results advance it. When they report back,
re-enter `/spades:evaluate` at its resume step and let the human
answer its questions on the Human rows and on the findings that are
theirs to decide, with what they told you as the proposed answers.
Once every Human row has a result, the human
answers the verdict confirmation; then append `Loop — evaluate
sign-off: human (<n> human-verified row(s)).` Rows left `pending`
keep the loop at 5A: pause again as above for them.

### 5B — Every row AI-verified

Check the derived verdict against the evidence you captured, fixing
any row it contradicts and letting the skill re-derive. Then answer
the confirmation with *Confirm*, let the skill write it, append
`Loop — evaluate sign-off: AI (all <n> rows AI-verified).`, print
`○ Verdict <verdict> confirmed (all <n> rows AI-verified)`, and
continue into Stage 6 in the same turn.

### Verdicts other than PASS

- **PARTIAL** → the skill rolls the Plan back to `delivering`.
  Append `Loop — rework <n>/2 …` and return to Stage 3. PARTIAL
  reworks and Stage 8's re-check reworks share one count; a third
  rework on the same Plan is Pause 6.
- **FAIL** → end the run per the skill's After-verdict brief; pause.
