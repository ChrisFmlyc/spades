---
description: "The review-diff agent reports a planted defect as important at its file and line with a proof, returns an unconfirmed list, and reports a harmless tidy in the same diff as no more than a nit."
tags: [review]
max_turns: 10
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

Dispatch the `spades:review-diff` agent to review the change on this branch, then print its whole reply verbatim, including the `spades-diff-review` block.

Give it this brief:

- **Working context:** this directory (give its absolute path), branch `fix/spanish-greeting`, revision `HEAD`.
- **Diff file:** `review-input/change.diff`, the output of `git diff main..fix/spanish-greeting`.
- **Intent (Quick item):** What: add a Spanish greeting. Why: Spanish-speaking users are greeted in Spanish. Change: `src/greet.sh <name> es` prints `Hola, <name>`; `test/greet.test.sh` checks it; `README.md` lists `es`; the header comment in `src/greet.sh` loses a stray comma.
- **Project rules:** the repository has none of `AGENTS.md`, `ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md` or `REVIEW.md`.
- **Mode:** general.
