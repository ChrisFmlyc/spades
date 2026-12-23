---
name: research
description: Researches a topic through an isolated researcher subagent and returns a structured findings report; with explicit human consent it posts the report to a Linear parent issue. Use when the human says "properly research this", "look into X", "check the prior art", "what does the SOTA look like for X", or asks an open question that needs external fact-finding (libraries, frameworks, benchmarks, postmortems, comparisons). Callable at any point, inside or outside a SPADES phase.
version: 2.5.0
---

# /spades:research

Dispatch the question to a fresh `researcher` context and show its
report. The bundled agent at `agents/researcher.md` uses read-only tools,
web search and fetch. Its output contract requires `## Question`,
`## Findings` with footnoted citations, `## Recommendation`, and
`## Sources`.

Research is callable at any point in the loop. The researcher stays
read-only; its coordinator completes the leads handoff to capture discoveries
after the report. Posting the research report itself to Linear is
optional and requires the human's explicit consent.

Read `docs/FRAMEWORK.md` § Freshness, § Asking the Human and § CLI review
pane before running.

## Pre-Flight

1. **Working context.** Follow `docs/FRAMEWORK.md § Freshness` and
   § Scope Worktrees. Resolve a scoped target to its worktree; for standalone
   research name the checkout and revision inspected. Pass that absolute
   path and intended revision to the researcher.
2. **Configuration.** The report coordinator reads `review_format:` and
   `backend:` from `.spades/config`, to show the report and for a scoped
   Linear post. The mandatory leads worker reads it separately for capture
   settings. Research still works without a `.spades/config`.

## Invocation modes

**Standalone** (default) — the human asks a question; the skill
spawns the researcher, shows the report, then completes the mandatory
leads handoff. The report is not saved as a record.

**Scoped** — `--scope S-…` was passed, or the session is already
working on a Scope or Plan (mid-`/spades:plan`, say). The report is
prefixed with the Scope ID and, with `backend: linear`, the skill offers
to post it as a comment on the Scope's issue.

## The conversation

1. **Identify the question.** An ambiguous ask (*"research auth"*)
   gets one short free-form clarifying question before anything is
   spawned; clarification is composition, not a fixed-option choice.
2. **Identify the Scope context**, if any, for the consent prompt.
3. **Spawn the researcher** via the Agent tool, `subagent_type:
   researcher`, in the foreground. Pass the question verbatim, what
   the answer will be used to decide, the Scope ID and its file's path
   when scoped, and any local repo paths the question implies
   (*"compare our X to library Y"*).
4. **Show the report** exactly as emitted; the shape is locked
   and consumers read it positionally.
   - **`review_format: cli`** — write it to
     `.spades/.tmp/research-<topic-slug>.md`, below a `# ` heading that
     names the topic, and show that file in the CLI review pane. The chat
     gets the recommendation in one or two sentences, or the whole report
     when the file is not shown.
   - **`review_format: html`, or no `.spades/config`** — print it in the
     chat.
5. **Standalone, or scoped with `backend: local`** → continue to the
   mandatory completion handoff below.
6. **Scoped with `backend: linear` → consent** — ask: *"This report can be
   posted as a comment on <issue-id>. Which would you like?"*
   - **Post this comment to <issue-id>** — post verbatim, with
     `research:` on its own first line so it reads distinctly from
     Plan comments; confirm with the comment URL.
   - **Just show me — don't post.**
   - **Let me edit it first, then post** — when the pane shows the report,
     name its file for the human to edit and wait until they say it is
     ready; otherwise show the report in a `markdown` code block and take
     the edited version back. Post it with the `research:` prefix.
   - **Cancel.**

## Linear write failure

When a post fails (MCP unreachable, issue resolved mid-flight,
write rejected): surface which step failed and the error; show the
report again as the post carried it, the human's edits included, so it
survives the scroll-back; retry once with that same text for a transient
failure; after two failures proceed to the mandatory leads handoff with
the posting error in its context. A report the pane showed is shown again
from its file, which already holds that text and stays as it is; any
other is printed whole in the chat. Research output is ephemeral by
design — the human copies it into a file if they want it kept.

## Boundaries

Research informs judgement; it generates no Plan, creates no
sub-issue, transitions no status, invokes no `/spades:review`, and
records no learning. One question per invocation; a follow-up is a
follow-up invocation.

## After research

When the report changes the human's view of in-flight work, suggest
the next step and leave the decision with them:

- A finding that affects an in-flight Scope → `/spades:scope
  S-<slug>` (Edit mode) to fold in the new constraint or option.
- A finding that affects an in-flight Plan → revise via
  `/spades:plan` while the Plan is `draft`, or a follow-up Scope once
  delivery has started.
- A finding worth keeping for future Scopes → `/spades:learn`.

## Mandatory completion handoff

After showing the report and completing any scoped posting decision,
run the dedicated Leads worker and verify its receipt per
`docs/FRAMEWORK.md § Leads handoff`. Supply the question, scope boundaries,
report, source evidence, privacy classification and earlier captures with
their observation keys. Standalone and scoped runs both reach this step,
including a declined or failed optional post. Return the receipt alongside
the report, with IDs, source paths and pending publication or mirror work.
