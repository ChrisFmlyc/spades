# Flow — Quick item close

Reached from `SKILL.md` Step 4 for a `Q-<slug>-<suffix>` target. The
flow verifies the PR merged and flips the marker to `shipped`, or drops
the marker when the PR closed unmerged. Quick items are leaf nodes — no
Scope rollup. The Quick branch is already merged, so a commit there
never reaches `main`: the flip travels the same way a Plan's `Shipped`
marker does, through a one-commit bookkeeping branch and PR from `main`
(**B2–B5**).

## Contents

- Q1 — Pre-flight
- Q2 — Probe the PR (two outcome classes; the replacement-PR sub-flow)
- Q3 — Flip to shipped
- Q4 — Drop
- Q5 — Persist, mirror and confirm

## Q1 — Pre-flight

1. **B1**, without its Scope resolution.
2. **Read the marker** `.spades/quick/<Q-id>.md`: `id`, `pr_url`,
   `branch`, `linear_issue_id`, `status`. A marker already at
   `shipped`, with no close-out steps left (`SKILL.md` Step 0), is
   terminal: *"Quick item `<Q-id>` is already `shipped`."*
3. Read the marker from the current checkout; the Quick branch is not
   resumed. Leave the source marker unchanged until Q5: the Q3 edit is
   made in the bookkeeping worktree Q5 prepares, and the Q4 deletion
   waits for Q5's mirror.
4. Print the marker's title and `pr_url`.

## Q2 — Probe the PR

Probe `pr_url` with `review_state` and read it as `docs/FRAMEWORK.md
§ SCM Drivers` normalises it. Dispatch on the verified PR state.

**Probe failure** (as § SCM Drivers defines it) → abort:

> *Couldn't query PR `<pr_url>`. Check `gh auth status` (GitHub) or
> `glab auth status --hostname <gitlab.host>` (GitLab), network, or rate limits, then re-run
> `/spades:close Q-<id>`. The marker is untouched at `status:
> shipping`.*

**Probe succeeded**:

- **`MERGED`** → Q3.
- **`OPEN`** → report that the PR is still open and exit; re-run after
  its state changes.
- **`CLOSED`** → the work may have shipped under a replacement PR.
  Ask: *Update PR — the work shipped under a different
  PR* (sub-flow below) / *Drop the quick item* → Q4 / *Cancel*.

### Replacement-PR sub-flow

1. Prompt free-form for the replacement URL.
2. Validate: a PR URL on the same host and repository as the current
   `pr_url` (`<host>/<owner>/<repo>/pull/<n>` on GitHub,
   `https://<gitlab.host>/<gitlab.project>/-/merge_requests/<iid>` on
   GitLab, where the project path can hold subgroups), and different
   from it. Otherwise re-prompt or *Cancel*.
3. Probe the replacement with the same `review_state` call.
   - **Failure** → *Try a different URL* / *Cancel*.
   - **Success** → carry the replacement as the new `pr_url` (Q3's
     edit writes it) and dispatch on its `state` as above. The original URL survives in the
     `Quick-path opened` audit line.

## Q3 — Flip to shipped

Decide the edit; Q5 writes it to the marker in the bookkeeping
worktree: `status: shipped`, `updated:` today, the
replacement `pr_url` if Q2 supplied one, and append:

```markdown
- YYYY-MM-DD: Shipped (github). PR: <pr_url>. Merge: <merge-sha>. Merged by: <login>.
- YYYY-MM-DD: Shipped (gitlab). MR: <pr_url>. Merge: <merge-sha>. Merged by: <username>.
```

Write the line for the configured `scm:`. The grammar matches the Plan
`Shipped` line, so every `Shipped` entry parses the same way. Continue
to Q5.

## Q4 — Drop

The PR closed unmerged, so the marker never reached `main`: there is
nothing for a bookkeeping PR to delete, and none is opened. Capture
`linear_issue_id` (Q5 needs it) and leave the source marker in place;
Q5 deletes it after the mirror. The Quick branch's commit keeps the
trace. Continue to Q5.

## Q5 — Persist, mirror and confirm

**After Q3.** Land the edit through the shared bookkeeping machinery:

1. **B2** with the description *"ship <Q-id>"* and the preferred name
   `chore/ship-<q-slug>`, where `<q-slug>` is the marker's ID without
   the `Q-` prefix and the suffix, truncated to fit the branch-name limit.
   Apply the Q3 edit to the marker in the returned worktree; it already carries
   `status: shipping` and `pr_url` from the Quick PR. If a replacement
   PR landed the work without the marker, copy the source marker, and the
   source record of any Lead promoted to the item, into the worktree first,
   then apply the edit.
2. **Leads** — with the marker at `shipped`, follow `docs/FRAMEWORK.md
   § Leads handoff → When a Lead's work ships` in that worktree.
3. **B3** with `chore(spades): ship <Q-id>`. One commit: the marker, and each
   Lead that step 2 changed.
4. **B4** — push and open the bookkeeping PR. Its body uses the shared
   B4 shape: `## Summary` (the Quick item shipped, and any Lead closed with
   it), `## Linked artefacts` (the Q-id, its PR and merge SHA, each Lead, and
   the Linear issue if any), `## Files touched` (the marker and each changed
   Lead), and the plain statement that the PR contains audit-trail changes.
5. **B5** — verify that PR merged. The re-run after a human merge is
   `/spades:close Q-<id>`.
6. **B6** — the mirror below.
7. **B7** — remove the item's worktrees.

If any step fails, report persistence as pending with the Q-id, the
bookkeeping branch, the outcome and the mirror metadata. A re-run
continues from that step (`SKILL.md` Step 0).

**After Q4.** Run the mirror below, then delete
`.spades/quick/<Q-id>.md` from the current checkout. Deleting last
means a failed mirror leaves the marker for the re-run.

With `backend: linear` and a `linear_issue_id` (**B6**, after the
bookkeeping commit is on `main` for Q3):

- **After Q3** — issue In Review → Done; comment *"Merged via
  `/spades:close Q-<id>`. Merge: `<merge-sha>` by `<login>`."*
- **After Q4** — issue → Cancelled (or Backlog, per team
  convention); comment *"Quick item dropped — PR closed without
  merging."*

Confirm in one line: `✓ <Q-id> shipped. Merge: <merge-sha>. Bookkeeping:
<bookkeeping-pr-url>.` followed by the Lead lines of step 2 and the worktree
lines of **B7**, or
`✓ <Q-id> dropped. Marker deleted from the checkout; the Quick branch keeps
the trace.`
