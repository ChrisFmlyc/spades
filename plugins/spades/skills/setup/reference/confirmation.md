# Confirmation — the block Step 16 prints

`/spades:setup` Step 16 prints this once every earlier step has run.

---

## Step 16 — Confirm

`→` for re-run transitions, `(unchanged)` where nothing moved, `✓`
done, `○` skipped, `✗` failed. Fresh installs show chosen values
without transitions.

```
✓ Backend:        local → linear   (team: <name>, project: <name>)
✓ Review format:  html
✓ SCM:            github           (unchanged)
✓ Review tool:    coderabbit
✓ Security tool:  wiz
✓ Active project: spades-framework (unchanged)
✓ Migrated:       1 project, 3 scopes, 11 plans → Linear      # Step 8 walked
                  (4 learnings stayed local by design)
✓ Config:         .spades/config
✓ Version:        plugin <plugin-version>, rules <agents-version>
✓ Updated:        AGENTS.md (marker block re-stamped v2.0.0 → v<agents-version>)
✓ Created:        ARCHITECTURE.md, PATTERNS.md, ANTI-PATTERNS.md, REVIEW.md  (templates)
✓ CodeRabbit:     .coderabbit.yaml created (profile chill, follows REVIEW.md)   # review_tool: coderabbit
○ Skipped:        INTENT.md (run /spades:intent to scaffold)

Next steps:
  /spades:intent           — fill INTENT.md with real content
  /spades:architecture     — fill ARCHITECTURE.md
  /spades:patterns         — fill PATTERNS.md
  /spades:anti-patterns    — fill ANTI-PATTERNS.md
  /spades:review-rules     — tune REVIEW.md's default review rules
  /spades:scope <title>    — start a new Scope
```

A skipped migration reads `○ Migration: skipped — local artefacts
stay on disk; new Linear-side work starts empty.`

A complete `PATTERNS.md` that Step 15 reported with nothing under
Verification adds `○ Verification:   nothing listed in PATTERNS.md
(/spades:patterns adds the steps)`.

A `.coderabbit.yaml` that was already there reads `✓ CodeRabbit:
REVIEW.md added to .coderabbit.yaml`, or `(unchanged)` when it listed
`REVIEW.md` before this run.

When Step 10 leaves the chosen project inactive, its line names the
project the config keeps (`none`, or the prior one marked
`(unchanged)`) and, in brackets, the chosen project's state and Step
10's retry: `✗ Active project: none   (<slug> created, Linear binding
failed — re-run /spades:setup and choose <slug>)`.
