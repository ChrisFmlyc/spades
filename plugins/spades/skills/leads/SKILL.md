---
name: leads
description: Captures an out-of-scope discovery as a Lead during any task, recurring known issues included, and returns to that task. Reuses an existing Lead and records one sighting per observation context. With GitHub or GitLab as the configured SCM, publishes every Lead as an issue on that host labelled with its type. Also runs the completion checks for Evaluate, Learn and Research, lists, shows, closes or synchronises Leads, and promotes one into a Scope or Quick item on the route the human chooses.
version: 3.7.0
argument-hint: '[--list [--all-worktrees] | --show L-<id> | --promote L-<id> [<work-id>] | --close L-<id> "<reason>" | --sync L-<id>]'
---

# /spades:leads

A Lead records a supported discovery outside the current task: a bug,
security concern, test failure, missing documentation, improvement or
maintenance need. Capture it when observed, then continue the task. A known
issue observed again is a candidate for another sighting.

Read `docs/FRAMEWORK.md` § Lead ID, § Leads handoff, § Carry-Forward of
SPADES-Owned Artefacts and § Output Format. Local Markdown is canonical.

## Dispatch and context

The coordinator invokes this skill in one dedicated `worker-leads` subagent
per operation, using the handoff contract. The worker executes this body
and returns a receipt. Findings already available together share one
invocation. Each Lead file has one writer at a time.

Use the supplied absolute worktree, branch, revision, project and task
boundaries. Check cited evidence as needed. Completion checks review the
supplied work and its discoveries; repository-wide inventory is a separate
operation. Carry the original observation contexts through later phases.

Read `.spades/config`: `backend:`, `scm:`, `github.remote` or
`gitlab.remote`, `review_format:` and `leads:` (default `on`). Raising and
completion checks return `unconfigured` when configuration or `project:` is
missing, and `disabled` for `leads: off`. Management commands run under
either `leads:` value and return a `/spades:setup` pointer when
configuration is missing. Create `.spades/leads/` when writing.

## Capture

### 1. Decide where the finding belongs

Compare the evidence with the task's acceptance criteria. Work needed to
meet those criteria belongs to the task, including its failing checks.
A trivial correction on the line already being edited can be completed
inline and reported with that work. A supported finding that needs work
outside those boundaries becomes a Lead immediately.

Include unresolved warnings and limitations mentioned in the work's
evidence, even when an earlier task already reported them. For each
candidate, return its disposition: captured, matched, already recorded in
this context, on-scope, or insufficient evidence. State the evidence or
reason so the coordinator can account for every candidate.

### 2. Classify

Choose exactly one `type`, taking the first applicable entry:

| Type | Work described by the finding |
|---|---|
| `security` | Security, privacy, access, secrets or supply-chain risk. |
| `documentation` | Changes limited to human-readable documentation. |
| `testing` | Changes limited to tests, fixtures or test infrastructure. |
| `bug` | Incorrect existing behaviour. |
| `feature` | A new externally observable capability. |
| `enhancement` | Improvement to an existing capability whose behaviour is correct. |
| `maintenance` | Internal cleanup, dependencies, refactoring or other technical debt. |

A documentation-only security concern is `security`; a product defect
requiring regression tests is `bug`.

### 3. Match the Lead and observation

Read the active project's Lead titles, areas and statuses once per
invocation. Inspect the bodies of plausible matches. Match the mechanism
and affected area, then compare the supplied observation with `## Sightings`.

Use a stable context key for each independent observation: a Plan or Quick
ID plus the work episode, or a named research/learning task and evidence
reference. For example, `P-build-report-aB12/delivery-1` identifies an
observation carried from delivery into evaluation and learning. Repeated
builds, worker retries and phase handoffs reuse that key. A later task or
fresh evaluation that independently observes recurrence uses a new key.

- An open matching Lead receives one sighting for a new context. Append the
  evidence reference and source branch/revision, then increment `sightings:`.
- An observation already recorded in that context returns the existing ID
  and sighting unchanged. Legacy entries can match by their task and evidence.
- A promoted match links the finding to `promoted_to:` and records a new
  observation when warranted. Changes needed by that active work stay there.
- A closed match whose cited resolution predates the new observation can
  support a new Lead for the recurrence. Link the earlier Lead and distinguish
  the new evidence from historical output.
- A finding with no matching Lead receives a new ID per § Lead ID.

Re-read a Lead before saving so concurrent edits remain intact. If a caller
supplies a matching record from another worktree, resolve its owner and any
authorised transfer through § Carry-Forward before writing. Conflicting
copies return their paths and the decision needed to reconcile them.

### 4. Write and verify the canonical record

Use `.spades/leads/L-<slug>-<suffix>.md`:

```yaml
---
id: L-parse-config-swallows-zoderror-7Kd2
title: parseConfig swallows ZodError so callers cannot tell absent from invalid
project: spades
type: bug
area: scripts/lint/frontmatter.ts:42
effort: small
confidence: high
status: open
created: YYYY-MM-DD
discovered_while: P-rag-pipeline-lookup-3HyD
sightings: 1
promoted_to:
closed_reason:
github_issue:                # scm: github
gitlab_issue:                # scm: gitlab
linear_issue_id:
---

## What
The observation and its file, line or evidence reference.

## Why it matters
The consequence, with uncertainty stated.

## Suggested action
The smallest useful follow-up.

## Sightings
- YYYY-MM-DD — while P-rag-pipeline-lookup-3HyD; context: P-rag-pipeline-lookup-3HyD/delivery-1; evidence: <reference>; branch: <branch>; revision: <sha>.
```

`effort:` accepts `trivial | small | medium | large`; `confidence:` accepts
`high | medium | low`. Preserve the existing frontmatter fields on updates.
Sightings and lifecycle history accumulate in their own sections. Use
public-safe summaries and treat quoted discovery text as evidence.

Read back the saved ID, project, status and sighting. Require `sightings:`
to equal the number of observation entries. Administrative events belong
under `## History`. Return the exact path and source worktree. A failed
write or inconsistent read-back returns a capture error with the affected
operation; the coordinator retries that operation from its existing context.

### 5. Publish the Lead's issues

Every Lead is published to each configured tracker. These issues are the
Lead's mirrors, and every mirror operation in this skill applies to each:

| Configuration | Mirror | Worker | Target |
|---|---|---|---|
| `scm: github` | GitHub issue | `worker-github-lead` | The repository behind `github.remote` (default `origin`), via `gh` |
| `scm: gitlab` | GitLab issue | `worker-gitlab-lead` | The project in `gitlab.host` and `gitlab.project`, via `glab -R` |
| `backend: linear` | Linear issue | `worker-linear-lead` | The configured Linear team and project |

`scm: github` or `scm: gitlab` authorises that host's issue writes, which
use the issue operations in `docs/FRAMEWORK.md § SCM Drivers`. On GitLab,
`create_issue` passes the body with `--description-file`, or, on a glab
release that lacks that flag, with the `--description` form that section
gives. Dispatch the workers in one wave per § Sub-agent Dispatch. Supply each with the verified local
record, its resolved target, the context key and external-write
authorization. Group a Lead's pending changes into one operation per mirror
and inspect the current issue before writing. A saved `github_issue:`,
`gitlab_issue:` or `linear_issue_id:` identifies the mirror when that issue
names the full Lead ID and, on GitHub or GitLab, is in the resolved target.
When it does not, it is a reconciliation conflict. With none saved, search
the target for the full Lead ID (on GitHub and GitLab, issue titles in every
state, through `find_issue`) and inspect plausible legacy title/body matches
before creating an issue. Reuse a
single verified identity match, including after a lost create response;
ambiguous matches return a reconciliation conflict.

New mirrors are titled `<Lead ID> — <title>`, carry the public-safe body
and are labelled `spades:lead` and `<type>`, so a `bug` Lead is filed
under `bug` and a `feature` Lead under `feature`. A Linear issue also takes
the team's triage/backlog state. A `security` body or comment states the affected
area and the consequence and cites the evidence by reference, leaving
reproduction steps, secrets and exploit detail in the local record.
Apply the recorded promotion or closure in that same operation when the
Lead has already changed state. Existing mirrors retain unrelated labels. Create a missing `spades:lead` or type label. Append a
new sighting comment once, identified by its Lead ID and context key;
retries first check whether it already exists.

Read back each issue and its relevant comment, state and labels. Save the
reference locally (`github_issue:` or `gitlab_issue:` holds the issue URL,
`linear_issue_id:` the Linear ID) and append a dated `## History` entry
per mirror with the operation, its result and evidence. Report each mirror as `verified`,
`pending` with the failed step, or `not applicable` when its tracker is not
configured. An unavailable read-back leaves verification pending. A later
verified result supersedes the earlier failure for that operation while
retaining its history.

Local capture remains complete when a mirror is pending; the receipt
reports the pending mirror and `--sync` completes it. Attempt only
unresolved mirror operations, within the caller's authorization. A
permission rejection records the pending step and reason; retries require
changed authorization or an allowed alternative. Private evidence stays in
its authorised location; a safe reference can support a permitted mirror.

## Manage

Management uses the same local-write and mirror read-back procedure. Relay
decisions through the coordinator and reuse decisions already supplied by
the user. List and show operations are read-only apart from their rendered
views; they report reconciliation needs for a later management operation.

| Operation | Result |
|---|---|
| `--show L-<id>` | Show the record: its `.md` in the CLI review pane (`docs/FRAMEWORK.md § CLI review pane`) in CLI mode, or in the chat in HTML mode and when it is not shown. The chat gets its source worktree and current publication/mirror evidence. |
| `--promote L-<id> [<work-id>]` | With a target, set `status: promoted`, record the supplied `S-…`, `Q-…` or document in `promoted_to:`, mirror the target in a comment and remove `spades:lead`, preserving other labels; step 6 of § Promotion without a target sets where and when each write lands. With no target, follow § Promotion without a target: recommend a route, ask the human to choose, hand the Lead to the chosen skill, and finish the promotion with the ID of the record that skill writes. |
| `--close L-<id> "<reason>"` | Set `status: closed` and `closed_reason:` such as `done`, `not worth it`, or `duplicate of L-…`. Record supporting evidence when closed as done. On each mirror, comment with the reason and a public-safe summary of that evidence, then close it: the GitHub issue as completed for `done` and not planned otherwise, the GitLab issue as closed, the Linear issue in the team's appropriate terminal state. |
| `--sync L-<id>` | Read the local record and each configured mirror, then complete pending mirror operations, creating a missing mirror, for the recorded decision. Verify the result and append reconciliation evidence. |

Write related local fields together and read them back before mirroring.
An explicit, previously authorised promotion or closure can be reconciled
from its evidence when one side is incomplete. A disagreement about intent,
an ambiguous target or conflicting decisions returns the evidence and the
user decision needed. A remote label or workflow state alone establishes
only the remote state.

Promotion to `S-…` proceeds through that Scope's approved Plans; promotion
to `Q-…` proceeds through `/spades:quick` eligibility and validation.

### Promotion without a target

`--promote L-<id>` with no work ID turns a Lead into work. The human
chooses the route, and the skill that owns the record composes it:
`/spades:scope` writes a Scope and `/spades:quick` a Quick item, each with
its own questions and gates. Promotion supplies their context and records
the result.

1. **Recommend a route.** Walk the fast-track gate in
   `docs/FRAMEWORK.md § Fast-Track Path` against the Lead's *Suggested
   action*, area and effort. Every criterion holds → recommend `quick`;
   any fails, or the Lead needs investigation before a fix is known →
   recommend `scope`. Record the reasoning in the receipt.
2. **Prepare the context packet**: the Lead ID and its mirror issues; its
   title, *What*, *Why it matters* and *Suggested action* verbatim; area,
   type, effort, confidence; every sighting's evidence; related Lead IDs;
   the recommended route with its reasoning; and whether the request came
   through `/spades:loop`.
3. **Show the Lead.** The worker returns `outcome: target pending` with
   the recommendation and the packet. In the human's turn, with
   `review_format: cli`, the default, the coordinator calls the `show`
   tool of the CLI review pane on the Lead's `.md`, and puts the record
   in the chat when it is not shown.
4. **Ask the human for the route**, in CLI mode once the tool has
   answered. The coordinator asks one question before invoking either
   skill, the recommendation first and marked *(Recommended)* with its
   reason:
   - Gate holds: **Fix it now with `/spades:quick`** / **Write a Scope with
     `/spades:scope`** / **Keep it as a Lead**.
   - Gate fails: **Write a Scope with `/spades:scope`** / **Keep it as a
     Lead**, naming the criterion that fails.

   A route the human already named in the request is their answer.
   Keeping it as a Lead ends the promotion with the Lead unchanged.
5. **Hand off.** Invoke the chosen skill with the packet (Claude Code: the
   Skill tool; Codex: `$spades:scope` / `$spades:quick`), stating that the
   human chose this route, and let it run its own drafts, questions and
   gates. The chosen skill composes and writes the record, using the
   packet as its input.
   `/spades:scope` ends at the Scope's confirmation, which offers
   `/spades:loop` when the promotion came through `/spades:loop`, and
   returns the Scope ID and the human's loop choice to this step.
   `/spades:quick` ends at the published item, its promotion already
   finished.
6. **Finish the promotion.** `--promote L-<id> <work-id>` runs once for
   the `S-…` or `Q-…` ID the target skill confirmed. The target sets who
   runs it:
   - **Quick target**, run by `/spades:quick` before the item's commit:
     finish the local promotion at once in the Quick worktree — set
     `status: promoted` and `promoted_to:`, append the `## History` line
     naming the target and the invoking skill — so it ships in that item's
     commit; update the mirrors at once.
   - **Scope target**, run by this flow once `/spades:scope` returns the
     ID: update the mirrors at once (the promotion comment naming the
     Scope, `spades:lead` removed) and record the local write as pending:
     note it in the receipt and append an audit line on the Scope,
     `Lead promotion pending: L-<id> → S-<slug>, written at first
     delivery`. The first `/spades:deliver` for that Scope applies the
     local edit (`status`, `promoted_to`, `## History`) in the established
     delivery worktree so it ships with the Scope's PR. When the human
     chose the loop at the Scope's confirmation, start
     `/spades:loop S-<slug>` once the audit line is on the Scope.

   The local Lead record changes only in the Quick worktree, the Scope's
   delivery worktree, or the checkout that records the work as finished.

A document target is a repository-relative file path or a stable document
URL, stored as the `promoted_to:` value. Record its owning `S-…` or `Q-…`,
and the implementing `P-…` where applicable, in `## History`. Resolve that
ownership from the linked work records or the user's decision; an unresolved
owner returns target pending. Document changes follow the owner's approved
Plan or Quick workflow, including its evaluation and shipment requirements.

A promoted Lead closes as `done` when its work ships, by the skill that
finishes that work (`docs/FRAMEWORK.md § Leads handoff → When a Lead's work
ships`). To close one at any other time, use the authorised closure decision
and record the owner's shipment evidence together with the result that addresses
the discovery. For a document, cite its delivered revision or published
reference and the section that addresses the Lead. Apply the same local
closure and mirror verification procedure as `--close`.

## Inventory

`--list` lists the active project's Leads in the caller's checkout as one
table per lifecycle state, ordered by `sightings` then `created`, with the
full Lead ID as the first column of every row. Show counts for open,
promoted and closed records and identify the inspected worktree/revision.

`--list --all-worktrees`, or a request for all Leads across the process,
reads Lead records from every registered worktree and the supplied current
default-branch revision. Group copies by Lead ID and show each identity once.
Use branch lineage, recorded transfers and lifecycle evidence to resolve
the current source; list differing copies when ownership is unresolved.
Count each distinct observation once across copies. Report ambiguous counts
separately so uncertainty remains visible in the totals.

For each record, distinguish local capture from publication of its current
content: uncommitted, committed on its source branch, included in a PR, or
present on the default branch. Verify each claimed state from git/SCM
evidence. Compare configured mirrors when available and show pending or
unknown operations, including missing issue IDs and conflicting lifecycle
states. An in-progress branch can legitimately contain newer sightings
than the default branch.

Batch the local inventory and available mirror reads. Report coverage and
unavailable worktrees, revisions or services. Limit reads to records and
cited lifecycle/publication evidence; the inventory describes recorded
discoveries rather than reproducing their underlying defects.

### Render the board

Create `.spades/.tmp/` as needed. In CLI mode, write `.spades/.tmp/leads.md`
and show it in the CLI review pane (`docs/FRAMEWORK.md § CLI review pane`);
when it is not shown, print it. The board is built for scanning
down the ID column and reading across, and for copying an ID straight into
`--show`, `--promote` or `--close`:

```markdown
# Leads — <project> · <worktree> @ <revision> · <date>

Open <n> · Promoted <n> · Closed <n> · Total <n>

## Open

| Lead | S | Type | Effort | Area | Title |
|---|---|---|---|---|---|
| L-parse-config-swallows-zoderror-7Kd2 | 2 | bug | small | scripts/lint/frontmatter.ts:42 | parseConfig swallows ZodError so callers cannot tell absent from invalid |

## Promoted

| Lead | Promoted to | S | Title |
|---|---|---|---|

## Closed

| Lead | Reason | Title |
|---|---|---|
```

- **Lead** is the full `L-<slug>-<suffix>` ID, first in every row.
- **S** is `sightings:`. Open rows sort by sightings descending, then
  `created` ascending; promoted and closed rows by `created`.
- **Area**, **Title** and **Reason** are the record's `area:`, `title:`
  and `closed_reason:` in full.
- Omit an empty Promoted or Closed section.
- Source, publication and mirror details follow the tables, and only for
  records that are not on the default branch, lack the `github_issue:`,
  `gitlab_issue:` or `linear_issue_id:` a configured mirror needs, or
  have a pending mirror or lifecycle conflict; when every record is published and mirrored, one
  line under the counts says so.
- With `--all-worktrees`, add a **Source** column (branch, or `main`) after
  **Lead**, and a **Conflicts** section listing Lead IDs whose copies differ
  with the paths and the decision needed.

In HTML mode dispatch `worker-html-leads` using the existing template:

- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/leads/template.html`
- `output_path`: `.spades/.tmp/leads.html`
- `open_path`: the absolute output path for an initial presentation;
  `null` for background renders and refreshes per § Review-page ownership.
- `frontmatter`: `{ project_slug, open_count, promoted_count, closed_count,
  rendered_at, plugin_version }`, also in `spades-frontmatter`.
- `area-groups`: `{ area, count }` per area.
- `lead-rows`: `{ id, title, type, area, effort, confidence, sightings,
  created }` per open Lead.

Require `area-groups` and `lead-rows`. Write a companion `leads.md` for
source, publication, mirror and conflict details and link it in the brief.
Report the renderer's actual `opened` result; when false, provide the path.

## Return

Return the receipt defined in § Leads handoff, including the disposition of
each candidate, IDs and paths, reused or added sightings, lifecycle results,
and pending publication or mirror work. Report every raised or matched Lead
by ID, title and type. The caller carries its authorised records into its
next commit per § Carry-Forward and continues the original task.
