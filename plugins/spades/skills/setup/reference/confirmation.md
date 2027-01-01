# Confirmation — the block Step 17 prints

`/spades:setup` Step 17 prints this once every earlier step has run.

---

## Step 17 — Confirm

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
✓ Agents:         2 instructions recorded
✓ Migrated:       1 project, 3 scopes, 11 plans → Linear      # Step 9 walked
                  (4 learnings stayed local by design)
✓ Config:         .spades/config
✓ Version:        plugin <plugin-version>, rules <agents-version>
✓ Updated:        AGENTS.md (marker block re-stamped v2.0.0 → v<agents-version>)
✓ Created:        ARCHITECTURE.md, PATTERNS.md, ANTI-PATTERNS.md, REVIEW.md  (templates)
✓ Review bot:     .coderabbit.yaml created (chill, reviews requests into the default branch only, lists REVIEW.md)   # review_tool: coderabbit
○ Skipped:        INTENT.md (run /spades:intent to scaffold)

Next steps:
  /spades:intent           — fill INTENT.md with real content
  /spades:architecture     — fill ARCHITECTURE.md
  /spades:patterns         — fill PATTERNS.md
  /spades:anti-patterns    — fill ANTI-PATTERNS.md
  /spades:review-rules     — tune REVIEW.md's default review rules
  /spades:scope <title>    — start a new Scope
```

The `Agents:` line compares as Step 8 does, with the record and the
section as their files held them before the run. It reads
`<n> instructions recorded` for a list that is new or differs from the
record, `<n> instructions (unchanged)` for a record that stands,
`removed` for a record that was removed, and `none` where there was no
record and none was made. Where the list left the record as it was and
Step 15 changed the section, the line ends `; section in AGENTS.md` and
what happened to it: `added`, `rewritten to match` or `removed`.

A skipped migration reads `○ Migration: skipped — local artefacts
stay on disk; new Linear-side work starts empty.`

A complete `PATTERNS.md` that Step 16 reported with nothing under
Verification adds `○ Verification:   nothing listed in PATTERNS.md
(/spades:patterns adds the steps)`.

The `Review bot:` line names each file the run created or changed and
what it did, in the words of that bot's brief line in
`/spades:review-rules` § Connecting the review bot; with
`review_tool: greptile` it starts `.greptile/ created`. A file that was
already there and that this run left as it was reads `(unchanged)`.

When Step 11 leaves the chosen project inactive, its line names the
project the config keeps (`none`, or the prior one marked
`(unchanged)`) and, in brackets, the chosen project's state and Step
11's retry: `✗ Active project: none   (<slug> created, Linear binding
failed — re-run /spades:setup and choose <slug>)`.
