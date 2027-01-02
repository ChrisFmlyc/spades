# Changelog

All notable changes to the SPADES Framework are documented here.
Versions follow [semver](https://semver.org/) at the plugin level
(see `AGENTS.md` § Versioning for the policy: every merged PR bumps
the plugin version; per-skill `version:` fields bump only when a file in that
skill's directory changes; `agents_version` bumps only when `AGENTS.md`
or the consumer marker rules change). The consumer-repo marker block in `AGENTS.md` carries the
**AGENTS.md version** via `<!-- SPADES-FRAMEWORK-START vX.Y.Z -->`.

## [6.26.1] — 2027-01-02

- **Patch**: Record the verified shipment of
  `Q-coderabbit-file-schema-version-by-host-UQ6S` and the Lead raised from
  its diff review.
- Skills bumped: none.

## [6.26.0] — 2027-01-02

- **Minor**: A `.coderabbit.yaml` that `/spades:review-rules` and
  `/spades:setup` create is written in the schema version CodeRabbit reads
  for the repository: version 3 for a repository on `github.com` that
  CodeRabbit's hosted service reviews, and version 2 for every other (a
  GitHub Enterprise Server host, GitLab, a self-hosted CodeRabbit, an
  organisation's central CodeRabbit configuration repository). The message
  that shows the file names the version. A file that exists keeps its
  version.
- `skills/review-rules/reference/review-bot.md` says that CodeRabbit reads
  `REVIEW.md` as a code guideline by default; the file still lists it.
- This repository's `.coderabbit.yaml` is version 3.
- Skills bumped: `review-rules` 1.6.0 → 1.7.0.

## [6.25.1] — 2027-01-02

- **Patch**: Record the verified shipment of
  `Q-agents-and-models-one-lead-in-sentence-sPdv` and the Leads from its bot
  review: two raised, two seen again and two brought in line with the shipped
  text.
- Skills bumped: none.

## [6.25.0] — 2027-01-02

- **Minor**: A session stops when the harness it runs in lacks a model or
  setting the recorded agent instructions give a sub-agent. It tells the
  human which one, and the work waits until the human corrects the
  instruction with `/spades:setup` or runs the session where the model or
  setting is offered. The human approved the recorded instructions, so a
  session follows them as written, without asking first
  (`docs/FRAMEWORK.md § Model and settings`).
- The `## Agents and models` section `/spades:setup` writes into `AGENTS.md`
  opens with those two rules, ahead of the human's instructions. Setup knows
  that lead-in as the paragraph that refers to
  `docs/FRAMEWORK.md § Model and settings`. A repository that has the
  section takes the new lead-in on its next `/spades:setup` run.
- `degraded` dispatch is for sub-agents the instructions give no model or
  settings (`docs/FRAMEWORK.md § Dispatch modes`). The `/spades:review`
  panel and the diff review in `/spades:evaluate` fall back to it under
  that rule, and stop where the rule has the session stop.
- Skills bumped: `evaluate` 3.16.0 → 3.16.1, `review` 3.11.0 → 3.11.1,
  `setup` 4.24.0 → 4.25.0.

## [6.24.0] — 2027-01-01

- **Minor**: A review bot reviews pull and merge requests into the default
  branch only: a change that reaches it through another branch, such as
  `staging`, is reviewed once, on the request into the default branch.
  `/spades:review-rules` and `/spades:setup` set the bot's own file to say
  so. A `.coderabbit.yaml` they create lists no `base_branches`, and for one
  that lists any they offer to remove them.
- With `review_tool: greptile` they create or update `.greptile/`, or a root
  `greptile.json`: `includeBranches` names the default branch, and `REVIEW.md`
  is a context file.
- The flow is `skills/review-rules/reference/review-bot.md`.
- This repository's `.coderabbit.yaml` lists no `base_branches`.
- Skills bumped: `review-rules` 1.5.0 → 1.6.0, `setup` 4.23.2 → 4.24.0.

## [6.23.5] — 2027-01-01

- **Patch**: Record the verified shipment of
  `Q-agent-instructions-review-leftovers-tesQ` and the two Leads raised in
  the last round of its bot review.
- Skills bumped: none.

## [6.23.4] — 2027-01-01

- **Patch**: A session reads a sub-agent's model and its settings each on
  its own, from the instructions that are for that session. `/spades:setup`
  shows the note on tools with a stored record, and reads text added after
  the lead-in of `## Agents and models` as an instruction.
- Skills bumped: `setup` 4.23.1 → 4.23.2.

## [6.23.3] — 2027-01-01

- **Patch**: Record the verified shipment of
  Q-setup-names-the-lead-in-by-its-sentence-H8cL and close
  L-agents-lead-in-reword-reads-as-section-edit-amXF as done.
- Skills bumped: none.

## [6.23.2] — 2027-01-01

- **Patch**: `/spades:setup` names the lead-in of the `## Agents and models`
  section by the words it opens with, so the paragraph is told apart from
  the human's instructions whichever release wrote it.
- Skills bumped: `setup` 4.23.0 → 4.23.1.

## [6.23.1] — 2027-01-01

- **Patch**: Record the verified shipment of
  Q-setup-agent-instructions-keep-the-description-F3ui, with its bot-review
  round and the check run after the merge.
- Skills bumped: none.

## [6.23.0] — 2027-01-01

- **Minor**: `/spades:setup` records everything the human says about their
  agents, tidied into short instructions: the environment they name, such as
  T3 Code, Orca or Claude Code, the models, the settings and how work is
  handed out. A session follows each one as it follows any instruction in
  `AGENTS.md`. A re-run knows the section's lead-in by its first sentence.
- Skills bumped: `setup` 4.22.0 → 4.23.0.

## [6.22.1] — 2027-01-01

- **Patch**: Record the verified shipment of
  P-multi-agent-instructions-in-setup-mpE2: mark the Plan shipped and
  S-setup-records-multi-agent-instructions done, and retain the loop's review,
  re-check, merge and deploy audit, one learning and a second sighting on
  L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk.
- Skills bumped: none.

## [6.22.0] — 2026-12-31

- **Minor**: `/spades:setup` asks whether the repository is worked on in a
  multi-agent environment. On a yes it drafts short instructions from the
  human's description (which model orchestrates, which model and settings
  each sub-agent runs on), shows them with their size, records them as
  `agent_instructions:` in `.spades/config` and writes them under
  `## Agents and models` in the SPADES block of `AGENTS.md`. A re-run offers
  keep, change or remove, and asks which stands when the record and the
  section in `AGENTS.md` differ. A key, token or password is left out of
  both, wherever setup finds it. `docs/FRAMEWORK.md § Model and settings` says
  how a session follows the record: a bundled agent keeps its brief on any
  model, a child started through a delegation tool gets the agent's tool
  limit as an instruction in its task, and where the harness cannot start a
  named model the session uses one it offers and tells the human once.
  Setup's later steps move up by one.
- Skills bumped: `setup` 4.21.1 → 4.22.0.
- `agents_version` 3.10.0 → 3.11.0. The fixed block text is unchanged.

## [6.21.2] — 2026-12-27

- **Patch**: Sample people in `/spades:projectlead` and `docs/FRAMEWORK.md` are
  made up, with `example.org` addresses.
- `LICENSE`, the README footer and the project record name Chris Fmlyc.
- Skills bumped: `projectlead` 1.0.1 → 1.0.2.

## [6.21.1] — 2026-12-26

- **Patch**: Record the verified shipment of
  P-ask-before-closing-a-promoted-lead-vfwj: mark the Plan shipped and
  S-ask-to-close-the-lead-when-its-work-ships done, close
  L-loop-cannot-resume-shipping-without-pr-ydOx as done, and retain the loop's
  review, merge and deploy audit.
- Skills bumped: none.

## [6.21.0] — 2026-12-26

- **Minor**: A Lead closes when the work it was promoted to has shipped.
  `/spades:close` closes it when it marks a Quick item shipped or rolls a Scope
  up to `done`, whoever merged the work. Where no `/spades:close` run follows,
  `/spades:quick` (local-git) and `/spades:ship` (a Scope that ends with a
  local-git, artefact or action Plan) close it.
- The Lead closes as `done`, with the PR and merge SHA, the commit or the
  artefact as evidence and a note of any part that was left out. Its GitHub,
  GitLab or Linear issue closes too, and its record goes in the same commit as
  the finished work's. When an issue cannot be closed, the run still finishes
  and prints the `/spades:leads --sync` command.
- Quick with local-git, and Ship when it finishes a Scope, commit the finished
  record on the work's own branch.
- `/spades:quick` records a Lead's promotion in the item's own commit, so the
  Lead is there to close when the item ships.
- Rolling a Scope up counts every Plan on the default branch and in each
  worktree, so a Plan that Close has already finished is never read as unfinished.
- Ship settles the rollup question before it marks the Plan `shipped`, so a run
  that stops at the question can be resumed. It takes an artefact's reference
  from the request and asks only when the request has none.
- PR, MR and issue titles and comments reach `gh` and `glab` from a file, so
  backticks in them are posted as written. Closing a Lead's GitHub issue posts a
  comment with the reason, as on GitLab.
- Skills bumped: close 4.20.0, leads 3.7.0, loop 1.22.0, quick 2.11.0,
  ship 3.10.0.

## [6.20.1] — 2026-12-26

- **Patch**: Record the verified shipment of
  P-remove-shipped-worktrees-kSQt: mark the Plan shipped and
  S-remove-worktrees-once-their-work-has-shipped done, and retain the loop's
  review, merge and deploy audit. Add the learning that a skill the eval
  suite does not cover is planned with practice runs in throwaway
  repositories.
- Skills bumped: none.

## [6.20.0] — 2026-12-26

- **Minor**: Branches and worktrees go once their work has shipped. When the
  bookkeeping PR is merged, `/spades:close`, or `/spades:loop` after its
  finished checks, makes one `/repo:sync --remove` call for the Scope's or
  Quick item's own branches and shows what was removed and why anything was
  kept. `/repo:sync` checks and deletes; SPADES only decides what has shipped.
  This needs `repo` 0.13.0 or later. With an older or missing `repo`, SPADES
  says so, leaves the worktrees and finishes the close.
- A Scope has shipped when at least one of its Plans is `shipped` and every
  other one is `shipped` or `rejected`, read from the freshly fetched default
  branch. Rejected, abandoned, dropped and unfinished work keeps its
  worktrees.
- New optional fields `documentation_branch:` (Scope) and
  `bookkeeping_branches:` (Scope and Quick marker) record the branches to
  remove. One that is not recorded is left and named.
- Deliver and Close write a carry-over line with the git hash of each record
  they copy to the next worktree. A leftover copy is cleared only when it
  still has that hash and nothing else is staged for it; a worktree with any
  other change is left as it is.
  Private learnings and review reports are first copied to the main checkout,
  never over a file that is there. A worktree that holds an unsaved draft, or
  another ignored file that exists nowhere else such as a `.env.local`, is
  kept and the file is named.
- Running `/spades:close` again continues a close-out that has steps left,
  such as an open PR or a branch it kept, where it used to stop with "already
  shipped". `/spades:loop` tries the removal again for a `done` Scope given by
  name, and fetches the default branch before it works out where to resume.
- Branch names in a Scope must be ones `/repo:branch` allows; the frontmatter
  lint checks them.
- The loop prints its audit lines once Close has committed the records, and
  `Loop — FINISHED.` is printed only. Its line for a private learning says
  `private` and leaves the file's name out.
- Quick hands work to Scope with one fixed line that gives its reason, and
  Scope also knows the hand-off when that reason comes in other words.
- `docs/FRAMEWORK.md § Scope Worktrees → Removing shipped worktrees` holds the
  rule and replaces *Retaining work*. Linear mirroring in Close is step B6 and
  the removal is B7.
- Skills bumped: close 4.19.0, deliver 4.6.0, list 3.7.1, loop 1.21.0, quick
  2.10.0, scope 4.5.0, setup 4.21.1, ship 3.9.1, status 3.7.1.
  `agents_version` 3.10.0.

## [6.19.1] — 2026-12-23

- **Patch**: Record the verified shipment of
  P-ship-the-review-pane-68SN: mark the Plan shipped and
  S-show-review-text-in-the-claude-code-pane done, and retain the loop's
  review, merge and deploy audit. Add the learning that a view people
  approve from draws the file's own characters and is checked against a
  real parser from its first task. Record the Leads
  L-pane-pairs-draft-with-wrong-record-ostx and
  L-tracked-scratch-file-escapes-ignore-rule-WfiX, and a second sighting
  of L-spades-root-ignore-rules-missing-LSEp.
- Skills bumped: none.

## [6.19.0] — 2026-12-23

- **Minor**: In Claude Code, `review_format: cli` shows review text in a
  pane beside the chat. The plugin ships one display module, `pane/`, with a
  `show` tool that puts a Markdown file in the pane and answers whether the
  person can see it, and a `/pane` command that opens it. The person can
  switch between the last five files, comment on selected text and send the
  comments to Claude. The pane draws a file's own characters, Markdown marks
  included, and picks out headings, bold text and code. It joins wrapped
  lines to fit its width and lines up tables, and an *As written* button
  shows the file line by line. A file of any length shows in full, with pages
  when it is very long. `show` runs without a permission prompt unless one of
  the person's rules or hooks asks.
- The sentence and line counts are gone from the Scope, Plan, evaluation,
  Objective, Project, learning, Lead and research formats, and the Leads board
  gives each area and closing reason in full. The project documents, which
  agents load every session, and the panel reviewers' reports keep theirs.
- `docs/FRAMEWORK.md § CLI review pane` is the one rule for showing text in
  CLI mode: write it to a file, show the file, ask in the chat, and put the
  text in the chat when it is not shown. Drafts go to `.spades/.tmp/`. The
  text is Markdown without HTML tags. The rule covers every record and view
  that HTML mode renders as a page, `/spades:status`, `/spades:list` and the
  Leads board included, and the long text that has no page: a research report, a single Lead, Approve's checklist, diff-review
  findings to decide, the learnings `--refresh` puts to the person, the
  `.coderabbit.yaml` that `/spades:review-rules` and `/spades:setup` offer to
  create, the changes a new setup run would make, and any other text of more
  than about ten lines. Close, Ship and Deliver show their
  record as a step of its own, before the question or the work. HTML mode is
  unchanged.
- `INTENT.md`, `ARCHITECTURE.md`, `ANTI-PATTERNS.md` and `PATTERNS.md` allow
  the one display module and state its limits: it reads and draws, writes no
  files, starts no processes, makes no network calls and has no dependencies.
- Codex reads the plugin through its own manifest,
  `.codex-plugin/plugin.json`, a fifth place that holds the plugin version.
- A new eval case, `approve-puts-plan-in-chat-without-pane`, checks that the
  text reaches the chat when there is no pane.
- `/spades:review` saves its report as Markdown with headings, so it reads
  well in the pane. The title names the Scope or Plan. The findings come
  first, grouped by severity, then each persona's summary and the cross-model
  synthesis.
- CI holds the display module to a list of what it may call and hook, by
  Claude Code's own report of it, runs its tests on a pinned Claude Code, and
  checks that the five plugin versions match.
- `agents_version` 3.9.1. Skills bumped: anti-patterns 1.6.0, approve
  3.5.0, architecture 1.6.0, close 4.18.0, deliver 4.5.0, evaluate 3.16.0,
  intent 4.5.0, leads 3.6.0, learn 5.1.0, list 3.7.0, loop 1.20.1,
  newproject 3.9.0, objective 1.5.0, patterns 1.7.0, plan 3.11.0, quick
  2.9.3, research 2.5.0, review 3.11.0, review-rules 1.5.0, scope 4.4.0,
  setup 4.21.0, ship 3.9.0, status 3.7.0.

## [6.18.0] — 2026-12-22

- **Minor**: A `.coderabbit.yaml` that `/spades:review-rules` creates sets
  `inheritance: true`, so the settings the repository takes from
  CodeRabbit's dashboard still apply, `reviews.profile: chill`, and
  incremental reviews of pull requests into `staging` as well as the default
  branch. A file that already exists keeps its own profile and every other
  key.
- `/spades:setup` connects CodeRabbit to `REVIEW.md` when CodeRabbit is the
  review tool: the scaffold question for `REVIEW.md` covers both files.
- This repository has a root `REVIEW.md` with the default rules, and a
  `.coderabbit.yaml` that points CodeRabbit at it.
- Skills bumped: review-rules 1.4.0, setup 4.20.0.

## [6.17.0] — 2026-12-21

- **Minor**: `docs/FRAMEWORK.md § Working Practice` holds how an agent
  carries out its work, adapted from Anthropic's guidance for Opus 5.6:
  who chooses the approach, how much to check, a critique and a second
  pass for work people look at, when to report progress, and checking
  another agent's report before acting on it. `§ Asking the Human` adds
  that a draft is made from the supplied files themselves, shows where
  sources disagree, and changes only the parts the human named.
- A Scope's criteria say what decides them, and its Context lists the
  supplied sources. A Plan's task states its outcome, what must stay the
  same and the check that decides it, and its Approach holds only what
  something fixes. Deliver chooses the rest, runs the tests for each
  change once and the full suite once at the end. Evaluate runs each
  check once at the evaluated revision, carries its rows over after a
  rework, and says what is still weak.
- The review panel reads the Scope, Plan and project documents
  themselves in place of a summary. The researcher searches narrowly,
  reports every finding that bears on the question and says where
  sources disagree. `/spades:architecture` and `/spades:patterns` ask
  which source is right when two disagree.
- **Fix**: `/spades:scope` opens the reply that presents a draft with
  Quick's failed-gate sentence; Step 6 points to the rule. The
  `/spades:loop` 5A pause and its routing cover a check a project
  document keeps for the human.
- `AGENTS.md` and the consumer block carry the checking, progress and
  other-agents' reports rules; `agents_version` 3.8.0 → 3.9.0.
- The project-document templates ask for what the guidance needs: `REVIEW.md`
  makes a missed outcome an Important finding, has a finding checked before
  it is acted on, and names the changes that need a closer look;
  `PATTERNS.md` names the changes that need more checking; `INTENT.md` asks
  how each success signal is checked.
- The diff reviewer checks that a change leaves alone what its record says
  stays the same. The review panel judges a task whose approach is open on
  its outcome, and reports every source it could not open.
- `examples/example-plan.md` shows tasks that state an outcome, what stays
  the same and the check that decides them.
- Skills bumped: approve 3.4.5, architecture 1.5.0, deliver 4.4.0,
  evaluate 3.15.0, intent 4.4.7, loop 1.20.0, patterns 1.6.0, plan 3.10.0,
  quick 2.9.2, research 2.4.0, review 3.10.0, review-rules 1.3.0,
  scope 4.3.0, setup 4.19.0.

## [6.16.2] — 2026-12-19

- **Patch**: Delete the records of S-spades-v2-rework and its Plan
  P-spades-v2-rework-2v0R, left at `delivering` and `evaluating` since
  2026-05-29 for work that shipped long ago. Git history keeps them.
- Skills bumped: none.

## [6.16.1] — 2026-12-19

- **Patch**: Record the verified shipment of
  P-verification-section-and-readers-RGY5: mark the Plan shipped and
  S-project-verification-procedure done, and retain the loop's review,
  merge and deploy audit. Add the learning that a mark which keeps
  work for the human is planned through the human gate and every
  routing that acts on it.
- Skills bumped: none.

## [6.16.0] — 2026-12-19

- **Minor**: `PATTERNS.md` has a Verification section: the steps that
  prove a change works in the project, each confirmed by the human.
  `docs/FRAMEWORK.md § Project Verification` holds the step shape and
  how each skill reads it. `/spades:patterns` drafts the steps from
  manifests, CI configuration and the README, runs the build and test
  commands only on the human's yes, marks a step it did not see pass
  `(unverified)`, and proposes `(human)` for a step that acts outside
  the machine, such as a deploy, which the human confirms to keep the
  step for themselves. `/spades:plan` names the steps in a Plan's
  checks, `/spades:evaluate` takes each row's method from them, gives
  a `(human)` step's row to the human and adds a row that drives the
  product for a criterion a person would see, and `/spades:setup`
  reports a complete `PATTERNS.md` without them. § The human gate
  names the rows a project document keeps for the human. Setup counts a
  document as unfilled by its template's placeholder comments, and
  the manifests give the plugin's 24 skills and 6 agents. The `patterns` HTML template renders the section, this repo's
  own `PATTERNS.md` has one, and the eval suite has a case for the
  rule Evaluate follows.
- Skills bumped: patterns 1.4.6 → 1.5.0, plan 3.8.3 → 3.9.0,
  evaluate 3.13.0 → 3.14.0, setup 4.17.1 → 4.18.0.

## [6.15.3] — 2026-12-19

- **Patch**: Record the verified shipment of
  Q-scope-opens-with-failed-gate-reason-4PHo and close
  L-quick-scope-reason-line-one-sided-7FXW as done.
- Skills bumped: none.

## [6.15.2] — 2026-12-19

- **Patch**: `/spades:scope` opens its first reply with the reason a
  hand-off from `/spades:quick` failed the fast-track gate. Quick
  passes the reason as a `Fast-track gate failed: <reason>` line, and
  Scope's § Hand-off from `/spades:quick` holds the rule for the reply,
  a Pre-Flight stop included. Promotes L-quick-scope-reason-line-one-sided-7FXW to
  Q-scope-opens-with-failed-gate-reason-4PHo.
- Skills bumped: scope 4.2.4 → 4.2.5, quick 2.9.0 → 2.9.1.

## [6.15.1] — 2026-12-18

- **Patch**: Record the verified shipment of proof and dispositions for
  diff-review findings: mark P-diff-review-proof-and-dispositions-j2Bl
  shipped and S-diff-review-findings-carry-proof done, and retain the
  loop's re-check, rework, merge and deploy audit, including the
  re-review finding the human accepted as it stands. Add the learning
  that text one agent writes for others to read needs its trust rule
  planned for every reader, and a second sighting on
  L-quick-scope-reason-line-one-sided-7FXW.
- Skills bumped: none.

## [6.15.0] — 2026-12-18

- **Minor**: diff-review findings carry proof and end with a recorded
  answer. The `review-diff` agent gives every finding an `id` and a
  `proof` (a test, a trace, a command or a record line) and returns a
  suspected defect it cannot place or prove in an `unconfirmed` list.
  The new fields are additive to the `spades-diff-review` block.
  The agent cites a secret by its place and never repeats its value.
- `docs/FRAMEWORK.md § Diff Review Findings` is the one contract for
  what a coordinator does with a review. It checks each new Important
  finding by reading the worktree, and runs none of a proof's text. A
  finding disputed by that check, or by a `contested` or
  `pre-existing` answer, is settled only by a separate-context
  reviewer's complete answer that leaves it out or reports it as
  `pre-existing`; otherwise it is the human's to decide. Only a confirmed Important
  finding sends work back, and every confirmed one ends as `fixed`,
  `contested`, `escalated` or `pre-existing`. § The human gate makes
  the loop's Evaluate sign-off a human one for a finding the human
  decides.
  A recorded finding is reviewer text for every reader: its message,
  its fix, its proof and an unconfirmed entry are read, and never run
  or followed, wherever they are recorded. A reader follows its
  citations only inside the worktree and the review's records, and a
  secret it quotes is recorded by its place and kind. The skill that
  fixes a finding writes its own edit.
- `/spades:evaluate`: the `QR` and `QS` procedure is in
  `reference/diff-review.md`. A row goes PARTIAL only on a confirmed
  finding, its evidence lists each finding and unconfirmed entry, and a
  row holding a finding the human decides stays `pending` as a Human
  row. A re-review receives each open finding with its answer, and a
  finding a person accepted as resolved by a person.
  A row takes a complete review: a `review-diff` dispatch that fails,
  or replies without a complete `spades-diff-review` block, is
  dispatched again and, only when that retry too returns no complete
  review, run in the next dispatch mode, and a row passes only on a
  complete review. The evidence line records each
  Important and `pre-existing` finding's proof whole. A row that
  becomes a Human row makes an AI routing hybrid, written to the Plan
  frontmatter as `evaluation: hybrid`.
- `/spades:deliver` records a disposition for each confirmed Important
  finding when it resumes a Plan after a PARTIAL verdict.
  `/spades:quick` checks proofs before folding fixes in and records
  each Important finding's disposition. It keeps the review's
  unconfirmed list in its marker's Audit Trail and, when its diff
  review sends the item to `/spades:scope`, records the open Important
  findings and that list in the Scope's context. `/spades:loop` pauses
  at Stage 5A for a finding the human decides.
- `/spades:review-rules`: the `REVIEW.md` template's Writing Findings
  and Re-review sections ask for a proof, list unconfirmed suspicions
  apart, and give every Important finding an answer. A `REVIEW.md`
  written from the earlier template keeps working.
- The planted-defect eval case checks that the reviewer's important
  finding carries a proof and that the reply has an `unconfirmed` list.
- Skills bumped: `evaluate` 3.12.1 → 3.13.0, `quick` 2.8.2 → 2.9.0,
  `review-rules` 1.1.1 → 1.2.0, `loop` 1.18.2 → 1.19.0,
  `deliver` 4.2.0 → 4.3.0. `agents_version` 3.7.0 → 3.8.0.

## [6.14.1] — 2026-12-18

- **Patch**: Record the verified shipment of the context budget lint and
  trims: mark P-context-budget-lint-and-trims-zthj shipped and
  S-skill-and-rules-context-budgets done, retain the loop's review,
  re-check, merge and deploy audit, and add the learning about what a
  byte-for-byte comparison misses and the two Leads raised after the
  merge.
- Skills bumped: none.

## [6.14.0] — 2026-12-18

- **Minor**: context budgets, checked by lint. A new lint,
  `scripts/lint/lint-context-budgets.sh`, fails CI when a `SKILL.md`,
  a skill description or the consumer `AGENTS.md` block is over its
  size limit, or a file under a skill's `reference/` is not linked
  from its `SKILL.md`. The limits are stated once, at the top of the
  script; `PATTERNS.md` and the lint README point there.
- `/spades:loop`: `SKILL.md` goes from 819 lines to 472. Stage 5 is in
  `reference/evaluate-signoff.md`, Stage 8 in `reference/merge.md`,
  Stages 9 to 14 in `reference/close-out.md`, and the finished gate
  with its FINISHED block in `reference/finish-checks.md § FINISHED`.
  `SKILL.md` routes to each, names every section a stage reads in
  `finish-checks.md`, and keeps Pre-flight, Loop state, Pauses and
  Boundaries. No reference file points at another.
- `/spades:setup`: `SKILL.md` goes from 527 lines to 456. Step 9's
  config template is in `reference/config-file.md` and Step 16's
  confirmation block in `reference/confirmation.md`.
- The block `/spades:setup` writes into a consumer `AGENTS.md` goes
  from 16,669 bytes to 6,097. It holds the loop and its ownership,
  the rules for phases driven by hand, the question-tool rule, intake
  and the fast-track gate, the project
  documents to read, the `repo` and `codereview` commands and the 24
  skills by group, and cites the skill or `docs/FRAMEWORK.md` section
  that owns each fuller contract. Re-run `/spades:setup` in a consumer
  repo to re-stamp its block.
- The four operating principles and their skill map are in
  `docs/FRAMEWORK.md § The Six Phases → Operating principles`.
- The descriptions of `architecture`, `setup`, `anti-patterns`,
  `close`, `review`, `quick`, `review-rules`, `leads`, `research` and
  `loop` are shorter, each within the description limit.
- Skills bumped: `anti-patterns` 1.5.7 → 1.5.8, `architecture` 1.4.6 →
  1.4.7, `close` 4.17.0 → 4.17.1, `leads` 3.5.1 → 3.5.2, `loop` 1.18.1
  → 1.18.2, `quick` 2.8.1 → 2.8.2, `research` 2.3.5 → 2.3.6, `review`
  3.9.8 → 3.9.9, `review-rules` 1.1.0 → 1.1.1, `setup` 4.17.0 → 4.17.1
- agents_version 3.6.1 → 3.7.0

## [6.13.2] — 2026-12-18

- **Patch** (`/spades:loop` 1.18.1): the human changes-requested check
  at the merge stage writes its awk fields as `$(1)` and `$(2)`. Claude
  Code replaces a bare `$1` or `$2` in a skill with the words of the
  invocation's arguments, so `/spades:loop` invoked with two or more
  words handed the agent a rewritten awk program.
  `lint-skill-frontmatter.sh` fails on a bare `$<digit>` in any
  `SKILL.md`, and repo-root `AGENTS.md` states the rule.
- Skills bumped: `loop` 1.18.0 → 1.18.1

## [6.13.1] — 2026-12-18

- **Patch**: Record the verified shipment of the behavioural eval suite:
  mark P-behavioural-eval-suite-bWOU shipped and
  S-behavioural-evals-for-skills done, retain the loop's review, merge
  and deploy audit, and add the learning about what the eval harness
  loads and the Leads raised during the run.
- Skills bumped: none.

## [6.13.0] — 2026-12-18

- **Minor**: a behavioural eval suite under `evals/`, run by hand with
  `claude plugin eval plugins/spades --scaffold`.
  - Five cases, each running one skill or agent in a small fixture
    repository and checking one rule of it: a plain question loads no
    skill; `/spades:quick` sends a security-sensitive change to
    `/spades:scope`; `/spades:scope` without `.spades/config` points at
    `/spades:setup`; `/spades:deliver` on a draft Plan points at
    `/spades:approve`; and the `review-diff` agent reports a planted
    defect as important at its file and line.
  - `evals/README.md` gives the command, the measured cost, what the
    suite leaves untested (the consumer `AGENTS.md` block, which the
    harness does not load from a fixture) and how to add a case.
  - Repo-root `AGENTS.md` asks a PR that changes a skill or an agent
    to report the affected cases before and after.
- **Patch** (`/spades:quick` 2.8.1): when the gate fails, the skill
  passes the reason to `/spades:scope` so it opens the next message
  the human reads. The eval case found the reason missing from that
  message in two runs of three.
- Skills bumped: `quick` 2.8.0 → 2.8.1

## [6.12.0] — 2026-12-04

- **Minor**: `/spades:setup` asks for an optional review tool and an
  optional security tool, and `/spades:loop` works with Wiz Code as
  the security tool.
  - Setup's choices are a menu, each one pick: review format (Step 2),
    SCM (Step 3), review tool (Step 4: CodeRabbit, Greptile, GitLab
    Duo, another bot, or none) and security tool (Step 5: Wiz Code,
    another scanner, or none). Any review host takes any review tool
    with any security tool. The steps after them are renumbered.
  - `.spades/config` gains `review_tool:` and `security_tool:`, both
    `none` by default (`docs/FRAMEWORK.md § Review tool and security
    tool`). On GitLab each chosen tool's account goes in
    `gitlab.review_bots`, which takes kind `wiz`.
  - On a GitLab re-run, a `gitlab.review_bots` account that neither
    pick covers stays listed unless the human removes it: setup asks
    Keep or Remove for each one, and Step 7's diff names each removal.
    A config with no `review_tool:` or `security_tool:` field shows
    its listed accounts as the current tools.
  - `/codereview:fix` can mark a Wiz false positive in the
    repository's `.wiz` file, and `/codereview:loop` has a `wiz` bot
    kind for GitLab.
  - Stage 7 prints a status line and appends `Loop — bot false positive
    marked in .wiz: <rule> on <path> (<short-sha>).` for each false
    positive `/codereview:loop` reports.
  - § Boundaries: a `FALSE_POSITIVE` entry that `/codereview:fix`
    commits to `.wiz` is a change on the PR. `#wiz_ignore` and
    `wizexclude` are never sent, and an exception for a real finding is
    the human's to write.
  - Stage 8's post-evaluation re-check re-runs no AI row for a change
    to `.wiz`. `QH` covers it where `REVIEW.md § Human Sign-off` lists
    it, and the `REVIEW.md` template lists scanner exception files
    there by default.
  - On GitLab, a listed review bot's failed status is Pause 28 where
    it failed the MR's pipeline while every CI job passed, and where
    it is the newest that bot set under its name on any pipeline of
    the head: Stage 8 reads the head's statuses across all its
    pipelines before merging. The human chooses a fix, a
    false-positive mark, or merging over it; the approval is recorded
    as `Loop — merge over failed bot status approved by human:
    <status> by <bot>; … (<short-head>).` and covers each status it
    names, set by the listed review bot it names with that status, on
    that head and on the commit its merge produces. The finished gate
    counts them as green there, and the FINISHED block names them.
  - With `scm: gitlab`, pre-flight requires `codereview` 1.6.0 or
    later when `gitlab.review_bots` lists a bot of kind `wiz`, and
    1.4.0 or later otherwise. `AGENTS.md` and `docs/FRAMEWORK.md`
    point to that requirement.
- Skills bumped: `loop` 1.17.0 → 1.18.0, `review-rules` 1.0.2 → 1.1.0,
  `setup` 4.16.0 → 4.17.0
- agents_version 3.6.0 → 3.6.1
## [6.11.1] — 2026-11-30

- **Patch**: The CLI review pane stays inside what Claude Code draws.
  Claude Code shows a notice in place of a preview longer than 2,000
  characters and cuts off one taller than the window, so
  `docs/FRAMEWORK.md § CLI review pane` sets a page of 32 lines of at
  most 60 characters, with a table row counted as two lines.
  - Content over one page is paged in section-by-section flows as well
    as whole-artefact reviews, split at heading, paragraph or bullet
    boundaries. A paragraph, bullet, table or code block too long for
    one page carries on to the next. The human confirms every page.
  - A code line longer than the page's width is split with a `↵` mark,
    and its characters stay as written.
  - A paged question's header and the pane's heading end with the
    page number and total (`Success 1/2`); one page carries no number.
  - The question's wording is at most two short sentences and each
    option description one sentence.
  - A pane the human could not read is presented again at half the
    page size. If that cannot be read either, the question carries a
    short summary, marked as one, with any part available in full.
  - A typed answer on a question with a preview arrives as a note
    (`n`); § Asking in each harness names it beside *Other*.
  - The facilitator skills draft each section to fit one page where
    the content allows.
  - Descriptions of `anti-patterns`, `architecture`, `intent`,
    `patterns`, `review` and `review-rules` use brackets and commas in
    place of em dashes. `review` says that it saves its report under
    `.spades/reviews/` and stamps a reviewed Plan's frontmatter.
- Skills bumped: `anti-patterns` 1.5.6 → 1.5.7, `approve` 3.4.3 → 3.4.4,
  `architecture` 1.4.5 → 1.4.6, `evaluate` 3.12.0 → 3.12.1, `intent`
  4.4.5 → 4.4.6, `patterns` 1.4.5 → 1.4.6, `plan` 3.8.2 → 3.8.3,
  `review` 3.9.7 → 3.9.8, `review-rules` 1.0.1 → 1.0.2, `scope` 4.2.3 →
  4.2.4

## [6.11.0] — 2026-11-20

Every skill, agent definition and doc now states each rule once, as written fresh. Rules that patched, softened or excepted an earlier rule were rewritten in place; fix history and denials of things nothing asked for were deleted; restatements of a FRAMEWORK contract became pointers. The repo-root `AGENTS.md` makes this the rule for every file an agent reads.

Contradictions between files were settled in favour of the contract:

- A Scope moves to `evaluating` when its first Plan does; `/spades:deliver` makes that move and `/spades:evaluate` no longer writes the Scope.
- The human owns the Approve and Evaluate gates; `/spades:loop` answers for the human only where FRAMEWORK § The human gate allows.
- `/spades:quick`'s gate criterion 8 reads "No public API or interface breaking changes", as FRAMEWORK words it.
- `/spades:loop` lists every pause it takes in § Pauses (rows 17–27), and a GitLab `need_rebase` takes the forward merge as GitHub's `BEHIND` does.
- `/spades:setup` requires the repo plugin, records the configured remote before `origin`, and binds an existing project's Linear Project in Step 4.
- `/spades:review`'s re-review rule matches the `REVIEW.md` template: an earlier finding is not reported again once a review verifies its fix or a person resolves it, and an open Important finding stays until then.
- FRAMEWORK documents `undecided` for Plan `delivery:`/`evaluation:`, `plan_ref` for learnings, and `review_format:` in the config schema.
- The Gemini install section is gone: the repo has no Gemini extension manifest.

Review of this release also fixed:

- `/spades:ship` resumes a Plan at `shipping`: an open PR or MR hands off to close, a `Shipped` line finalises, and anything else repeats the publish step.
- A Plan's ID is its filename stem, and changes with it while `/spades:plan` drafts the Plan; the frontmatter lint accepts dependency suffixes.
- Review pages convert body Markdown with raw HTML escaped and allow only `http:`, `https:`, `mailto:`, fragment and relative links.
- `/spades:setup` keeps the Linear Project from Step 1 separate from the local project from Step 4, and `/spades:newproject` binds the Linear Project setup passes instead of creating another.
- `/spades:loop` lets an approved third forward merge run, and completes an artefact Plan in its delivery worktree.
- The parent Issue goes to Done when the Scope rolls up to `done`, rejected Plans included.

Versions: plugin 6.10.0 → 6.11.0; agents_version 3.5.0 → 3.6.0; approve 3.4.3, close 4.17.0, deliver 4.2.0, evaluate 3.12.0, leads 3.5.1, learn 5.0.8, list 3.6.5, loop 1.17.0, newproject 3.8.3, objective 1.4.2, plan 3.8.2, projectlead 1.0.1, quick 2.8.0, research 2.3.5, review 3.9.7, review-rules 1.0.1, scope 4.2.3, setup 4.16.0, ship 3.8.1, status 3.6.7.

## [6.10.0] — 2026-11-20

- **Minor**: GitLab is a supported SCM. `/spades:setup` offers
  **GitLab** next to Local git and GitHub, and recommends the option
  that matches the remote's host. With `scm: gitlab` it follows
  `skills/setup/reference/gitlab.md`: it reads the host and project
  path from the remote (nested groups included), checks `glab` and `jq`,
  walks the `glab` login (browser or token; git over SSH or HTTPS),
  confirms the project is visible, checks git can reach the remote, and
  asks which review bots post on the project's merge requests. It writes a
  `gitlab:` block with `remote`, `host`, `project` and `review_bots`.
  - `glab` chooses a project by its own rules rather than from the
    configured remote, so every GitLab command names the configured
    project: `-R https://<host>/<project>` on `glab mr`, `glab issue`
    and `glab label`, and `--hostname` with `projects/<project>` on
    `glab api`. A skill checks the remote still names that project
    before its first GitLab write.
  - GitHub commands name their repository too. `gh` also chooses one by
    its own rules — a `gh repo set-default` choice, else a remote named
    `upstream` ahead of `origin` — so in a clone with both remotes,
    PRs, merges and Lead issues went to the upstream repository rather
    than `github.remote`'s. Every `gh pr`, `gh issue` and `gh label`
    command now takes `-R <host>/<owner>/<repo>`, read from
    `github.remote`'s URL, and `gh api` takes `--hostname` with
    `repos/<owner>/<repo>`. GitHub's `find_review` reads up to 1000 PRs
    rather than `gh`'s default 30, and skips a fork's PR that shares
    the branch name.
  - GitLab marks no account as a review bot, so only the accounts in
    `gitlab.review_bots` count as bots; every other thread author is a
    person, and their threads pause the loop. On both hosts a bot's
    thread that a person has replied in is the person's, so the loop
    no longer resolves a thread holding a human comment.
  - Stage 8's forward merge, post-evaluation re-check and pinned-head
    merge from 6.9.1 run on GitLab too: `need_rebase` is GitLab's
    `BEHIND`, the merge assertions are `finish-checks.md § Merge
    readiness`, and the merge is `merge_review` with `--sha`.
  - `docs/FRAMEWORK.md § SCM Drivers → Pushing` covers a rejected push
    on every driver. The skill stops with the remote's message, its
    credentials redacted, and names the cause: a GitLab push rule, a
    lapsed SAML SSO session (git is enforced when the API isn't), a
    protected branch, GitHub push protection or SAML authorisation, a
    server hook, or a missing project. GitLab's 404 is reported as "not
    found, or not visible to this account". The branch is never
    rewritten to get past a rule. Ship, Quick, Close and
    `/codereview:loop` all follow it.
  - Merging on GitLab reads the project's settings first: a project
    that forbids squashing pauses, a merge train is joined with
    auto-merge and polled, and a 405, 409 or 422 pauses with its
    meaning. On both hosts the recorded merge SHA must be on the default
    branch, which catches GitLab's rebase-while-merging case.
  - Merge readiness on GitLab ignores the `external` pipeline a review
    bot's commit status creates, reports a pipeline that failed with no
    jobs or with `yaml_errors` using the CI lint API, separates a listed
    bot's `requested_changes` from a person's, and requires a ready (not
    draft) MR. It reads the MR's merged-results pipelines, which run on
    a temporary merge commit, as well as the head commit's. Ship opens
    MRs ready for review and marked for squashing. List probes paginate,
    run under `pipefail` and treat an empty response as an error. The deploy gate
    checks every environment a merge deployed to, and FINISHED names
    the project's auto-close setting when linked issues stay open.
  - `docs/FRAMEWORK.md § SCM Drivers` is the single home for SCM
    commands. Skills call operations by name (`probe_auth`,
    `find_review`, `open_review`, `review_state`, `merge_review` and the
    Lead issue operations). The section gives the `gh` and `glab` command
    for each, and says how to read GitLab's merge SHA under each merge
    method.
  - `/spades:ship` has a `scm-gitlab.md` driver that pushes the Scope
    branch and opens a merge request. `/spades:close`, `/spades:quick`
    and `/spades:evaluate` verify, finalise and open bookkeeping MRs
    through the same operations. GitLab audit trails record `MR opened:`
    and `Shipped (gitlab). MR: …`, and every reader of the opened marker
    accepts both forms.
  - `/spades:leads` files Leads as GitLab issues under `scm: gitlab`,
    through a `worker-gitlab-lead` mirror and a `gitlab_issue:` field.
  - `/spades:loop` runs on GitLab. Stage 7 hands the MR link to
    `/codereview:loop`, which drives GitLab merge requests from
    `codereview` 1.4.0; under `scm: gitlab` the pre-flight requires that
    version, and an older one stopping short is Pause 7. Merge
    readiness, deploy and FINISHED probes for both hosts live in
    `reference/finish-checks.md`. The GitLab merge disables glab's
    default auto-merge, pins the head SHA, and confirms the MR reads
    merged.
  - The operating rules and the setup template list `scm: gitlab` under
    Ship. `docs/EXTENDING-SCM.md` now lists every file a new driver
    touches, with the GitLab driver as its reference.
  - A skillspector scan of the changed skills flagged descriptions that
    left out side effects, and triggers that match everyday speech.
    Close's description says it commits, pushes and opens a bookkeeping
    PR, and its triggers name a SPADES item instead of "close this" or
    "we're not doing this". Setup's says it checks the `repo` plugin
    and the SCM CLI, and can register the Linear MCP server. Loop's
    says it pushes and squash-merges without a separate confirmation,
    and its pre-flight announcement says the same. Quick's triggers
    name the SPADES fast-track gate.
  - Leads' description no longer contains a `key: value` sequence, so
    its frontmatter parses as strict YAML; on 6.8.2 a strict parser
    rejected it.
  - `scripts/test/scm-snippets.sh` runs every command snippet the docs
    tag `<!-- scm-test: … -->` against recorded `gh`, `glab` and `git`
    output, offline, in CI: 40 cases across GitHub and GitLab review
    state, thread sweeps, merge readiness, failed pipelines and CI lint,
    FINISHED checks, deploy status, `find_review`, both hosts' merge
    commands, and push rejections. A rejected push now exits with git's
    status. A missing expected file, a failed replay, or a query that
    drops `--paginate` fails the case.
  - The maintainer rules (`AGENTS.md` at the repo root, § SCM drivers
    move together) require a change to one SCM driver's flow to be
    weighed for the others in the same PR, and
    `docs/EXTENDING-SCM.md § Changing a flow` maps each flow to its
    files.
- Skills bumped: `close` 4.15.1 → 4.16.0, `evaluate` 3.11.1 → 3.11.2,
  `leads` 3.4.1 → 3.5.0, `loop` 1.15.1 → 1.16.0, `quick` 2.6.0 → 2.7.0,
  `setup` 4.14.0 → 4.15.0, `ship` 3.7.1 → 3.8.0, `status` 3.6.5 → 3.6.6.
- `agents_version` 3.4.0 → 3.5.0.

## [6.9.1] — 2026-11-19

- **Patch**: `/spades:loop` merges only a head whose checks ran with
  the default branch as fetched just before the merge, and keeps
  architecture decisions with the human. Research into how the Claude Code team reviews agent-written
  code found three gaps in Stage 8 and Stage 2.
  - **Current base.** Stage 8 fetched `mergeStateStatus` but never read
    it, so a PR behind its base could merge on checks that ran against
    an older `main`. Step 1 now checks that the PR head contains the
    current base, forward-merges it when it does not (merge, never
    rebase), waits for CI and the review sweep, and restarts. Two
    forward merges run automatically; each further one waits for the
    human. Step 3 asserts every `mergeStateStatus` value. Step 4 repeats
    the base check just before the merge and pins the head with
    `--match-head-commit`.
  - **One revision.** `/spades:evaluate` records `Evaluated revision:
    <sha>` on the verdict line. Before merging, the loop re-runs the AI
    rows that cover code changed after that revision, usually
    review-bot fixes. A failing row is a rework through
    `/codereview:fix` that shares the PARTIAL rework count; a Human row
    whose paths changed pauses for the human. Evaluate runs its AI rows
    only on a clean worktree, so the recorded revision holds what they
    tested. The list of changed paths keeps conflict resolutions and
    non-base merges, names both sides of a rename, and falls back to
    re-checking everything when it cannot be built in full (an evaluated
    revision that is missing or no longer an ancestor of the head, or a
    failed git command).
  - **Architecture.** A Plan that adds a runtime dependency or pattern,
    edits `ARCHITECTURE.md` / `PATTERNS.md` / `ANTI-PATTERNS.md`, or
    conflicts with them is Pause 16 at Stage 2. The loop records the
    approval as the human's once they accept the change. FRAMEWORK
    § The human gate and § Bounded back-edges, and the README, describe
    both designed pauses and the new back-edges.
  - **Review bots.** GraphQL returns bot logins without `[bot]`, so the
    thread sweeps classify authors by `author.__typename` and Stage 8
    classifies reviewers by REST `user.type`, reading every page of
    reviews. CodeRabbit reviews and
    threads no longer pause the loop as if a human wrote them.
  - Leads: adds the seven Leads from the code-review research and
    closes `L-loop-merge-gate-skips-merge-state-rbuV`,
    `L-loop-reads-graphql-bot-logins-as-human-6HuL` and
    `L-codereview-fix-worktrees-miss-pr-branch-cJlw` (fixed upstream in
    ai-skills PR #23), `L-codereview-loop-overview-contradicts-step-4-hgNb`
    and `L-codereview-loop-waits-on-one-review-bot-nV0T` (fixed upstream
    in ai-skills PR #29). Their GitHub mirrors are pending.
- Skills bumped: `evaluate` 3.11.0 → 3.11.1, `loop` 1.15.0 → 1.15.1.

## [6.9.0] — 2026-11-19

- **Minor**: A code Plan's diff is reviewed in a fresh context before
  its pull request opens, and a new `/spades:review-rules` skill keeps
  the rules every review follows in `REVIEW.md`.
  - New bundled agent `agents/review-diff.md`. It reads the diff, the
    Plan or Quick item, the project rule documents and `REVIEW.md`,
    never the delivering conversation, and returns findings marked
    `important`, `nit` or `pre-existing`. Each finding cites its file
    and line and names its bug class with every instance.
  - `/spades:evaluate` adds a `QR` diff review row to every code Plan.
    It adds a `QS` security review row when the diff touches criterion-7
    areas, and a `QH` Human row for paths `REVIEW.md § Human Sign-off`
    reserves for a person. An `important` finding makes the row PARTIAL,
    so the work returns to Deliver under the existing rework cap.
    `pre-existing` findings go to the Leads handoff. A rework reviews
    only the commits since the last review.
  - `/spades:loop` Stage 4 runs those rows through the bundled agent.
  - `/spades:quick` reviews its diff before publishing. Important
    findings are fixed in the item's commit; one still open after a
    second review moves the item to the full loop.
  - `/spades:review-rules` writes `REVIEW.md` from working defaults the
    human tunes section by section: Important, Nits, Skip, Writing
    Findings, Re-review, Human Sign-off, Project Checks. It offers to
    add `REVIEW.md` to CodeRabbit's code guidelines in `.coderabbit.yaml`.
    `/spades:setup` scaffolds it with the other four project documents,
    and the `AGENTS.md` block points agents at it.
- Skills bumped: `evaluate` 3.10.2 → 3.11.0, `loop` 1.14.2 → 1.15.0,
  `quick` 2.5.1 → 2.6.0, `setup` 4.13.0 → 4.14.0, `anti-patterns`
  1.5.5 → 1.5.6, `review-rules` new at 1.0.0.
- `agents_version` 3.3.0 → 3.4.0.

## [6.8.2] — 2026-10-27

- **Patch**: Record the verified shipment of the narrowed skill triggers:
  mark P-narrow-skill-triggers-and-newproject-disclosure-8XWy shipped and
  S-narrow-skill-triggers-and-disclose-newproject-actions done, retain the
  loop's review and deploy audit, and add the trigger-phrase learning and
  the Lead raised during bot review.
- Skills bumped: none.

## [6.8.1] — 2026-10-27

- **Patch**: Five skills load only for SPADES requests, and
  `/spades:newproject` says what confirming its draft does. A
  skillspector scan of the plugin flagged descriptions whose trigger
  phrases match ordinary requests: "review this", "evaluate this",
  "approve this", "new project", "where are we", and status's claim to
  "any question about current state". A harness could load those skills
  for unrelated work, such as a code review or scaffolding a new app.
  - The approve, evaluate, newproject, review and status descriptions now
    tie each phrase to a Scope, a Plan or a SPADES Project. The README
    skill table matches.
  - Newproject's draft confirmation says that confirming writes the
    project record and, with `backend: linear`, creates or binds its
    Linear Project. In HTML mode, where the record is already written
    when it asks, it says so and reports whether the Linear binding is
    done, pending, or failed and awaiting a retry.
- Skills bumped: `approve` 3.4.1 → 3.4.2, `evaluate` 3.10.1 → 3.10.2,
  `newproject` 3.8.1 → 3.8.2, `review` 3.9.5 → 3.9.6, `status` 3.6.4 →
  3.6.5.

## [6.8.0] — 2026-10-10

- **Minor**: Skills ask the human through each harness's own question
  tool. In a consumer repo, Codex ran `/spades:intent` and asked for the
  Non-goals with `request_user_input_async`, which returns before the
  human answers. The agent then sent its final message, which ended the
  turn and closed the question, so the human had to type "confirm"
  instead of choosing an option. Each closing message also quoted the
  skill's confirmation rule back at the human. The skills named only
  Claude Code's `AskUserQuestion`, so Codex improvised.
  - `docs/FRAMEWORK.md § Asking the Human → Asking in each harness` maps
    *ask* to `AskUserQuestion` in Claude Code; to `request_user_input`
    or `request_user_input_async` plus `sleep` in Codex, keeping the
    turn open until the answer arrives; and to a final-message question
    elsewhere. It covers the four-option limit, typed answers,
    multi-select and keeping the skill's procedure out of the question.
  - § CLI review pane describes the question's content area in general:
    `preview` in Claude Code, the question text in Codex.
  - Skills say *ask* instead of naming `AskUserQuestion`. Claude Code
    behaviour is unchanged.
  - `AGENTS.md` and the consumer marker block carry the same rule,
    including the final-message fallback for harnesses without a
    question tool.
  - Questions keep to four options: setup's team, Linear Project and
    active-project pickers, close's Objective question and the
    migration disambiguations show up to three candidates plus a
    create, search or "none" option. `/spades:quick` asks open gate
    criteria up to four per call. The document skills mark their
    draft-from-the-repo Create option *(Recommended)*.
- `agents_version`: 3.2.0 → 3.3.0.
- Skills bumped: `anti-patterns` 1.5.4 → 1.5.5, `approve` 3.4.0 → 3.4.1,
  `architecture` 1.4.4 → 1.4.5, `close` 4.15.0 → 4.15.1, `deliver`
  4.1.1 → 4.1.2, `evaluate` 3.10.0 → 3.10.1, `intent` 4.4.4 → 4.4.5,
  `leads` 3.4.0 → 3.4.1, `learn` 5.0.6 → 5.0.7, `loop` 1.14.1 → 1.14.2,
  `newproject` 3.8.0 → 3.8.1, `objective` 1.4.0 → 1.4.1, `patterns`
  1.4.4 → 1.4.5, `plan` 3.8.0 → 3.8.1, `quick` 2.5.0 → 2.5.1, `research`
  2.3.3 → 2.3.4, `review` 3.9.4 → 3.9.5, `scope` 4.2.1 → 4.2.2, `setup`
  4.12.0 → 4.13.0, `ship` 3.7.0 → 3.7.1.

## [6.7.2] — 2026-10-06

- **Patch**: `/spades:loop` lists a refused command as a pause. In a
  consumer repo, Claude Code's auto-mode permission check refused a
  production dry run mid-delivery. The loop paused correctly, but its
  Pauses table had no row for this, so the "Under a goal or driver" rules
  applied only because the agent improvised. Pause 15 now covers a refused
  command the remaining work needs, and the pause block names the command
  and the two ways forward: allow it, or run it with `!`.
- Skills bumped: `loop` 1.14.0 → 1.14.1.

## [6.7.1] — 2026-10-05

- **Patch**: `/spades:deliver` applies a pending Lead promotion on first
  delivery. When a Lead is promoted to a Scope, `/spades:leads` leaves
  `Lead promotion pending: L-<id> → S-<slug>` on the Scope and says the
  first delivery marks the Lead `promoted`. Deliver never said so, so the
  update depended on the agent noticing the audit line. Step 1 now applies
  it in the new delivery worktree, so it ships with the Scope's PR.
- Skills bumped: `deliver` 4.1.0 → 4.1.1.

## [6.7.0] — 2026-10-05

- **Minor**: Promoting a Lead asks the human for the route before anything
  runs. In a consumer repo, `/spades:leads --promote` chose the Quick route
  itself, and `/spades:quick` edited 8 files without a question. A second
  session ran `/spades:loop --promote L-…`. It wrote a Scope with its own
  type and priority, never invoking `/spades:scope`, and set out to run the
  loop on it. The promote section had the agent choose the route and said
  the human's say came later inside the target skill, but `/spades:quick`
  asks nothing once its gate passes. The loop's catch-all for "other
  questions" let it answer the Scope's questions too.
  - `/spades:leads --promote` recommends a route, then asks one question:
    Quick (when the gate holds), a Scope, or keep the Lead. It invokes the
    chosen skill, which composes the record. The Scope route ends at the
    Scope's confirmation, which offers the loop only when the promotion
    came through `/spades:loop`.
  - `/spades:loop` answers questions from Plan onward. An `L-…` argument
    (with or without `--promote`), or a missing Scope, ends the run with
    "Write the Scope first" and starts the intake in the human's turn.
    The Scope's confirmation there offers a fresh loop run.
  - `docs/FRAMEWORK.md` says the same in § Asking the Human and
    § Orchestration Order.
- `agents_version`: n/a.
- Skills bumped: `leads` 3.3.0 → 3.4.0, `loop` 1.13.0 → 1.14.0, `scope` 4.2.0 → 4.2.1.

## [6.6.0] — 2026-10-05

- **Minor**: A human's request for a change now starts the work in the
  same turn. In a consumer repo, a human asked during a `/spades:loop`
  run for a new identity-queue resolution. The agent finished the run,
  then answered with analysis ending "Should I scope it?", and asked
  twice more before scoping it. The operating rules told agents to "ask
  them to define one first" when a human asks for work without a Scope,
  and the Scope skill asked about each field in its own turn, so the
  agent asked before starting a ten-turn interview. When pushed, it
  wrote the Scope by hand without the skill.
  - `docs/FRAMEWORK.md § Asking the Human` is the contract. A request
    starts its intake at once: `/spades:quick` when the work passes the
    fast-track gate, otherwise `/spades:scope`. A request that arrives
    during other work is acknowledged at once and started when that
    work finishes or pauses. Skills ask only the decisions that the
    request, the artefacts and the repo leave open, put decisions open
    at the same point in one question, draft composition for the human
    to confirm, and name optional steps in one line.
  - `AGENTS.md` and the consumer marker block carry the same rules.
  - `/spades:scope` drafts every field and confirms the whole Scope with
    one question, which also holds delivery preference, priority and
    type. When the human asked for the change itself, that question
    offers `/spades:loop`. A request that passes the fast-track gate
    goes straight to `/spades:quick`.
  - `/spades:plan` derives the title, dependencies and filename and
    confirms the draft once. `/spades:objective` and
    `/spades:newproject` draft their records and confirm them once.
  - `/spades:approve` names the panel review in one line and continues.
    `/spades:deliver` and `/spades:ship` take a description from the
    request instead of asking for one. `/spades:quick` creates a Linear
    issue for a behavioural change without asking.
  - `/spades:loop` acknowledges a mid-run request and starts its intake
    at FINISHED or a pause.
- `agents_version` 3.1.0 → 3.2.0.
- Skills bumped: `scope` 4.1.3 → 4.2.0, `plan` 3.7.5 → 3.8.0,
  `approve` 3.3.5 → 3.4.0, `deliver` 4.0.3 → 4.1.0, `ship` 3.6.6 →
  3.7.0, `quick` 2.4.2 → 2.5.0, `objective` 1.3.3 → 1.4.0, `newproject`
  3.7.1 → 3.8.0, `loop` 1.12.0 → 1.13.0, `setup` 4.11.1 → 4.12.0.

## [6.5.1] — 2026-10-05

- **Patch**: `/spades:loop` ends its pauses cleanly under a goal or
  driver. Under `/goal /spades:loop S-…`, a hybrid Plan's human task paused
  the loop as designed, but the goal's condition named only the loop's
  completion and stayed unmet. The Stop hook re-prompted 78 times over
  about three hours, each prompt answered "Waiting on you", until Claude
  Code's no-progress guard handed control back. That happened 7 times. The
  loop now suggests a pause-aware condition (`/goal S-<slug> is closed, or
  /spades:loop has paused for my input`) when it starts under a goal that
  names only completion. It also answers each prompt during a pause with
  one status line and nothing else, so the harness returns control
  promptly. The README shows the same wording.
- Skills bumped: `loop` 1.11.0 → 1.12.0.

## [6.5.0] — 2026-10-01

- **Minor**: With `scm: github`, `/spades:leads` publishes every Lead as a
  GitHub issue in the repository behind `github.remote`, titled
  `<Lead ID> — <title>` and labelled `spades:lead` plus its type (`bug`,
  `feature`, `enhancement`, `security`, `documentation`, `testing`,
  `maintenance`), creating any missing label. Leads had mirrored only to
  Linear, so GitHub issues appeared only when an agent improvised one: a
  consumer repo with `scm: github` held 69 Leads and one ad-hoc issue. A
  repo with `backend: linear` too gets both mirrors, and promotion,
  closure, sightings and `--sync` keep each one current. A GitHub issue
  closes as completed for `done` and not planned otherwise. `security`
  Leads are published with the area, consequence and an evidence
  reference, keeping reproduction detail in the local record. New Lead
  frontmatter field `github_issue:` holds the issue URL. `ANTI-PATTERNS.md`,
  `ARCHITECTURE.md` and the README tracker table now say GitHub holds Lead
  issues and PRs while Scopes and Plans stay in the backend. The
  architecture-strategist persona's example finding names Notion
  rather than GitHub Issues.
- Skills bumped: `leads` 3.2.0 → 3.3.0, `setup` 4.11.0 → 4.11.1.

## [6.4.4] — 2026-09-24

- **Patch**: `/spades:evaluate` asks the human for every input through
  `AskUserQuestion`, including the result of each Human-verified row.
  The resume step used to ask "What did you find?" as an open question
  in the conversation. It now collects results as a checklist (tick the
  rows that passed, then PARTIAL / FAIL / *Not checked yet* for the
  rest) or one question per row, whichever suits the rows, across as
  many pages as the list needs. Evidence arrives through *Other*. A row
  left *Not checked yet* stays `pending` and is asked again on the next
  run. The re-run choice and the verification-plan agreement name
  `AskUserQuestion` too, and adjusting the hybrid split is a
  multi-select of the rows the human takes. `/spades:loop` lets the
  human answer the Human-row questions after its Stage 5A pause, with
  what they already reported offered as the proposed answers.
- Skills bumped: `evaluate` 3.9.9 → 3.10.0; `loop` 1.10.3 → 1.11.0.

## [6.4.3] — 2026-09-20

- **Patch**: `/spades:close Q-<id>` lands the marker flip on `main`. The
  Quick close committed `status: shipped` on the Quick branch and pushed
  it, but that branch was already squash-merged, so the flip never reached
  `main`: four merged Quick items on a consumer repo still read
  `shipping`. The close now prepares a one-commit bookkeeping branch from
  `main` through `/repo:newbranch` (B2–B6, `chore/ship-<q-slug>`), opens
  its PR, merges or hands it to the human, and mirrors Linear after the
  commit is on `main`. The source marker stays untouched until that
  landing step, so a failed run re-reads it. A Drop (PR closed unmerged)
  opens no bookkeeping PR — the marker never reached `main` — and deletes
  the marker from the checkout only after the Linear mirror.
  `docs/FRAMEWORK.md` says so in both Quick passages.
- Skills bumped: `close` 4.14.2 → 4.15.0.

## [6.4.2] — 2026-09-20

- **Patch**: `/spades:leads --list` renders one table per lifecycle state
  with the full Lead ID as the first column, instead of a heading per
  `area` — which, with one Lead per area, was a heading per Lead and hid
  the IDs the reader needs for `--show`, `--promote` and `--close`. Open
  rows sort by sightings then created; Area is the first path the record
  names; source, publication and mirror details print only for records
  that are unpublished, unmirrored or in conflict. Found on a 39-record
  board in a consumer repo.
- Skills bumped: `leads` 3.1.1 → 3.2.0.

## [6.4.1] — 2026-09-20

- **Patch**: `/spades:leads --promote` with no target hands the Lead to
  `/spades:scope` or `/spades:quick` instead of composing the record
  itself. The worker walks the fast-track gate to choose the route, returns
  a context packet (the Lead's What, Why, Suggested action, evidence and
  related Leads), the coordinator invokes the target skill so the human
  answers its questions, and the promotion is finished with the ID that
  skill confirms. Found when a Scope was written from a Lead without the
  Scope skill's conversation running.
- Skills bumped: `leads` 3.1.0 → 3.1.1.

## [6.4.0] — 2026-09-18

- **Minor**: Add the CLI review pane. In `review_format: cli`, every
  skill presents review-form content — drafts, artefact bodies,
  verification and verdict tables, the review digest — in the `preview`
  pane of the `AskUserQuestion` that asks the decision about it, instead
  of pasting it to the terminal. Every option carries the full content,
  long artefacts page one section per question, and nothing is cut off.
  Defined once in `docs/FRAMEWORK.md § CLI review pane`; skills reference
  it. Transient views (`status`, `list`, leads board) and briefs stay as
  terminal text.
- Skills bumped: `anti-patterns` 1.5.3 → 1.5.4, `approve` 3.3.4 → 3.3.5,
  `architecture` 1.4.3 → 1.4.4, `close` 4.14.1 → 4.14.2,
  `deliver` 4.0.2 → 4.0.3, `evaluate` 3.9.8 → 3.9.9, `intent` 4.4.3 → 4.4.4,
  `learn` 5.0.5 → 5.0.6, `newproject` 3.7.0 → 3.7.1, `objective` 1.3.2 → 1.3.3,
  `patterns` 1.4.3 → 1.4.4, `plan` 3.7.4 → 3.7.5, `review` 3.9.3 → 3.9.4,
  `scope` 4.1.2 → 4.1.3, `ship` 3.6.5 → 3.6.6.

## [6.3.2] — 2026-09-13

- **Patch**: Make Plan task disclosures keyboard operable with native buttons,
  visible focus and synchronized expanded state and detail references.
- Skills bumped: `plan` 3.7.3 → 3.7.4.

## [6.3.1] — 2026-09-13

- **Patch**: Record the verified shipment of project-lead assignment, mark
  its Plan shipped and Scope done, and retain the review and deployment audit.
- Skills bumped: none.

## [6.3.0] — 2026-09-13

- **Minor**: Add `/spades:projectlead` to assign a person to an existing
  Project. Local projects save a name or email; Linear projects look up,
  confirm and verify the selected user's assignment through MCP.
- Newproject offers lead assignment for its explicit new target, including
  during Setup. Project pages display the lead, and optional lead metadata
  is covered by the Project schema and fixtures.
- Skills: `projectlead` introduced at 1.0.0; `newproject` 3.6.4 → 3.7.0;
  `setup` 4.10.3 → 4.11.0 for its updated consumer skill listing.
- Rules bumped: `agents_version` 3.0.2 → 3.1.0 for the new skill listing.

## [6.2.1] — 2026-09-11

- **Patch**: Review all 70 Markdown files. Replace repeated warnings, historical
  fix narratives and vague framing with direct instructions; preserve clear
  text and historical audit records.
- Consolidate bootstrap, HTML presentation, versioning and lifecycle rules.
  Align current documentation with shared Scope PRs, canonical local records,
  and Loop's verification routing. Correct contradictory migration cancellation,
  Quick deletion, draft rejection, privacy classification and dependency-readiness
  instructions.
- Rules bumped: `agents_version` 3.0.1 → 3.0.2.
- Skills bumped:
  - `anti-patterns` 1.5.2 → 1.5.3
  - `approve` 3.3.3 → 3.3.4
  - `architecture` 1.4.2 → 1.4.3
  - `close` 4.14.0 → 4.14.1
  - `evaluate` 3.9.7 → 3.9.8
  - `intent` 4.4.2 → 4.4.3
  - `learn` 5.0.4 → 5.0.5
  - `list` 3.6.3 → 3.6.4
  - `loop` 1.10.2 → 1.10.3
  - `newproject` 3.6.3 → 3.6.4
  - `objective` 1.3.1 → 1.3.2
  - `patterns` 1.4.2 → 1.4.3
  - `plan` 3.7.2 → 3.7.3
  - `quick` 2.4.1 → 2.4.2
  - `research` 2.3.2 → 2.3.3
  - `review` 3.9.2 → 3.9.3
  - `scope` 4.1.1 → 4.1.2
  - `setup` 4.10.2 → 4.10.3
  - `ship` 3.6.4 → 3.6.5
  - `status` 3.6.3 → 3.6.4

## [6.2.0] — 2026-09-11

- Leads captures recurring discoveries with stable observation contexts,
  verifies local writes and mirror operations, and reports pending publication.
- `--list --all-worktrees` inventories distinct Leads and their source copies;
  `--sync L-<id>` reconciles pending mirror operations for recorded decisions.
- Evaluate, Learn and Research return verified worker receipts. Loop and Ship
  check evaluation completion and carry the authorised Lead records forward.
- The Plan schema accepts the `shipping` phase used for an open delivery PR,
  with a regression fixture in the local-frontmatter lint.
- Skills: `leads` 3.1.0, `evaluate` 3.9.7, `learn` 5.0.4, `research` 2.3.2,
  `loop` 1.10.2 and `ship` 3.6.4.

## [6.1.3] — 2026-09-06

- **patch**: Evaluate, Learn and Research end with a mandatory leads
  subagent handoff carrying the completed work's context. Leads always runs
  in a dedicated subagent; its description is unchanged. Claude Code uses
  `/spades:leads`; Codex uses `$spades:lead` to select the bundled skill.
- Evaluate records completion after its verdict; Loop and Ship ensure every
  participating Plan has that handoff before publication, including resumed
  runs. Research's standalone exit and Learn's completion flow reach it too.
- Skills bumped: `evaluate` 3.9.5 → 3.9.6; `learn` 5.0.2 → 5.0.3; `research` 2.3.0 →
  2.3.1; `leads` 3.0.3 → 3.0.4; `loop` 1.10.0 → 1.10.1; `ship` 3.6.2 → 3.6.3.

## [6.1.2] — 2026-09-06

- **patch**: all 14 HTML templates open at 120% using document-root CSS
  zoom. Responsive breakpoints scale with the content so narrow layouts
  activate at the same usable width. The shared rendering contract carries
  the default into every generated page and refresh.
- Skills bumped: `anti-patterns` 1.5.1 → 1.5.2; `architecture` 1.4.1 → 1.4.2;
  `evaluate` 3.9.4 → 3.9.5; `intent` 4.4.1 → 4.4.2; `leads` 3.0.2 → 3.0.3; `learn`
  5.0.1 → 5.0.2; `list` 3.6.2 → 3.6.3; `newproject` 3.6.2 → 3.6.3; `objective` 1.3.0 →
  1.3.1; `patterns` 1.4.1 → 1.4.2; `plan` 3.7.1 → 3.7.2; `review` 3.9.1 → 3.9.2;
  `scope` 4.1.0 → 4.1.1; `status` 3.6.2 → 3.6.3.

## [6.1.1] — 2026-09-06

- **patch**: evaluation pages use `heading_prefix` consistently in the skill
  and template. The shared HTML worker contract accepts digits in field
  names and validates substitutions before writing or opening a page;
  missing fields and unresolved tokens return a named error while preserving
  existing output. Template comments and literal examples are handled explicitly.
- Skills bumped: `evaluate` 3.9.3 → 3.9.4.

## [6.1.0] — 2026-09-05

- **minor**: a Scope names the Objective it delivered against once, at
  close. `/spades:close` (Scope roll-up) offers the project's open
  Objectives or *No outcome*, writes `strategy_link: O-<slug>` on the
  Scope, and with `backend: linear` labels the parent Issue
  `outcome/O-<slug>`. `/spades:scope` no longer asks for a strategy
  link at creation. A Scope outside a strategy stays valid.
- `/spades:objective` creates the `outcome/O-<slug>` label in an
  exclusive workspace label group `outcome` (description = the
  Objective's `strategy_link`) alongside the milestone and sister issue;
  records `linear_label_id`.
- `/spades:deliver` moves only the Plan sub-issue. In Linear a Scope's
  parent Issue is open from creation until close; phase lives on the
  Plans. FRAMEWORK § Hierarchy, § Scope status rollup, § Local Layout,
  and § Backend Interface state the rule.
- Skills bumped: `close` 4.13.1 → 4.14.0, `deliver` 4.0.1 → 4.0.2,
  `objective` 1.2.2 → 1.3.0, `scope` 4.0.1 → 4.1.0.

## [6.0.1] — 2026-09-05

- **patch**: HTML workers render quietly by default and open only the exact
  `open_path` selected by the active skill. Parent/reference updates and
  refreshes of an already-presented page stay quiet; helpers inherit the
  current task's presentation context.
- Project-document skills open only their transient review copy. Plan
  refreshes its Scope quietly, Evaluate refreshes its Plan quietly, and
  Ship presents only its target Plan. Each evaluation step presents its
  own page when that step is reached.
- `agents_version`: 3.0.0 → 3.0.1.
- Skills bumped: `anti-patterns` 1.5.0 → 1.5.1, `approve` 3.3.2 → 3.3.3, `architecture` 1.4.0 → 1.4.1, `close` 4.13.0 → 4.13.1, `deliver` 4.0.0 → 4.0.1, `evaluate` 3.9.2 → 3.9.3, `intent` 4.4.0 → 4.4.1, `leads` 3.0.1 → 3.0.2, `learn` 5.0.0 → 5.0.1, `list` 3.6.1 → 3.6.2, `newproject` 3.6.1 → 3.6.2, `objective` 1.2.1 → 1.2.2, `patterns` 1.4.0 → 1.4.1, `plan` 3.7.0 → 3.7.1, `review` 3.9.0 → 3.9.1, `scope` 4.0.0 → 4.0.1, `setup` 4.10.1 → 4.10.2, `ship` 3.6.1 → 3.6.2, `status` 3.6.1 → 3.6.2.

## [6.0.0] — 2026-09-05

- **major**: rename `/spades:do` to `/spades:deliver` and the fourth phase
  to Deliver. Update commands, operating rules, templates and workflow
  references. Existing delivery audit markers remain readable on resume.
- Scope, Plan and Approve reuse a non-default documentation branch across
  the session. Starting on main/master prepares one documentation worktree;
  writing another Scope or Plan reuses it and preserves pending edits.
- Scope records the intended delivery `branch:`. Deliver creates that
  separate branch/worktree from the current default branch, transfers the
  selected Scope's authorised records and records `base_commit:`. Delivery,
  evaluation and shipping share it; the documentation session stays available.
- Learning `area: do` becomes `area: deliver`; migrate existing learning
  frontmatter to the new value. Update command invocations to
  `/spades:deliver`; the old skill directory is removed.
- `agents_version`: 2.11.0 → 3.0.0.
- Skills bumped: `approve` 3.3.1 → 3.3.2, `deliver` 3.8.0 → 4.0.0, `evaluate` 3.9.1 → 3.9.2, `learn` 4.6.0 → 5.0.0, `list` 3.6.0 → 3.6.1, `loop` 1.9.0 → 1.10.0, `plan` 3.6.0 → 3.7.0, `quick` 2.4.0 → 2.4.1, `scope` 3.7.0 → 4.0.0, `setup` 4.10.0 → 4.10.1, `ship` 3.6.0 → 3.6.1, `status` 3.6.0 → 3.6.1.

## [5.22.0] — 2026-09-05

- **minor**: each new Scope delegates to `/repo:newbranch` and runs its
  Plans in the returned branch/worktree. Scope metadata records the branch
  and starting commit; dependent Plans can proceed after a confirmed PASS
  on that branch, and code Plans ship together in one delivery PR.
- `newbranch` owns default-branch cleanliness and remote freshness. Do,
  Quick, Ship, Close, review and reporting use the resolved worktree.
  Close prepares its bookkeeping worktree through the same entry point;
  completed work keeps its branches and worktrees.
- Existing commits remain with their branch's PR. Pre-existing uncommitted
  changes require an inclusion decision; commits verify the whole index
  and preserve excluded staged/unstaged work, including overlapping edits.
- Requires `repo` plugin 0.8.0 (`newbranch` 0.2.0) from `ai-skills`.
- `agents_version`: 2.10.0 → 2.11.0.
- Skills bumped: `approve` 3.3.0 → 3.3.1, `close` 4.12.0 → 4.13.0, `do` 3.7.0 → 3.8.0, `evaluate` 3.9.0 → 3.9.1, `leads` 3.0.0 → 3.0.1, `list` 3.5.0 → 3.6.0, `loop` 1.8.0 → 1.9.0, `newproject` 3.6.0 → 3.6.1, `objective` 1.2.0 → 1.2.1, `plan` 3.5.0 → 3.6.0, `quick` 2.3.0 → 2.4.0, `research` 2.2.0 → 2.3.0, `review` 3.8.0 → 3.9.0, `scope` 3.6.0 → 3.7.0, `setup` 4.9.0 → 4.10.0, `ship` 3.5.0 → 3.6.0, `status` 3.5.0 → 3.6.0.

## [5.21.1] — 2026-09-04

- **patch**: `scope`, `newproject`, and `setup` ask their questions
  again. The green-field rewrite left the fixed-option decisions
  (delivery, priority, type; backend, SCM, review format, active
  project) as headings with option lists, and an agent given a rich
  description filled them by inference and drafted the whole
  artefact. Each is now an explicit `AskUserQuestion` call with the
  inferred value first and marked *(Recommended)*, `scope` writes
  only after the conversation completes, and `newproject` asks for
  title, description, repos, and owners in turn. Skill versions:
  scope 3.5.0 → 3.6.0; newproject 3.5.0 → 3.6.0; setup 4.8.0 →
  4.9.0.

## [5.21.0] — 2026-09-04

- **minor**: the `spades-anywhere` sister plugin is removed from the
  repo and the marketplace; `spades` is the only plugin. The
  parity rule and PR parity section are gone from the maintainer
  `AGENTS.md`, and `AGENTS.md` / `FRAMEWORK.md` no longer describe
  which rules apply to the sister. `agents_version` 2.9.0 → 2.10.0.

## [5.20.0] — 2026-09-04

- **minor**: `/spades:leads` rebuilt as a standing notice-and-raise
  behaviour, following the spade-framework v4.0.0 Leads model. The
  agent raises a Lead the moment it notices an out-of-scope
  discovery, mid-task and without asking, then returns to the work.
  Each Lead carries exactly one classification from `security`,
  `documentation`, `testing`, `bug`, `feature`, `enhancement`,
  `maintenance`, chosen by a fixed precedence; a repeat discovery
  is recorded as a sighting on the existing Lead rather than a new
  file. The skill's description is written to make the agent invoke
  it proactively. Management is `--list`, `--show`, `--promote
  [<work-id>]`, and `--close "<reason>"`; promotion records the
  decision and hands off to `/spades:scope` or `/spades:quick`.
  The board drops the conversion funnel and shows open / promoted /
  closed with sightings.
- `do`, `learn`, and `review` no longer invoke `/spades:leads` on
  completion; capture is the working agent's own behaviour.
- `FRAMEWORK.md`: the Linear mapping for a Lead now carries the
  classification label and describes promotion as a label change
  plus hand-off.
- Skill versions: leads 2.3.0 → 3.0.0; do 3.6.0 → 3.7.0; learn
  4.5.0 → 4.6.0; review 3.7.0 → 3.8.0. `agents_version` 2.8.0 →
  2.9.0 (the `/spades:leads` row in the marker block).

## [5.19.0] — 2026-09-04

- **minor**: every skill rewritten green-field. Each SKILL.md now
  states the correct behaviour once, in positive terms, with the
  history of past corrections removed. The bodies are about 40%
  shorter (8.7k → 5.4k lines) with no contract dropped.

  Correctness fixes folded into the rewrite:

  - **The `.md` is what the AI reads in both modes.** `approve`,
    `evaluate`, `plan`, and the `close` flows read and edit the
    `.md`; in HTML mode the `.html` companion is re-rendered after
    the write. The `.<ext>`-switching instructions are gone.
  - **HTML is additive.** `setup`'s review-format prompt now says the
    `.md` is always written and the `.html` is added in HTML mode.
  - **`quick` branches on `scm:`.** `scm: github` opens a PR and the
    marker at `shipping`; `scm: local-git` commits, pushes when a
    remote exists, and writes the marker at `shipped` — the
    single-phase path `close` already described.
  - **`ship` Phase 2 is `/spades:close`.** Re-invoking ship on a
    `shipping` Plan reports the PR state and points at close, which
    lands the `Shipped` marker on main via the bookkeeping PR.
    `scm-github.md` is Phase 1 only; `docs/EXTENDING-SCM.md` and the
    AGENTS.md marker block say so.
  - **`review` reads the local `.md`** (canonical in both backends)
    rather than fetching Linear.
  - Dead references removed: `docs/FRAMEWORK.md#research`,
    `#learnings`, `§ Multi-persona Review`; `list` and `status` no
    longer filter on a non-existent `approval` status.
  - `newproject` writes `status: active`; `scope` writes
    `strategy_link` in its frontmatter block; `setup` scaffolds
    `objectives/` and `quick/`; the marker block gains `/spades:leads`
    and the 22-skill count.

- Skills bumped: `anti-patterns` 1.4.0 → 1.5.0, `approve` 3.2.0 →
  3.3.0, `architecture` 1.3.0 → 1.4.0, `close` 4.11.0 → 4.12.0, `do`
  3.5.2 → 3.6.0, `evaluate` 3.8.0 → 3.9.0, `intent` 4.3.0 → 4.4.0,
  `leads` 2.2.0 → 2.3.0, `learn` 4.4.0 → 4.5.0, `list` 3.4.0 → 3.5.0,
  `loop` 1.7.2 → 1.8.0, `newproject` 3.4.0 → 3.5.0, `objective` 1.1.0
  → 1.2.0, `patterns` 1.3.0 → 1.4.0, `plan` 3.4.0 → 3.5.0, `quick`
  2.2.0 → 2.3.0, `research` 2.1.0 → 2.2.0, `review` 3.6.1 → 3.7.0,
  `scope` 3.4.0 → 3.5.0, `setup` 4.7.1 → 4.8.0, `ship` 3.4.0 → 3.5.0,
  `status` 3.4.0 → 3.5.0.
- `agents_version` 2.7.2 → 2.8.0 (marker block: leads row, 22-skill
  count, ship → close finalisation, positive phrasing).

## [5.18.0] — 2026-08-31

- **minor**: five findings from Greptile's reviews of #85 and #86 were
  independently validated; the four that held are fixed here. Touches
  `skills/leads/` (2.1.1 → 2.2.0) and this changelog.

  **`--promote` recorded nothing when a later destination aborted.**
  A single `--promote` can produce several destinations, invoked in
  order. Step 8 said "the Leads stay `open` and nothing is recorded" —
  set-wide and unqualified — which collided with step 7's per-ID
  recording. Either reading orphaned an already-minted Scope: one on
  disk with no Lead pointing at it, both source Leads still `open` and
  re-promotable. Step 8 is now scoped per destination.

  **Nothing stopped a Lead being promoted twice.** Step 1 checked only
  that an ID existed. A Lead carrying `promoted_to:` is now refused,
  naming the item it already became.

  **The `rule` destination was unreachable from a bare `--promote`.**
  5.16.0 offered "a rule, not work" in the confirmation menu; 5.17.0's
  rewrite of that menu dropped it, leaving `--as rule` as the only
  path. Restored, and the matrix's exhaustiveness claim now says what
  it is exhaustive over.

  **Restoring `rule` re-introduced the bundling bug it was meant to
  avoid.** Caught by Greptile on this PR, in the fix above: the menu
  options are set-wide, so picking "a rule, not work" on three
  unrelated Leads sent all three through one docs invocation and
  marked them all promoted to the same document. Rule 2 now reads
  "Scope is the only destination that groups" and covers rule entries
  as well as Quick items — N Leads means N entries, each with its own
  `promoted_to:`.

  **`/spades:loop` does not invoke `/spades:review`.** The claim that
  it invoked `do`, `learn` **and** `review` was wrong on the third:
  the loop declines `/spades:review` as human-invoked and delegates
  bot review to `/codereview:loop`. Corrected — review-origin Leads
  cannot appear during a looped run, and the skill no longer implies
  they can.

  Not fixed, deliberately: dedupe does not supersede a Lead whose
  concern a rework removed. Real, but auto-closing on a scout's
  silence would let an LLM's non-observation retire recorded work.
  `--decline "fixed during rework"` already covers it in one line.

- **Release-gate catch-up.** `AGENTS.md` § Versioning requires four
  version locations and a changelog entry per PR. 5.12.0 through
  5.17.1 bumped `plugin.json` and both `marketplace.json` fields but
  never `.spades/version`, and added no entries. The pin is resynced
  and the eleven missing entries are written below, plus 5.11.0, which
  #73 also skipped. `agents_version` was correct throughout —
  `AGENTS.md` genuinely did not change.

  No consumer was affected: `skills/setup/` reads the plugin version
  from `plugin.json`, and only `agents_version` from `.spades/version`.
  The gap was the record, not the release.

## [5.17.1] — 2026-08-31

- **patch**: `/spades:do` Step 6 deferred Leads capture to "`/spades:loop`
  Stage 5". The loop has no Leads step and never had one, so under the
  loop capture was unreachable and nothing was ever filed. Capture
  belongs to the phase skill: `do`, `learn` and `review` each invoke
  `/spades:leads` on completion, and the loop needs no knowledge of it.
  Touches `skills/do/` (3.5.1 → 3.5.2) and `skills/leads/` (2.1.0 →
  2.1.1). (#86)

## [5.17.0] — 2026-08-31

- **minor**: `/spades:leads --promote` routed to `/spades:quick` off the
  scout's `size` estimate, sending work well past the 50-line cap to
  the fast path. Replaced with an explicit three-row routing matrix
  applied per Lead — related Leads share one Scope, a lone Lead goes
  Quick only if all ten of `/spades:quick` § The Gate pass, otherwise
  its own Scope. One `--promote` may now produce several destinations.
  Touches `skills/leads/` (2.0.0 → 2.1.0). (#85)

## [5.16.0] — 2026-08-31

- **minor**: `--promote` printed a command for the human to copy, which
  dead-ended at "what is the Scope called?" — nothing existed and no ID
  had been minted. It now invokes `/spades:scope` / `/spades:quick` /
  the docs skills with the seed context and records the ID they mint.
  The capture path still invokes nothing; promote may, because it is
  unreachable from a capture run. Touches `skills/leads/` (1.3.0 →
  2.0.0). (#84)

## [5.15.0] — 2026-08-31

- **minor**: `--promote` guessed Scope vs Quick from `size` with no way
  to disagree. It now confirms via `AskUserQuestion` and takes an
  `--as scope|quick|rule` override. One Lead per Quick item is
  absolute: `--as quick` across N Leads yields N Quick items, never one
  carrying several. Touches `skills/leads/` (1.2.0 → 1.3.0). (#83)

## [5.14.1] — 2026-08-31

- **patch**: the leads board's KIND column inherited `/spades:list`'s
  120px status column, sized for words like "delivering". `SIMPLIFICATION`
  overflowed into the next column. Widened to 158px, with `.pill`
  gaining `white-space: nowrap`. Touches `skills/leads/template.html`
  (v3.0.0 → v3.0.1). (#82)

## [5.14.0] — 2026-08-31

- **minor**: `/spades:leads` gated its Linear mirror on a `leads:` config
  value of its own and never read `backend:`. `backend: linear` with no
  `leads:` key defaulted to local, so Leads silently never reached
  Linear while every other artefact did; `backend: local` with
  `leads: linear` would have called `save_issue` against a config with
  no `linear:` section. The mirror now follows `backend:` like every
  sibling skill, and `leads:` is a kill switch only. Touches
  `docs/FRAMEWORK.md`, `skills/leads/` (1.1.0 → 1.2.0) and
  `skills/setup/` (4.7.0 → 4.7.1). (#81)

## [5.13.1] — 2026-08-31

- **patch**: the `worker-html-review` dispatch spec in
  `skills/review/reference/report-format.md` carried field names the v2
  template no longer used — only `summary_html` and `severity` survived
  across three blocks, nine scalars were undocumented, and
  `prose_sections: { synthesis_html }` named a placeholder the template
  does not contain. A worker following it rendered literal
  `{{block.persona_id}}` and lost every finding title. Both copies
  corrected against the template. Touches `skills/review/` (3.6.0 →
  3.6.1) and its template (v2.0.0 → v2.0.1). (#80)

## [5.13.0] — 2026-08-31

- **minor**: the leads board is rebuilt from `skills/list/template.html`
  with no palette transformation, so `:root` is byte-identical to the
  Cockpit deck — verified across 21 shared selectors. Also fixes two
  defects visible only in a browser: the BY AREA rail title-cased file
  paths (`Scripts/Lint/Frontmatter.Ts`), and the meta column left a
  separator dangling at its line break. Touches
  `skills/leads/template.html` (v2.0.0 → v3.0.0). (#79)

## [5.12.2] — 2026-08-31

- **patch**: `/spades:leads` filed Leads and then stopped — no board, no
  browser tab. The modes table promised bare invocation would "record
  and list" while two later rules said `--list` was the only mode that
  rendered and "do not render the board, do not open anything". The
  receipt section wins on a top-to-bottom read, so the render never
  fired. Replaced with one canonical § Render and open, branching on
  `review_format:`, reached from every mode that records. Touches
  `skills/do/` (3.5.0 → 3.5.1) and `skills/leads/` (1.0.1 → 1.1.0).
  (#78)

## [5.12.1] — 2026-08-31

- **patch**: the leads template was hand-rolled rather than derived from
  the fourteen `template.html` files already in the repo, so it
  diverged from the house design for no reason. Rebuilt on the shared
  Cockpit skeleton — same `header.cmd` → `.deck` → `.wrap.body` →
  `aside.rail` + `main` → `footer`, same class vocabulary, and the
  embedded `spades-frontmatter` yaml block the other transient views
  carry. Touches `skills/leads/` (1.0.0 → 1.0.1) and its template
  (v1.0.0 → v2.0.0). (#77)

## [5.12.0] — 2026-08-31

- **minor**: new skill `/spades:leads`. A Lead is an idea the AI had
  while doing something else — a problem noticed, an improvement seen —
  recorded so the human can pick what to build later. It is out of
  scope by construction, which is what separates it from a Learning
  (retrospective), a Plan risk (dies with the Plan), a review finding
  (blocks a merge) and a `// TODO` (no ID, no status, no decay policy).

  A scout sub-agent reads the source material and returns candidates
  through six gates and a per-source budget; the open Leads go into its
  prompt so duplicates come back as duplicates. Recording is a fan-out
  wave: `worker-file-lead` per Lead, `worker-linear-lead` when the
  backend is Linear. `--list` publishes the board sorted by provenance,
  with a funnel header carrying conversion against a 30–50% band.

  Never asks whether to record, and never writes code.

  Adds `skills/leads/` (1.0.0) and its template, a `leads:` config key,
  the Lead ID format, three backend operations and the Linear mapping
  in `docs/FRAMEWORK.md`, and capture hooks in `skills/do/` (3.4.0 →
  3.5.0), `skills/learn/` (4.3.0 → 4.4.0), `skills/review/` (3.5.0 →
  3.6.0) and `skills/setup/` (4.6.2 → 4.7.0). (#76)

  **`spades-anywhere` parity remains deferred.** The `learn` and
  `review` capture sources port near-unchanged; the `do` source scouts
  a git diff and `--promote`'s Quick gate counts lines of code, so both
  need the action-based equivalents. The hook edits to `do`, `learn`,
  `review`, `setup` and `docs/FRAMEWORK.md` are unported drift in
  rubric-covered files and need their own scope.

## [5.11.2] — 2026-08-12

- **patch**: `codereview:single` and `codereview:multi` were merged into
  a single `/codereview:fix` skill, so every SPADES reference to the old
  pair is updated. `/codereview:fix` takes a block of findings of any
  size, runs one subagent per finding, and never pushes — the caller
  does that.

  Touches `AGENTS.md` (agents_version 2.7.1 → 2.7.2),
  `docs/FRAMEWORK.md`, `skills/loop/` (1.7.1 → 1.7.2) and
  `skills/setup/` (4.6.1 → 4.6.2).

  `/codereview:loop` also now covers **every** review bot, not just
  CodeRabbit, so Stage 7's two-owner split moves with it.
  `reference/bot-review.md` loses its "other bots (Greptile and
  friends)" section — `/spades:loop` no longer runs a review cycle of
  its own, and no longer has a 3-round cap to run. What is left to
  `/spades:loop` is human threads and the final sweep before merge.

- **Requires** `codereview@ai-skills` ≥ 1.0.0.

- Also corrects a claim this changelog helped spread. 5.10.0 and the
  #14 entry state that CodeRabbit never retracts `CHANGES_REQUESTED`.
  It does, once every thread is closed. Stage 8's gate is unchanged —
  ignore `reviewDecision`, check human reviewers individually — but its
  stated reason is now the true one: `reviewDecision` is a single
  PR-level verdict that mixes bots and humans, so it cannot say *who*
  wants changes, and it lags the thread sweep that already answered
  the question.

## [5.11.1] — 2026-08-12

- **patch**: The `crx` plugin was renamed to `codereview` in the
  `ai-skills` marketplace. Every invocation reference SPADES makes to
  it is updated: `/crx:loop` → `/codereview:loop`, `/crx:single` →
  `/codereview:single`, `/crx:multi` → `/codereview:multi`, plus the
  plugin name in prose, the Stage 4 prerequisite probe
  (`$HOME/.claude/plugins/cache/ai-skills/{repo,codereview}`) and the
  install line (`/plugin install codereview@ai-skills`). The entries
  below are left untouched — they record what the plugin was called at
  the time.

  Touches `AGENTS.md` (agents_version 2.7.0 → 2.7.1),
  `docs/FRAMEWORK.md`, `skills/loop/` (1.7.0 → 1.7.1) and
  `skills/setup/` (4.6.0 → 4.6.1).

- **Requires** `codereview@ai-skills` ≥ 0.6.0 — the first version
  published under the new name. Anyone still on `crx@ai-skills` must
  uninstall it and install `codereview@ai-skills`; a plugin update
  does not follow the rename.

- Also backfills `.spades/version`, which PR #73 left at 5.10.0 while
  bumping `plugin.json` and the marketplace to 5.11.0. 5.11.0 has no
  entry of its own; the change it shipped is described under 5.10.0.

## [5.11.0] — 2026-08-11

- **minor**: version-only release for the `/spades:loop` autonomy change
  in #72, which shipped without a bump. The loop now approves Plans
  itself and reaches the evaluate sign-off only when the evaluation
  carried rows a human had to verify. Touches no files beyond the
  version manifests. (#73)

  Recorded retrospectively in 5.18.0 — #73 bumped `plugin.json` and
  `marketplace.json` but skipped `.spades/version` and this changelog.

## [5.10.0] — 2026-08-11

- **minor**: Stage 7 now **delegates CodeRabbit to `/crx:loop` and
  trusts it**, rather than wrapping it in a review loop of its own.

  The old shape — *7.1 wait → 7.2 crx → 7.3 other bots → 7.4
  converge* — had `/spades:loop` owning the waiting, the round
  counter, and the convergence, with `/crx:loop` reading as merely
  "the fix step" inside it. That framing is what invites an agent to
  drive the cycle itself: if you already own the wait and the
  convergence, doing the fixes inline feels equivalent. Observed
  live — one round via `/crx:loop`, then three hand-rolled in bash.

  The ownership split is now clean. **`/crx:loop` returns when
  CodeRabbit is clean** and owns the waiting, rounds, dispatch,
  fix-or-rebut, thread-closing and its own cap; the loop assumes it
  completed its contract, and if it stops short it says why. What
  remains genuinely the loop's — other review bots, human threads,
  the final pre-merge sweep — is stated as such.

  The duplicate wait and converge steps are gone, and the round cap
  is split by owner: `/crx:loop` runs its own; the loop keeps a
  3-round cap for its **own** non-CodeRabbit cycle only.

- Skills bumped: `loop` 1.5.4 → 1.6.0

## [5.9.2] — 2026-08-11

Two defects found by reading the loop as the agent that would execute
it, rather than as its author.

- **patch**: Stage 15 said a sibling Plan should "fall through to
  Stage 2 (or 1 if still `draft`)" — but § Loop state sends a `draft`
  Plan to Stage 2 (Approve). Stage 1 is `/spades:plan`, so following
  Stage 15 literally would have drafted a **second** Plan for work
  that already had one. It now re-enters at the Plan's derived stage
  and says explicitly that `draft` means Approve, never Plan.

- **patch**: Stages 12–13 said to "let B5 re-probe" without saying how
  close is still in play — B5 can't re-probe if close exited. Now
  explicit: don't let close exit (its `OPEN` branch already tells a
  driver that can merge to do so rather than exit), and if it has
  exited, re-invoke `/spades:close`, which re-enters at B5. Notes
  that re-invoking *close* is fine — only `/spades:loop` may never
  re-invoke itself.

- Skills bumped: `loop` 1.5.3 → 1.5.4

## [5.9.1] — 2026-08-11

- **patch**: FINISHED assertion 2 counted a **still-running** check as
  a failure. A check in flight has `conclusion: null`, and the query
  only tested `conclusion`, so a Scope a minute from done would have
  been paused with a check problem that didn't exist.

  Found by actually running the probe against a real merge commit
  rather than reading it — the post-merge run on `main` trails the
  merge by a minute or two, which is the common case, not an edge
  one. The query now separates `pending` from `failed`: failures
  pause, pending polls.

- Skills bumped: `loop` 1.5.2 → 1.5.3

## [5.9.0] — 2026-08-11

Review pass over the session's accumulated edits, asking of each one
"would this drive the right behaviour?"

- **minor**: **`/spades:close` no longer rolls a Scope up to `done`
  when its acceptance criteria are uncovered.** *"Every sibling Plan
  terminal"* is not *"the Scope is done"* — if Plans were deferred at
  planning and never written, the first condition is true of a Scope
  whose criteria are mostly untouched, and the silent rollup recorded
  that they were met.

  Observed live: a Scope with 7 acceptance criteria, 0 ticked, one
  Plan covering a fraction of them. The agent withheld the rollup and
  flagged it, which was right — but it had to deviate from the skill
  to avoid writing something false. Now the skill checks coverage
  first and, where criteria are uncovered, surfaces them and asks:
  leave the Scope open (recommended), or roll up with the uncovered
  criteria recorded so the claim traces to a decision rather than an
  oversight. Applies to both the Plan-Pass rollup and the standalone
  Scope roll-up route.

- **patch**: Fixed a real bug in `/spades:loop` Stage 10 — a bulk
  edit had spliced the deploy marker into the learning-gate's audit
  block, so an agent capturing a learning would have written a
  *deploy* marker.

- **patch**: Stage 8 no longer requests `reviewDecision` in its `gh`
  query. Fetching a field the very next line tells you to ignore
  invites using it.

- **patch**: Stage 11 described two different merges — the ship PR's
  and the bookkeeping PR's — with the same phrase, two lines apart.
  Now named explicitly.

- **patch**: Redundancy trimmed. Stage 7 no longer restates
  `/crx:loop`'s thread-closing mechanic (it keeps the principle and
  points at the owner), and the carry-forward restatement in
  § Pauses is three lines instead of six. `finish-checks.md` now
  records *why* the thread-sweep query is duplicated rather than
  referenced, so a future editor doesn't dedupe it into the nested
  reference the guidance forbids.

- Skills bumped: `close` 4.10.0 → 4.11.0, `loop` 1.5.1 → 1.5.2

## [5.8.1] — 2026-08-11

- **patch**: `/spades:close` **B5 now checks whether the bookkeeping
  PR merged instead of asking the human.** B1 already guarantees
  `scm: github`, so `gh` is always available — asking someone to
  report something the skill can determine is a worse answer than
  determining it.

  `MERGED` → continue. `OPEN` → say so and exit cleanly. `CLOSED`
  unmerged → surface and stop. **Only if the probe itself fails** —
  `gh` error, malformed response — does it ask, which is what the
  question was always for.

  This also removes a needless hand-off from `/spades:loop`: Stages
  12–13 merge the bookkeeping PR and B5's next probe simply sees it,
  rather than the loop asserting a merge to a skill that could have
  looked. The ordering guarantee is unchanged — the Linear mirror
  still never runs ahead of the audit trail landing on `main`.

- Skills bumped: `close` 4.9.0 → 4.10.0, `loop` 1.5.0 → 1.5.1

## [5.8.0] — 2026-08-11

- **minor**: `/spades:loop` now has one unambiguous definition of
  **finished**, and says so. New **Stage 15 finished gate** asserts
  all four against GitHub — never from memory of what the run did:

  1. Ship PR squash-merged
  2. Nothing open in GitHub — zero unresolved threads on **both** PRs,
     every check green on the merge commit, every linked issue closed
  3. Deploy successful — or `not configured`, shown as such
  4. Close bookkeeping PR squash-merged

  Any assertion unmet → pause with the failing one and its evidence.
  **A FINISHED block that isn't true is worse than none** — it's the
  one output a human trusts without checking.

  The block is visually distinct and appears **once per Scope**. No
  pause uses that shape, so from across the room "it finished" and
  "it's been waiting on you" are no longer one glyph apart. A Plan
  finishing on a multi-Plan Scope says so plainly and does *not*
  print it.

- **minor**: New **Stage 9 deploy gate**, between the ship-PR merge
  and everything that follows. If the repo deploys, that deploy must
  succeed before anything closes — a Plan whose deploy is broken has
  not shipped in any sense the word carries, and close writes
  `status: shipped`. Failure pauses.

  If the repo has no deployments configured, that is fine and is
  recorded as such. **The loop never reports a deploy as successful
  when none ran** — that would put a claim in the audit trail with no
  evidence behind it. Check-run-based deploys (Vercel, Netlify) are
  detected too.

- **patch**: Markers split — `Loop — plan complete.` per Plan,
  `Loop — FINISHED.` once per Scope. Previously one marker meant both,
  so the audit trail couldn't answer "is it *finally* done".

- **patch**: Stage 7's sub-loop moved to `reference/bot-review.md`
  and the finish probes to `reference/finish-checks.md`, keeping the
  body at 557 lines. Both carry a table of contents; neither
  references the other — one level deep, per `PATTERNS.md`.

- Skills bumped: `loop` 1.4.0 → 1.5.0

## [5.7.1] — 2026-08-11

- **patch**: `/spades:loop` Stage 8 no longer gates the merge on the
  PR-level `reviewDecision`. **CodeRabbit never posts `APPROVED` and
  never retracts `CHANGES_REQUESTED`**, so `reviewDecision !=
  CHANGES_REQUESTED` is an assertion that can never clear once the
  bot has flagged a PR — the loop deadlocked with every finding
  fixed and every thread resolved. Hit for real on PR #64.

  Zero unresolved threads is the real completion signal. The human
  gate stays and gets sharper: Stage 8 now checks each **human**
  reviewer's latest review individually, so a person asking for
  changes still pauses the loop while a bot's stale verdict doesn't.

- **patch**: Stage 7 now states what `CHANGES_REQUESTED` actually
  means — *review this thing* — with the two ways to clear it: fix
  it in code and push (preferred), or resolve it manually with a
  comment. And when a pushed fix leaves its thread open after the
  re-review, close it with `Fixed in <commit-hash>.` naming the real
  commit. `/crx:loop` owns that for CodeRabbit (crx 0.3.0); Stage 7.3
  does the same for other bots.

- Skills bumped: `loop` 1.3.0 → 1.4.0
- **Requires** `crx@ai-skills` ≥ 0.3.0 for the CodeRabbit half.

## [5.7.0] — 2026-08-11

- **minor**: `/spades:loop` gains a **learning gate** — a new Stage 10
  between the ship-PR merge and close. **Nothing closes until the
  question has been asked.** The work is merged and the lessons are
  freshest at that moment; once close runs the Plan is terminal and
  the moment has passed.

  - *Capture* → invokes `/spades:learn`, which writes the learning
    under `.spades/learnings/`.
  - *Nothing to capture* → proceeds straight to close.
  - Either answer is recorded (`Loop — learning captured: <path>.` /
    `Loop — learning declined.`) so a resumed run knows the gate was
    passed and never asks twice.

  The learning is written **uncommitted, on purpose**: Stage 11's
  close branches off `main` carrying it, and B3's sweep lands it in
  the bookkeeping PR alongside the `Shipped` marker and any Scope
  rollup — one PR for the whole close-out, per § Carry-Forward of
  SPADES-Owned Artefacts.

  **Ordering note.** The gate sits *after* the post-merge
  `/repo:sync`, not before it. `/repo:sync` refuses any dirty tree,
  so a learning written earlier would block the very sync that
  `/spades:close` requires to start on a clean `main`. That sync is a
  precondition of close, not a closing act; the loop's **final**
  `/repo:sync` is Stage 14, after the bookkeeping PR merges — which
  is now stated explicitly at both stages so the two aren't confused.

  Tail stages renumbered: close 10 → 11, bookkeeping review/merge
  11–12 → 12–13, final sync 13 → 14, next-Plan 14 → 15. The
  state-derivation table, the Pauses table, and the edge cases move
  with them. `deliverable_type: artefact` runs the gate too — lessons
  are just as real without a PR.

  The loop's completion block no longer suggests `/spades:learn`
  (it just asked), and `close`'s Plan-Pass flow omits the same
  suggestion when the audit trail shows a driver already asked.

- `/spades:loop` is 554 lines — over the 500 guideline, within the
  +20% allowance.

- **minor**: **`/spades:close` no longer requires a `/repo:sync` ahead
  of it**, and the loop no longer runs one. Close now fetches and
  branches straight off `origin/main`:

  ```bash
  git switch -c <bookkeeping-branch> origin/main
  ```

  So it works from wherever the previous phase left you, with a stale
  local `main` and a dirty tree, and uncommitted artefacts ride onto
  the new branch for B3 to sweep.

  This removes a genuine ordering trap rather than just a step:
  `/repo:sync` refuses a dirty tree, so demanding one before close
  made close **unreachable in exactly the case it exists for** —
  pending artefacts waiting to be recorded, the Stage 9 learning
  being the obvious one. Syncing is a cleanup concern and now happens
  once, after the close-out PR merges.

  Loop tail is therefore: `8 merge → 9 learning gate → 10 close →
  11–12 bookkeeping review + merge → 13 sync → 14 next Plan`. One
  sync, at the end.

  Stage 13 switches to the merged ship branch before invoking
  `/repo:sync` when it still exists locally — sync's post-merge
  deletion only fires for the checked-out branch, and without that
  the branch the pre-close sync used to clean would linger `[gone]`,
  accumulating one per loop.

  The change is stated **once, in the loop** — Stage 13 says the sync
  goes there, after close and only after close. It is not sprayed
  across the other skills as a set of "don't sync here" rules. What
  did change elsewhere is only what had become factually wrong:
  close's own precondition, and the handful of places that claimed
  close needed a sync first (`AGENTS.md`, the consumer marker block,
  `ship`'s post-PR hand-off, `FRAMEWORK.md § Freshness`). Those said
  the opposite of what the skill now does.

- **patch**: `agents_version` → 2.7.0 — the consumer marker block's
  close row no longer tells people to run `/repo:sync` first.

- Skills bumped: `loop` 1.1.0 → 1.3.0, `close` 4.7.0 → 4.9.0,
  `setup` 4.5.0 → 4.6.0, `ship` 3.3.0 → 3.4.0

## [5.6.0] — 2026-08-11

- **minor**: `/spades:loop` is now reachable by a driver. The
  `disable-model-invocation: true` flag is dropped so a `/goal` (or
  any driver the user set up) can delegate to it — the flag blocked
  that path along with everything else.

  The guard moves from the flag to the skill body, mirroring the same
  change made to `crx:loop`:

  - A new **§ Who may invoke this** names the only two legitimate
    starts — the user invoking it, or a goal/driver the user
    established — and rules out reaching for it unprompted.
  - **The description deliberately carries no trigger conditions.** It
    says what the skill does and never when to fire, so a Scope
    existing, a Plan sitting in `draft`, or the user merely discussing
    loopable work cannot pull it in. It also states outright that the
    skill is not for autonomous use.

- **minor**: **Artefacts now carry forward instead of gating a
  phase.** New `docs/FRAMEWORK.md § Carry-Forward of SPADES-Owned
  Artefacts` makes it a framework contract:

  > Uncommitted SPADES-owned paths never block a phase. They are
  > carried forward and swept into the next commit the pipeline makes.

  The old behaviour made each phase's artefacts wait for a PR before
  the next phase started — so a Plan file, its audit-trail edits, and
  two evaluation pages each wanted a commit of their own, and the PR
  count grew with every step until the human was merging bookkeeping
  instead of shipping work.

  - The allowlist is exactly `.spades/`, `AGENTS.md`, `INTENT.md`,
    `ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md`. Every
    committing phase sweeps it — **allowlist only, never `git add
    -A`**, which is the whole safety property: SPADES stages what
    SPADES wrote and nothing else.
  - **Files outside the allowlist are the human's work in progress.**
    Never auto-staged, never blocking, mentioned once so the human
    knows they are there. Staging someone's unrelated edits into a
    Plan's PR is a worse error than leaving them uncommitted.
  - Sweeps happen in `do` (each task commit), `ship` (pre-push — the
    last chance to reach the deliverable PR), `quick` (its single
    commit), and `close` (B3, the final catch-all — which is why
    close tolerates a dirty tree by design).

  Fixes the inconsistency that caused the stall: `close` tolerated a
  dirty tree, `ship` prompted about one via `AskUserQuestion`, and
  `/spades:loop` sat between them waiting. Because every committing
  phase now sweeps, the tree is SPADES-clean at every hand-off — which
  is what lets `/repo:sync` run between phases at all, since it
  hard-refuses a dirty tree. A refusal is now a genuine anomaly (a
  human edit outside the loop), not routine pipeline state.

- **patch**: `agents_version` → 2.6.0. The consumer marker block gains
  the carry-forward rule so downstream repos inherit it.

- `/spades:loop` is 506 lines, over the 500 guideline by ~1%, within
  the allowance for this accommodation.

- Skills bumped: `loop` 1.0.0 → 1.1.0, `close` 4.6.0 → 4.7.0,
  `do` 3.3.0 → 3.4.0, `ship` 3.2.0 → 3.3.0, `quick` 2.1.0 → 2.2.0,
  `setup` 4.4.0 → 4.5.0

## [5.5.0] — 2026-08-10

- **minor**: Every SKILL.md body is now **under 500 lines**, the
  documented ceiling for optimal performance. A skill body loads in
  full on every invocation, so bulk is a fixed tax that dilutes the
  specific rules that matter.

  | Skill | Before | After |
  |---|---|---|
  | `close` | 1149 | 249 |
  | `setup` | 917 | 487 |
  | `review` | 842 | 415 |
  | `evaluate` | 708 | 494 |

  Nothing was deleted. Content moved into `reference/` files that
  load on demand, following the pattern `skills/ship/` already used
  for its SCM drivers:

  - `close/reference/flow-plan-pass.md`, `flow-quick.md`,
    `flow-status-change.md` — five close flows where any one run
    needs exactly one. The shared bookkeeping-PR machinery (B1–B7)
    stays in SKILL.md because every flow uses it; seven near-identical
    status-change routes collapsed into one table.
  - `setup/reference/agents-md-block.md` — the consumer AGENTS.md
    marker-block template, which is written verbatim rather than
    reasoned about; `backend-migration.md` — Step 2.6, which only
    fires on a backend switch.
  - `review/reference/report-format.md` — the envelope schema,
    dispatch banner, tiered digest, and persisted-report contract.

  `evaluate` needed no split: its two HTML worker specs were
  near-identical, so page 2 is now expressed as a delta on page 1.

  Two constraints from the official guidance are honoured throughout
  and recorded in `PATTERNS.md`: **references stay one level deep**
  from SKILL.md (nested references cause partial reads and
  incomplete instructions), and **every reference file carries a
  table of contents** so a partial read still reveals full scope.

- **minor**: `agents_version` → 2.5.0. The consumer marker block's
  skill table was stale at 19 — it now lists all 21, adding
  `/spades:objective` and `/spades:loop`, and the defer-to-plugins
  section covers `crx` alongside `repo`.

- **patch**: `PATTERNS.md` — the "templates live inside the producing
  skill" rule now reads *skill **directory***, which is what the 26
  existing sibling `template.html` files already demonstrated.
  Documents the `scripts/` / `reference/` / `assets/` anatomy, when
  each applies, and the two binding constraints above. `template.html`
  deliberately stays a flat sibling: it is addressed by exact path
  from `FRAMEWORK.md § worker-html-*`, and flat siblings are a
  documented layout.

- Skills bumped: `close` 4.5.0 → 4.6.0, `setup` 4.3.0 → 4.4.0,
  `review` 3.4.0 → 3.5.0, `evaluate` 3.7.0 → 3.8.0

## [5.4.0] — 2026-08-10

- **minor**: New skill `/spades:loop` — the **delivery entry point**,
  the counterpart to `/spades:setup`'s bootstrap entry point. The
  human writes the Scope; the loop drives everything downstream of it
  in one invocation:

  ```
  plan → approve → do → evaluate → [HUMAN SIGN-OFF] → ship
       → bot review (/crx:loop + non-CodeRabbit bots) → squash-merge
       → /repo:sync → close → bookkeeping-PR review → merge → /repo:sync
  ```

  Slash-only (`disable-model-invocation: true`) — typing it is the
  human's standing authorization to push, open PRs, post and resolve
  **bot** review threads, and squash-merge, bounded to the resolved
  Scope's own Plans, branches, and PRs.

  - **One designed pause: the Evaluate sign-off.** `/spades:evaluate`
    derives the verdict; a human confirms it. The loop prints the
    pause and *ends its turn* rather than using `AskUserQuestion`, so
    the human can talk freely — ask why a row passed, have a check
    re-run — while they work through the evaluation. Only an explicit
    affirmative advances the loop; silence and questions are not
    sign-off.
  - **Routing doctrine — AI by default.** The loop answers Approve's
    and Evaluate's routing questions with `ai` unless the AI
    genuinely *cannot* do the work (physical access, credentials it
    can't hold, knowledge only the human has, an outward-facing act
    the human must own). "A human would do it better" is explicitly
    not a reason: oversight lands at the sign-off gate and isn't
    duplicated across tasks.
  - **The Approve gate is executed, not skipped.** All six checks are
    walked; a clean sweep may self-approve. Any failed check, any
    `ARCHITECTURE.md` / `PATTERNS.md` / `ANTI-PATTERNS.md` conflict,
    and any Plan touching auth, crypto, secrets, permissions, public
    API contracts, schema migrations, or data deletion pauses for the
    human.
  - **Twelve pause conditions** besides sign-off, including any
    unresolved **human** review thread (never auto-resolved), a red
    or pending required check, `CHANGES_REQUESTED`, a merge conflict,
    a branch-protection refusal, and any child skill's abort —
    surfaced verbatim. Guardrails are never worked around.
  - **Defers, never re-implements.** CodeRabbit triage goes to
    `/crx:loop`; git state goes to `/repo:sync` and `/repo:branch`;
    each phase is a real invocation of the owning skill. The loop
    handles only what `/crx:loop` deliberately leaves alone — other
    review bots such as Greptile — under the same fix-or-rebut
    discipline.
  - **State is derived, not duplicated.** No state file: stage comes
    from the Plan's `status:` plus the markers other skills already
    write (`PR opened:`, `Shipped`, `Evaluation — verdict:`), with
    `Loop — …` audit-trail lines added only for facts SPADES doesn't
    otherwise record. A looped run and a hand-driven run are
    indistinguishable to `/spades:status`, `/spades:close`, and the
    backends, so a human can take over or hand back at any stage
    boundary.
  - **Multi-Plan Scopes** are walked one Plan at a time in
    `depends_on:` order, each with its own sign-off gate.

- **minor**: `docs/FRAMEWORK.md` → v2.14.0. New § *Orchestration
  Order (`/spades:loop`)* documents the delivery DAG and the three
  rules that keep it acyclic: no callee invokes the loop; the loop
  **aborts** on missing prerequisites where `/spades:setup` **drives**
  them inline (the deliberate asymmetry that stops the § Bootstrap
  Order deadlock recurring one layer up); and the loop never
  re-invokes itself. Also documents the two bounded back-edges —
  evaluate-PARTIAL → do (cap 2) and bot-review round → push (cap 5)
  — on the principle that an uncapped back-edge is the same bug class
  as a cycle, just slower to fail.

- **patch**: `AGENTS.md` → 2.4.0. Adds § *Running the phases: by
  hand, or via `/spades:loop`* and § *The same rule for CodeRabbit —
  defer to the `crx` plugin*, extending the existing one-directional
  defer rule (SPADES → `repo`) to cover SPADES → `crx`. Corrects the
  stale skill count (16 → 21).

- **patch**: `README.md` — adds the autopilot section and the
  `/spades:loop` row; corrects the stale skill count (15 → 21).

- **minor**: The CI lint parser is now **TypeScript** —
  `scripts/lint/frontmatter.py` → `scripts/lint/frontmatter.ts`. Same
  parser, same schemas, same exit codes, same output strings; only the
  language changed.

  - **Still zero-dependency.** Node built-ins only — no
    `package.json`, no `node_modules`, no `npm install`, no
    `tsconfig.json`, no compiled output. Node 22.18+ runs `.ts`
    directly via native type-stripping, so `node frontmatter.ts` is
    the whole invocation. This preserves exactly the property the
    stdlib-only Python had, which is what made the toolchain
    carve-out acceptable in the first place.
  - **Verified identical, not assumed.** A differential harness ran
    both implementations over every artefact the lints touch (21
    skills, 5 agents, all projects / scopes / plans, the example and
    fixture corpora) plus 17 synthetic edge cases — no frontmatter,
    unterminated block, duplicate key, unparseable line, CRLF, tabs,
    embedded quotes and backslashes, HTML `<script>` frontmatter,
    unclosed `<script>`, comment lines, list continuations, empty and
    zero-byte files — and every usage-error path. 210 invocations,
    byte-identical stdout, stderr, and exit code throughout. Python's
    `repr()` quoting and argparse's wrapped usage banner are
    reproduced deliberately so CI log output doesn't shift.
  - **Erasable-syntax constraint** documented in the file header,
    `scripts/lint/README.md`, and `ARCHITECTURE.md`: Node strips types
    rather than compiling them, so `enum`, `namespace`, and parameter
    properties are unavailable in lint sources.

  Carried over from the Python fix this replaces: the frontmatter key
  regex accepts hyphens. Harness-level skill frontmatter uses
  hyphenated keys (`disable-model-invocation`, `allowed-tools`) and
  the parser rejected the whole file as malformed on sight of one. The
  SPADES artefact schemas are unaffected: they use underscore keys,
  and the per-kind allow-lists still decide which keys a project /
  scope / plan / learning file may carry.

- **patch**: `.github/workflows/lint.yml` — `actions/setup-python@v5`
  → `actions/setup-node@v4` across all five jobs, with the version
  pinned once via a `NODE_VERSION` env var. The `examples` job gained
  an explicit toolchain step; it previously had none and relied on the
  runner image's preinstalled `python3`.

- **patch**: `ARCHITECTURE.md` § *External Toolchain Policy*,
  `PATTERNS.md` § *Approved Libraries*, and `scripts/lint/README.md`
  § *Dependencies* updated to describe the TypeScript toolchain and
  its Node version floor. The policy shape is unchanged — CI-only,
  built-ins only, bounded to `scripts/lint/`, never at runtime.

- Skills bumped: `loop` (new, 1.0.0)

**Requires** `crx@ai-skills` ≥ 0.3.0 and `repo@ai-skills` ≥ 0.5.0 —
`/crx:loop` and `/repo:sync` were slash-only before those versions
and could not be invoked by a driving skill.

## [5.3.0] — 2026-07-10

- **minor**: Break the `setup ⇄ repo:init ⇄ newproject` bootstrap
  deadlock. Running `/spades:setup` in a fresh, empty directory used
  to bounce the human between three skills with no valid starting
  point: setup aborted to `/repo:init` ("run it first, then re-invoke
  setup"), setup exited to `/spades:newproject` ("run it first, then
  re-run setup"), and `/spades:newproject` aborted back to
  `/spades:setup` whenever `.spades/config` was missing — but config
  is only written *after* setup's project step, so newproject could
  never satisfy its precondition before setup finished. A three-way
  cycle. `/spades:setup` is now the **single entry point** and drives
  its own prerequisites inline in one pass:
  - **Git missing** → setup runs `/repo:init` inline (Pre-Flight
    Step 2), re-probes, and only aborts if the human cancels it. No
    "run it first and come back". Still defers to the `repo` plugin
    (it calls the skill, doesn't hand-roll `git init`).
  - **No active project** → setup writes `.spades/config` first (with
    `project:` unset), then invokes `/spades:newproject` inline (new
    Step 3.5), which fills `project:` (and `linear.project_id`) back
    in. The on-disk backend is what makes the inline call legal.
  - `/spades:newproject`'s precondition is reframed as "a config with
    a backend exists" and its abort is one-directional — standalone
    with no config → "run `/spades:setup` first" (setup then creates
    the project itself; the human is never sent back). The edge only
    ever points `setup → {repo:init, newproject}`, never back.
  - Canonical DAG documented in `docs/FRAMEWORK.md § Bootstrap Order`
    as a load-bearing invariant, so future edits can't silently
    reintroduce the cycle. AGENTS.md § "If you don't have a git repo
    yet" updated to match (auto-init, not manual re-invoke) →
    `agents_version` 2.2.0 → 2.3.0.
- Skills bumped: `setup` 4.2.0 → 4.3.0, `newproject` 3.3.0 → 3.4.0.
  FRAMEWORK.md doc version 2.12.0 → 2.13.0.

## [5.2.0] — 2026-06-20

- **minor**: Reconcile the version that PR #57 (the cockpit HTML-template
  redesign) left un-bumped. #57 redesigned every skill's `template.html`
  to the dark "cockpit" design and wired the skills to feed new fields
  (objective banner, structured component/rule/ban cards, review-echo
  state, trivial counts), but shipped at 5.1.0 — so the updater treated
  installs as current and the redesign never reached anyone. The change
  is additive (new optional frontmatter fields with `|default`
  fallbacks, new render scalars; the static render contract is
  preserved), hence minor. Bumping to 5.2.0 makes the redesign install.
- Skills bumped: `anti-patterns` 1.3.0 → 1.4.0, `architecture` 1.2.0 →
  1.3.0, `evaluate` 3.6.0 → 3.7.0, `intent` 4.2.0 → 4.3.0, `learn`
  4.2.0 → 4.3.0, `list` 3.3.0 → 3.4.0, `newproject` 3.2.0 → 3.3.0,
  `objective` 1.0.0 → 1.1.0, `patterns` 1.2.0 → 1.3.0, `plan` 3.3.0 →
  3.4.0, `review` 3.3.0 → 3.4.0, `scope` 3.3.0 → 3.4.0, `status` 3.3.0
  → 3.4.0
- **minor (AGENTS.md)**: Make the version-bump rule hard to miss after
  the #57 miss, using Anthropic's own instruction-adherence guidance
  (sparing `IMPORTANT`/`YOU MUST` emphasis, conciseness, point-of-use
  repetition, a forced self-check). § Versioning now leads with a
  **release gate** the agent must fill in (`old → new` per line) before
  any commit touching the plugin; a one-line hard rule is added to
  "What You Must Never Do"; and a point-of-use reminder sits in the git
  operations section. `agents_version` 2.1.0 → 2.2.0.

## [5.1.0] — 2026-06-16

- **minor**: Introduce a third version level — `agents_version`, an
  independent semver for `AGENTS.md` pinned in `.spades/version`. The
  consumer-repo marker block now carries the AGENTS.md version instead
  of the plugin version, so a consumer's rules read as stale only when
  the rules themselves change, not on every unrelated plugin PR.
  Rewrites AGENTS.md § Versioning (two levels → three) and updates
  `/spades:setup` to stamp the marker with `agents_version` and to
  write both pins into the consumer's `.spades/version`.
- **fix**: Reconcile the plugin version that the v5.0.0 PR (#55, the
  Objectives feature) left un-bumped — it shipped a new `objective`
  skill but kept the plugin at 5.0.0, so the updater treated installs
  as current and the skill never reached anyone. Bumping to 5.1.0 makes
  the Objectives feature actually install.
- Skills bumped: `setup` 4.1.0 → 4.2.0
- AGENTS.md: introduced at `agents_version=2.1.0`

## [5.0.0] — 2026-06-15

**MAJOR** — Headline feature: Objectives (`O-`), a first-class
strategic layer independent of Scopes. This release also reconciles
the recorded plugin version with the manifest: `plugin.json` had
advanced to `5.0.0` during the skill-isolation refactors while the
CHANGELOG, `marketplace.json`, and `.spades/version` lagged at the
3.x line — all are now aligned at `5.0.0`.

An **Objective** is a coherent strategic action associated with a
project (Rumelt / OKR-objective sense). It is an independent sibling
of a Scope — never a parent or child, never attaches to or gates on a
Scope. Objectives are optional, repeatable, and do not run the
six-phase loop; their states are `open → complete | abandoned`.
Completion is the team lead's ungated judgement and never cascades to
the Project or any Scope. The record is minimal (name + 2–4 sentence
description, optional `strategy_link`). In `linear` mode an Objective
mirrors to a ProjectMilestone (`O-<slug>`) plus a sister tracking
Issue whose Done state is the completion signal; in `local` mode it is
just `.spades/objectives/O-<slug>.md`.

- **New skill**: `/spades:objective` (create or edit) — version `1.0.0`.
- **FRAMEWORK.md** (v2.11.0 → v2.12.0): Hierarchy → Objectives;
  Objective ID; local-layout `objectives/`; objectives frontmatter
  schema; backend ops (`create/get/list/update_objective`) + driver
  mapping; Terminal states (`complete`, no `rejected`);
  Target-Resolution ancestor row + objective-close exemption; Drift
  status-type mapping.
- Skills bumped: `objective` (new) 1.0.0, `close` 4.4.0 → 4.5.0
  (Objective Complete + Abandonment flows), `list` 3.2.0 → 3.3.0,
  `status` 3.2.0 → 3.3.0. AGENTS.md updated (skill table, hierarchy,
  fan-out).

## [3.11.0] — 2026-06-06

**MINOR** — Harden `/spades:close` against bad `gh pr view`
outcomes. Closes HIGH finding F-1 from the rev-8 plugin logic
review: previously, a transient `gh` auth/network failure on a
Quick item could push the human to *Drop* — which deletes the
marker — even though the underlying PR may have merged
successfully. Drop is the data-loss path; a failed probe must
never be sufficient signal to take it.

**Quick Close Flow — Step 1:**

- New "Outcome A — probe failure" branch (auth, network,
  malformed `gh` response, missing required JSON fields). On
  probe failure, abort cleanly with a remediation pointer
  (`gh auth status`, network, rate limit). Drop is NOT offered.
- New `CLOSED` decision option: *Update PR — the work shipped
  under a different PR*. Captures the replacement PR URL via a
  free-form follow-up, rewrites `pr_url` on the marker, re-probes.
  Handles the force-replace pattern (original PR closed, work
  shipped under a different PR number) without losing the audit
  trail.
- `OPEN` branch unchanged.
- `MERGED` branch unchanged (now requires `mergeCommit.oid`
  present, surfaced via the probe-failure branch if missing).

**Plan Pass Flow — Step 1:** same probe-failure branch added
(numbered Step 3). The Plan Pass Flow already exits cleanly on
non-MERGED, so this only adds the missing `gh`-error path —
surfacing the remediation explicitly instead of letting humans
guess. No destructive write happens here before Step 2.

- Skills bumped: `close` 4.1.1 → 4.2.0.
- No skill behaviour changes in `spades-anywhere` — its Quick
  Close Flow uses `AskUserQuestion` for the trigger, not `gh`.

## [3.10.0] — 2026-06-06

**MINOR** — Parent-status precondition. Producing skills (`scope`,
`plan`, `approve`, `do`, `evaluate`, `ship`, `close` Pass route)
now refuse hard when an ancestor in the target's container chain
has terminal status `abandoned` (or, for Projects, `archived`).
No override.

Pairs with the deliberate-no-cascade rule already in
`docs/FRAMEWORK.md § Terminal states`: abandoning a Scope does NOT
auto-reject its in-flight Plans, but every producing skill is now
the gatekeeper at the front door. Without the refusal, new work
silently lands on a dead initiative and the audit trail loses its
meaning. Closes HIGH finding H-2 from the rev-7 plugin logic
review.

Contract lives in `docs/FRAMEWORK.md § Target Resolution →
Parent-status precondition`; each producing SKILL.md adds one
Pre-Flight step referencing the rule.

Exemptions: `/close --abandon` and `/close --reject` (the actions
that *create* terminal status), `/list` and `/status` (read-only),
and `/quick` (independent of the Scope/Project hierarchy).

Mirrored in `spades-anywhere` v0.9.0.

- Skills bumped: `scope` 3.1.3 → 3.1.4, `plan` 3.1.3 → 3.1.4,
  `approve` 3.1.0 → 3.1.1, `do` 3.1.2 → 3.1.3, `evaluate`
  3.4.0 → 3.4.1, `ship` 3.1.2 → 3.1.3, `close` 4.1.0 → 4.1.1.
- Plugin version pin (`plugins/spades/.spades/version`) brought
  in sync with `plugin.json`.

## [3.9.0] — 2026-06-06

**MINOR** — Two-phase quick path. `/spades:quick` now writes the
marker at `status: shipping` (PR opened, not yet merged), and
`/spades:close Q-<id>` flips it to `status: shipped` after
verifying the merge via `gh pr view`. Mirrors the Plan ship →
close two-phase shape — `status: shipped` always means *actually
merged*, never PR-opened-but-unmerged.

Closes HIGH finding H-3 from the rev-7 plugin logic review and
incidentally closes MED finding M-5 (`/close` not recognising
`Q-` targets).

**`/spades:quick` changes:**
- Frontmatter `status: shipped` → `status: shipping`.
- Audit-trail line at marker-write: `Quick-path opened. Type: …`
  (the `Shipped` line is written later by `/spades:close`).
- Linear status transitions: Todo → In Progress → In Review only.
  The In Review → Done transition is `/spades:close`'s job.
- Confirmation nudge added: *"PR opened. Run `/spades:close Q-<id>`
  after it merges to finalise."*

**`/spades:close` changes:**
- Step 0 target detection recognises `Q-<slug>-<suffix>` IDs.
- New **Quick Close Flow** (lightweight — no bookkeeping PR, no
  Scope rollup):
  - `gh pr view` probe: merged → flip to shipped; open →
    ask Wait/Drop; closed-unmerged → ask Drop/Cancel.
  - On flip: append `Shipped (github). PR: …. Merge: <sha>.
    Merged by: <login>.` to the marker's audit trail
    (matches canonical Plan-close grammar).
  - On drop: delete the marker file (quick items have no
    `abandoned`/`rejected` terminal status — see § Deliberate
    non-goals in FRAMEWORK.md).
  - Linear In Review → Done on flip; In Review → Cancelled on drop.

**FRAMEWORK.md** § ID Format § Quick-item ID and § Fast-Track Path
updated to describe two-phase explicitly. § Terminal States's
"Quick items have no abandoned state" paragraph extended to
mention `/spades:close`'s Drop handling.

Mirrored in `spades-anywhere` v0.8.0 (same shape, human-confirm
trigger instead of PR-merge).

- Skills bumped: `quick` 2.0.1 → 2.1.0, `close` 4.0.0 → 4.1.0.

## [3.7.0] — 2026-06-05

**MINOR** — Universal additive HTML rule. Every producing skill
now writes the canonical `.md` in **both** modes; in HTML mode
it ADDITIONALLY writes the `.html` companion. CLI mode = `.md`
only; HTML mode = `.md` + `.html` coexisting. Strip the `.html`
out of HTML mode and you have CLI mode.

User context:

> *html mode is basically an alternative that also generates a
> html file...because its easier for a human to read. For ai
> files, agents, patterns, architecture etc...they should also
> generate a human read html file...but remember, they're there
> for the ai...so md is a must. In all cases, cli mode is just
> the html alternative — if its cli mode you just replace html
> with md/cli the whole way through.*

Fixes a real inconsistency: scope / plan / learn / review /
newproject used to **swap** extensions (CLI = `.md` only;
HTML = `.html` only). That meant in HTML mode the `.md` didn't
exist on disk — so the AI, other harnesses (Cursor, Codex,
Aider, Cline), and the GitHub web UI all lost the readable
markdown form. Project docs (intent / architecture / patterns /
anti-patterns) were already additive; evaluate was already
correct in its own way. This PR makes the rule universal.

### Skills changed

| Skill | Before | After |
|-------|--------|-------|
| `scope` | CLI=`.md`; HTML=`.html` only | `.md` always; HTML mode also writes `.html` |
| `plan` | same | same |
| `learn` | same | same |
| `review` | CLI=`.md`+terminal digest; HTML=`.html`+terminal digest (double-render) | `.md` always; HTML mode adds `.html` and **suppresses** the CLI digest (HTML is the only surface; `.md` is the fallback if HTML doesn't display); CLI mode unchanged |
| `newproject` | CLI=`.md`; HTML=`.html` only | `.md` always; HTML mode also writes `.html` |

In each SKILL.md:

- "Output format" section rewritten: `In both modes write .md;
  in HTML mode additionally write .html`. The "format swap only"
  language removed.
- The CLI-vs-HTML mode branch in the Write step renamed to
  "Write the canonical `.md` (both modes)" + "Additionally
  render the HTML (HTML mode only)" — both modes now go through
  the `.md` write; HTML mode just adds the second step.
- The `Do NOT also write a .md. The HTML is canonical in HTML
  mode` line removed and replaced with `The .md is unchanged —
  both files coexist`.

The `review` skill additionally drops its previous
"digest still prints regardless" carve-out: in HTML mode the
panel digest is now suppressed (the `.html` is the human's
review surface, and the `.md` is the fallback). The digest
*does* print as a backup if the `.md` / `.html` write fails —
so the human never misses the panel output, but they don't see
it duplicated in successful runs either.

### `docs/FRAMEWORK.md`

New canonical **"Universal rule — `.md` always, `.html` additive
in HTML mode"** sub-section under `## Output Format (CLI vs
HTML)`. Spelled out load-bearing-ly: HTML is a strict superset
of CLI. Covers the two special cases (evaluate's two-page split,
status/list's transient views) so the rule's apparent
exceptions are documented inline.

The `### Producing skills — cli vs html write` sub-section
expanded to include the four project-doc skills (intent /
architecture / patterns / anti-patterns) and updated to reflect
that HTML mode is additive, not swap.

Pairs with `spades-anywhere` v0.6.0 in the same PR (same fix,
same skills + the spades-anywhere FRAMEWORK rule).

## [3.6.0] — 2026-06-05

**MINOR** — Promotes the three project-level docs that have lived
as setup-time scaffolds into first-class facilitator skills,
peers of `/spades:intent`. Setup now asks per-file whether to
create, scaffold, or skip each — only prompting for docs that are
incomplete. AGENTS.md marker block grows an explicit
"Operating Principles — Agile, four pillars" section
(Collaborate · Deliver · Reflect · Improve) tied to the skill
map.

User context (paraphrased):

> *create skill for the other md files, which during setup
> should ask if you want to create each or skip... rerunning
> them should read the current state/docs and update, not write
> from scratch... very keen on focusing on agile: collaborate,
> deliver, reflect, improve.*

### Three new skills (all v1.0.0)

| Skill | Owns | Sections (locked schema) |
|-------|------|--------------------------|
| `/spades:architecture` | `ARCHITECTURE.md` — how the system is built | Overview · Tech Stack · Components · Data Flow · Security Posture · Operational Posture |
| `/spades:patterns` | `PATTERNS.md` — approved conventions | Code Organisation · Error Handling · Testing · Naming |
| `/spades:anti-patterns` | `ANTI-PATTERNS.md` — explicit prohibitions | Runtime Dependencies · Hidden State · Premature Abstraction · Other Bans |

Each:

- Mirrors `/spades:intent`'s Socratic facilitator shape:
  "facilitate, never author"; Create vs Edit mode detection;
  read existing file and update; `last_reviewed` field.
- Bundles a B-style `template.html` (gold palette, black text on
  white panels). Anti-patterns gets a red left-rail per section
  to distinguish prohibitions visually.
- Writes a persistent `.spades/<name>.html` in HTML mode
  alongside the `.md`, plus a transient `.spades/.tmp/<name>.html`
  preview during the edit flow. `.md` is the AI-readable source
  of truth; `.html` is the human's view.

### `/spades:setup` Step 7 — unified per-file ask

Replaces the old "Step 7 — Scaffold ARCHITECTURE.md /
PATTERNS.md / ANTI-PATTERNS.md" + "Step 8 — Optional: scaffold
INTENT.md" with a single Step 7 that:

- Detects per-file state (missing / scaffolded-but-unfilled /
  complete).
- Skips silently if complete.
- Otherwise asks per file via AskUserQuestion: *Create now*
  (invokes the relevant skill inline) / *Scaffold empty
  template* / *Skip*.

Re-runnable and idempotent — re-running setup later only prompts
for docs that are still incomplete.

### AGENTS.md — Operating Principles section

New "Operating Principles — Agile, four pillars" section in the
marker block:

1. **Collaborate** — Scope / Plan / Approve / Review.
2. **Deliver** — Do / Ship / Quick.
3. **Reflect** — Evaluate / Status.
4. **Improve** — Learn / Intent · Architecture · Patterns ·
   Anti-Patterns refresh.

The skill table grows from 16 → 19 entries.

### `docs/FRAMEWORK.md`

`architecture`, `patterns`, `anti-patterns` added to the
producing-skills list.

Pairs with `spades-anywhere` v0.5.0 in the same PR (same three
skills with non-coding framing: architecture covers stages /
stakeholders / cadence / tools / constraints; patterns covers
process / communication / decisions / quality bar; anti-patterns
covers process / communication / tools / other bans).

## [3.5.0] — 2026-06-05

**MINOR** — Restructures `/spades:evaluate` HTML output into TWO
distinct pages with a human approval gate between them. Fixes a
field-reported bug where the user invoked evaluate in HTML mode,
saw the Plan's `.html` open in the browser (from Pre-Flight),
and reported "the eval rendered the plan, not the evaluation."

Root cause: Pre-Flight auto-opened the Plan's `.html` ("the open
`.html` IS the review surface"); the evaluation HTML only
appeared at the end as a wrap-up. The user looked at the wrong
tab during the verification walk-through and didn't see the
human/AI/test row breakdown until after the work was done.

### Two-page redesign

| Page | When written | What it shows |
|------|--------------|---------------|
| 1. `<plan-id>-<date>-plan.html` | Step 2.5, after verification plan agreed | Concrete verification steps + verifier chips, all verdicts `PENDING`. Human reviews and approves at Step 2.6 before any tests fire. |
| 2. `<plan-id>-<date>-report.html` | Step 5.5, after human picks verdict + provides rationale | Same template, verdicts filled in, aggregate verdict pill, rationale in summary card. |

The Plan's `.html` is no longer auto-opened by evaluate. Each
eval page carries the Plan ID + parent Scope in its breadcrumb.

### Schema changes

- Template v1.1.0 → v1.2.0:
  - New `{{spades.mode}}` (`plan` | `report`) drives sidebar
    brand, H1 prefix, tagline, browser title.
  - Column rename: `Criterion` → `Verification step`.
  - Block-field rename: `{{block.criterion}}` →
    `{{block.step}}`. New `{{block.criterion_ref}}` (small grey
    suffix linking back to e.g. `C1`).
  - New `PENDING` verdict state and `pending` CSS class for
    page 1's rows.
- SKILL.md (→ 3.4.0):
  - Pre-Flight: drop the Plan's `.html` auto-open in HTML mode.
  - New Step 2.5 (page 1 render) and Step 2.6 (approve gate).
  - Step 5 now captures a free-form one-paragraph rationale
    after the verdict AskUserQuestion.
  - Step 5.5 rewritten as page 2 render (distinct file path,
    distinct `mode` framing).

Pairs with `spades-anywhere` v0.4.0 (same two-page redesign,
adapted for the simpler human-only flow).

## [3.4.0] — 2026-06-04

**MINOR** — Evaluate HTML report's verification table now shows
**who/what checked each criterion** as a coloured chip in a new
"By" column. User noted the previous v3.3.0 render didn't make it
obvious whether a row was verified by AI, a human, a test, etc.

Verifier types and their chip colours:

| Verifier | Chip | When to use |
|----------|------|-------------|
| `AI`     | Blue (`#3b82f6`)  | Claude verified autonomously |
| `Human`  | Gold (`#FFC107`)  | Eyes-on / manual check (org primary) |
| `Test`   | Green (`#16a34a`) | Automated test (unit / integration / e2e) |
| `Lint`   | Purple (`#8b5cf6`) | Static check (linter / typecheck / formatter) |
| `Manual` | Gray (`#6b7280`)  | Catch-all human check (e.g. "tried it in staging") |

The "Method" column still carries the specific detail (test name,
file path, "Eyes-on in staging") — the chip is the at-a-glance
signal, the method is the detail.

Files:

- `skills/evaluate/template.html` (template v1.0.0 → v1.1.0) —
  adds `--verifier-*` palette to `:root`, new `.by-badge.*` styles,
  new "By" column in the verification-rows table. Responsive rule
  now hides the Method column (`nth-child(3)`) on narrow screens
  while keeping the chip visible — chip is more informative than
  raw method text on mobile.
- `skills/evaluate/SKILL.md` (→ 3.3.0) — placeholder list adds
  `{{block.verifier}}` and `{{block.verifier_class}}`. Per-row
  values enumerated.

Pairs with `spades-anywhere` v0.3.0 in the same PR — same chip
column rendered with `verifier: Human` for every row (no AI /
test / lint in a chat-surface context).

## [3.3.0] — 2026-06-04

**MINOR** — `/spades:evaluate` promoted from consumer to producer
in HTML mode. The verification plan + verdict now renders to a
persistent `.spades/evaluations/<plan-id>-<YYYY-MM-DD>.html` using
the new bundled `template.html` (B-style, gold palette, sidebar
verdict pill, per-criterion rows, audit timeline). The Plan's
audit-trail line remains the AI-readable source of truth; the new
HTML is purely the human's rich view. CLI mode is unchanged.

User principle landed (continuing PR #29's direction): artefacts
the AI reads stay Markdown / audit-trail lines; artefacts the
human views in HTML mode get a persistent HTML rendering.

Files:

- `skills/evaluate/template.html` — **NEW**. Mirrors the review
  template's sidebar + verdict + structured-rows layout, adapted
  for verification-plan data.
- `skills/evaluate/SKILL.md` (→ 3.2.0) — rewrites the output
  format section; inserts Step 5.5 (render HTML) between Step 5
  and the worker fan-out; no precondition gate (evaluate runs
  mid-flow on a feature branch).
- `docs/FRAMEWORK.md` — adds `evaluate` to the producing-skills
  list and clarifies it's a dual-role skill (consumes the Plan's
  `.html` at Pre-Flight, produces the evaluation `.html` at
  Step 5.5).

Pairs with `spades-anywhere` v0.2.0 in the same PR — the same
promotion happens there at Step 2.5 (writes
`.spades-anywhere/evaluations/<plan-id>-<date>.html`, evaluator
always `human`, no SCM).

## [3.2.0] — 2026-06-04

**MINOR** — `/spades:learn` and `/spades:intent` now auto-ship
their own metadata in a bookkeeping PR (mirroring `/spades:close`),
so they don't leave the worktree dirty and block the next
`/repo:sync`. User reported: invoking either skill wrote metadata
files into the working tree and merely "suggested" a commit;
running `/repo:sync` afterwards correctly refused (dirty tree),
breaking flow.

Skills:

- `learn/SKILL.md` (→ 3.2.0) — replaces the old "Step 5: Suggest
  a commit" prose with a full "Step 5: Ship the learning metadata"
  flow: precondition check (on `main`, clean tree, `gh` available
  when `scm: github`) BEFORE writing; `chore/learn-<date>-<slug>`
  branch off `main`; commit; push; `gh pr create`; wait on
  `AskUserQuestion("Has the learning PR been merged?")`; post-merge
  cleanup. Private learnings (`public_safe: false`) skip the entire
  ship step — `private/` is gitignored. `scm: local-git` pushes (if
  remote configured) and skips the AskUserQuestion wait.
- `intent/SKILL.md` (→ 3.2.0) — same ship pattern. Branch name
  `chore/intent-update-<YYYY-MM-DD>` (with a 4-char random suffix
  on same-day collision). In HTML mode, the skill also writes a
  persistent `.spades/intent.html` alongside `INTENT.md` (using
  the existing template) — both files ship in the same bookkeeping
  PR. The pre-existing transient `.spades/.tmp/intent.html` preview
  is unchanged.

User principle landed: artefacts the AI consumes stay Markdown
(`.md`); artefacts the human views in HTML mode get a persistent
`.html` rendering committed alongside. The two co-exist —
`INTENT.md` is the source of truth, `.spades/intent.html` is the
human's view.

Out of scope for this minor: sister-plugin `spades-anywhere`
(no SCM); other metadata-writing skills (`scope`, `plan`,
`newproject` — those land mid-flow with downstream dependencies);
a learnings index page (separable follow-up).

## [3.1.3] — 2026-06-03

**PATCH** — Universal template-use enforcement for HTML-rendering
skills. User observed `/spades:status` rendering a too-narrow page
in a consumer repo (`max-width: 1000px` on a hand-rolled HTML
instead of the bundled fluid template). Audit revealed that
**every** HTML-rendering skill had a block-name mismatch between
its SKILL.md HTML-mode step and the actual `template.html` —
which is likely why Claude in consumer repos kept falling back to
hand-rolling. Same anti-pattern as PR #21 / #24 / #26.

This patch makes template-use load-bearing:

Framework doc:

- `docs/FRAMEWORK.md § Output Format → HTML mode is
  review-via-file` — new sub-section "HTML rendering: validate
  and use the bundled template, never hand-roll" with a four-step
  canonical rule: (1) read sibling `template.html`; (2) validate
  block names match; (3) substitute placeholders; (4) never invent
  layout.

Per-skill enforcement clauses + corrected block-name lists (all 8
HTML-rendering skills, all → 3.1.3):

- `scope/SKILL.md` Step 7.B — list now matches template
  (`acceptance-items`, `dependencies-items`, `out-of-scope-items`,
  `audit-events`); defensive clause added.
- `plan/SKILL.md` Step 5.B — list now matches template (`tasks`,
  `risks-items`, `delivery-sequence`, `audit-events`); defensive
  clause added.
- `newproject/SKILL.md` Step 3.B — list now matches template
  (`repos-items`, `owners-items`, `status-filters`, `scopes-rows`,
  `audit-events`); defensive clause added.
- `learn/SKILL.md` Step 4 HTML branch — list now matches template
  (`tags-items`, `related-items`, `audit-events`); defensive
  clause added.
- `review/SKILL.md` HTML mode sub-section — list now matches
  template (`persona-cards`, `convergence-cards`, `findings`);
  defensive clause added.
- `status/SKILL.md` Step 6 HTML mode — list now matches template
  (`ready-items`, `in-flight-items`, `blocked-items`,
  `plan-nodes`); defensive clause added. **This is the trigger
  case from the user-reported bug.**
- `list/SKILL.md` Step 6 HTML mode — list now matches template
  (`status-filters`, `scopes-rows`); defensive clause added.
- `intent/SKILL.md` Transient HTML preview — list now matches
  template (`users-items`, `non-goals-items` + prose
  substitutions); defensive clause added.

**No template changes.** The bundled `template.html` files were
already correct; the SKILL.mds had drifted away from them. This
PR aligns SKILL.mds *to* templates, not the other way around.

Plugin / marketplace version: 3.1.2 → 3.1.3 (marketplace 3.2.1 →
3.2.2). Cross-cutting framework change — `spades-anywhere` ships
the same enforcement at 0.1.1 → 0.1.2 in the same PR per the
repo-root parity rule.

## [3.1.2] — 2026-06-03

**PATCH** — Mode mutual-exclusion at consumer-skill gates. PR #21
(3.0.2) and #24 (3.1.1) added the explicit "do NOT also paste" rule
to producing skills and `/spades:approve`. This patch extends the
same defensive clause to the remaining consumer skills
(`evaluate`, `do`, `ship`, `close`, `intent`) so that in HTML mode,
long review-form text never duplicates between the open `.html`
file and the CLI.

The principle (now canonical in
`docs/FRAMEWORK.md § Output Format → What counts as review-form
text`):

- **Stays CLI in both modes** — `AskUserQuestion` polls, final
  confirmation summaries, pre-flight narration, error messages,
  hand-off pointers, short status acknowledgements.
- **Routed through the mode-selected surface** — artefact bodies,
  acceptance/INTENT criteria lists, cumulative verdict tables,
  ship-time evidence records, "let me show you what we're about
  to X" previews.

Per-skill change (5 skills, all → 3.1.2):

- `evaluate/SKILL.md` — Pre-Flight Step 5 defensive clause
- `do/SKILL.md` — Pre-Flight Step 6 defensive clause
- `ship/SKILL.md` — Pre-Flight Step 5 defensive clause
- `close/SKILL.md` — Pre-Flight Step 7 defensive clause
- `intent/SKILL.md` — Transient HTML preview defensive clause

Framework doc:

- `docs/FRAMEWORK.md § Output Format → HTML mode is review-via-file`
  — new sub-section "What counts as review-form text vs
  conversational text" defining the line once.

Plugin / marketplace version: 3.1.1 → 3.1.2 (marketplace 3.2.0 →
3.2.1). Cross-cutting framework change — `spades-anywhere` ships
the same clause at 0.1.0 → 0.1.1 in the same PR per the repo-root
parity rule.

## [3.1.1] — 2026-06-02

**PATCH** — Producing skills in HTML mode were still pasting full
draft bodies to the CLI for human approval before writing the file
(observed in `/spades:scope` and `/spades:plan`). The skills' write
steps correctly branched on `review_format:` and wrote the right
extension, but nothing forbade Claude from inserting a "show full
draft for approval" CLI paste step *before* the write. In HTML mode
that defeats the whole point: the file IS the review surface.

This patch makes the rule explicit and enforceable.

Per-skill change (4 producing skills, all 3.1.0 → 3.1.1; `learn` was
at 3.0.2):

- `plugins/spades/skills/scope/SKILL.md` — § Output format and Step 7
  forbid pre-write CLI paste in HTML mode; pin the review-via-file
  iteration workflow.
- `plugins/spades/skills/plan/SKILL.md` — same pattern at § Output
  format and Step 5.
- `plugins/spades/skills/newproject/SKILL.md` — same at § Output
  format and Step 3.
- `plugins/spades/skills/learn/SKILL.md` — same at § Output format
  and Step 4; Step 2 ("Propose a draft") now branches: CLI mode
  presents inline, HTML mode skips straight to Step 3 + 4.

Framework docs:

- `plugins/spades/docs/FRAMEWORK.md` § Output Format → Producing
  skills — new sub-section "HTML mode is review-via-file, not
  review-via-CLI" documenting the canonical rule and the
  review-via-file iteration loop.

Iteration in HTML mode: write the file as a working draft → auto-open
→ human reviews in browser → coordinator applies *targeted edits*
to the file (human reloads to see changes). Never re-paste a full
draft to the CLI.

Plugin / marketplace / `.spades/version` 3.1.0 → 3.1.1.

## [3.1.0] — 2026-06-01

**MINOR** — Sub-agent fan-out for Linear + local artefact work.
Producing skills (and writeback-heavy consumer skills) now dispatch
parallel sub-agents — one per resource (one local file, one Linear
operation) — instead of running their file writes and Linear MCP
calls serially. The pattern that already powered `/spades:review`
(four persona sub-agents) and `/spades:research` (one isolated
researcher) is extended to every-invocation worker work.

The rule: **one sub-agent owns one resource.** Two sub-agents in the
same dispatch wave must not write to the same resource. The
coordinator (the skill body itself) is not a sub-agent — after the
fan-out wave it does small integration writes (e.g. injecting a
captured `linear_issue_id` into a file the file sub-agent already
wrote).

Skills updated (5 skills, all 3.0.2 → 3.1.0):

- `plugins/spades/skills/newproject/SKILL.md` — Step 3 Linear branch:
  parallel file sub-agent + Linear sub-agent; coordinator back-writes
  `linear_project_id`.
- `plugins/spades/skills/scope/SKILL.md` — Step 7 file write + Step 8
  Backend Mirror collapsed into one fan-out wave; coordinator
  back-writes `linear_issue_id`.
- `plugins/spades/skills/plan/SKILL.md` — Step 5 plan write + Step 6
  scope-audit append + Step 7 Linear create dispatched as three
  parallel sub-agents; coordinator back-writes `linear_issue_id`.
- `plugins/spades/skills/approve/SKILL.md` — Write the Decision is now
  three parallel sub-agents (plan file, scope file, Linear). No
  back-write.
- `plugins/spades/skills/evaluate/SKILL.md` — Write the Verdict is now
  two or three parallel sub-agents (plan file, optional scope rollup,
  Linear). No back-write.

Framework docs:

- `plugins/spades/docs/FRAMEWORK.md` — new canonical
  § "Sub-agent Dispatch (Fan-Out)" covering the contract, dispatch
  modes (`subagent-dispatch` / `sequential-inproc` / `degraded`),
  freshness probe, and failure semantics.
- `plugins/spades/AGENTS.md` — new § "Sub-agent Fan-Out" pointing at
  the framework section.

Deliberately out of scope (deferred to a later PR): `/spades:do`,
`/spades:ship`, `/spades:close` mix Linear + local files with git
side effects where ordering matters (push → open PR → record
marker). Parallelizing those would introduce partial-success states
that are harder to recover from. Validate the simpler-flow pattern
first.

Plugin / marketplace / `.spades/version` 3.0.3 → 3.1.0.

## [3.0.3] — 2026-06-01

**PATCH** — HTML templates: main column auto-sizes to page width.
The shipped 3.0.0 templates capped `main` at a fixed `max-width:`
(820–1100px depending on template), so on a wide monitor content
sat in a narrow column with empty space to the right. Now the main
column fills the available width, with generous right-side padding
that scales at wide-screen breakpoints.

Per-template change (all 8 templates):

- `.layout { grid-template-columns: 375px 1fr; }` →
  `.layout { grid-template-columns: 375px minmax(0, 1fr); }` so the
  track can shrink correctly when content has wide non-wrapping
  elements (long inline `<code>` strings, code blocks).
- `main { padding: 3rem 4rem; max-width: <820–1100>px; }` →
  `main { padding: 3rem 4rem; min-width: 0; }` (cap removed; main
  fills the 1fr track).
- New media queries bump padding generously on wide monitors so
  prose doesn't run edge to edge:
  - `@media (min-width: 1600px)` → `padding: 3rem 6rem`
  - `@media (min-width: 2200px)` → `padding: 3.5rem 8rem`
- Mobile breakpoint (`@media (max-width: 900px)`) unchanged.

Template version stamps bumped to `v1.1.0 (matches plugin v3.0.3)`
in all 8 template files. No SKILL.md changes — pure template-CSS
fix — so no per-skill `version:` field bumps. Plugin / marketplace /
`.spades/version` bumped 3.0.2 → 3.0.3.

## [3.0.2] — 2026-06-01

**PATCH** — HTML mode is now actually enforced where it was only
nominally promised in 3.0.0. Every producing skill's Write step
explicitly branches on `review_format:` and writes the right
extension; every consumer skill has an explicit "open the artefact"
step rather than a header-only mention.

Before 3.0.2 the skills had an "Output format" paragraph at the top
mentioning HTML mode, but the actual Write step still said
`Write `.spades/<dir>/<filename>.md``. Claude followed the explicit
step instruction and wrote markdown (or, in some cases, just dumped
the draft to the CLI without writing a file at all). 3.0.2 makes
HTML mode load-bearing.

Producing skills — Write step now branches CLI/HTML:

- `plugins/spades/skills/plan/SKILL.md` — Step 5 split into 5.A
  (CLI) and 5.B (HTML render + auto-open). `3.0.0 → 3.0.2`.
- `plugins/spades/skills/scope/SKILL.md` — Step 7 split similarly.
  `3.0.0 → 3.0.2`.
- `plugins/spades/skills/newproject/SKILL.md` — Step 3 split into
  3.A / 3.B; Linear branch references unified format. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/learn/SKILL.md` — Step 4 branches on
  format; public/private path rules apply to both. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/review/SKILL.md` — persisted-report step
  branches on format with the same slug + collision rules.
  `3.0.0 → 3.0.2`.

Consumer skills — explicit "open the artefact" pre-step:

- `plugins/spades/skills/approve/SKILL.md` — Pre-Flight Step 5 opens
  the Plan's `.html`. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/evaluate/SKILL.md` — Pre-Flight Step 5
  opens the target's `.html`. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/do/SKILL.md` — Pre-Flight Step 6 opens the
  Plan's `.html` before execution. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/ship/SKILL.md` — Pre-Flight Step 5 opens
  Plan + Scope `.html`. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/close/SKILL.md` — Pre-Flight Step 7 opens
  the Plan's `.html`. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/status/SKILL.md` — new Step 6 branches on
  format: CLI mode prints, HTML mode renders + opens transient
  `.spades/.tmp/status.html`. `3.0.0 → 3.0.2`.
- `plugins/spades/skills/list/SKILL.md` — same pattern, new Step 6.
  `3.0.0 → 3.0.2`.
- `plugins/spades/skills/intent/SKILL.md` — Writing-the-File step
  now does the HTML preview render + open; previous "no HTML
  render" sentence (a 3.0.0 leftover that contradicted the header)
  removed. `3.0.0 → 3.0.2`.

## [3.0.1] — 2026-06-01

**PATCH** — `/spades:setup` now appends `.spades/.tmp/` to the
consumer repo's `.gitignore` (idempotent, append-only). The transient
HTML scratch directory written by `/spades:status`, `/spades:list`,
and `/spades:intent` in HTML mode is regenerated on every invocation
and has no archival value, so it must not be committed. Previously
FRAMEWORK.md only suggested the consumer *may* gitignore it; this
makes it automatic at install/re-run time.

- `plugins/spades/skills/setup/SKILL.md` — new Step 5.5
  ("Ignore transient HTML scratch"); `version: 3.0.0 → 3.0.1`.
- `plugins/spades/docs/FRAMEWORK.md` § Output Format — updated to
  state setup writes the entry, not the consumer.

## [3.0.0] — 2026-06-01

**MAJOR** — opt-in HTML review mode. `/spades:setup` asks a new
question (CLI vs HTML); HTML-mode repos get standalone HTML
artefacts under `.spades/` instead of `.md`, auto-opened in the
browser when a skill would otherwise paste a large block to the
CLI. CLI mode is unchanged from v2 — same flow, same files, same
output. The framework, AGENTS.md, and all other developer docs stay
Markdown.

### What's new

- **`/spades:setup` Step 1.7 — Review format (CLI or HTML).** New
  question between SCM and Active Project. Same context-line /
  no-keep-current pattern as backend, SCM, and project. Recorded as
  `review_format: html | cli` in `.spades/config`.
- **Five producing skills carry a sibling `template.html`** —
  `skills/newproject/template.html`, `skills/scope/template.html`,
  `skills/plan/template.html`, `skills/learn/template.html`,
  `skills/review/template.html`. In HTML mode, the skill reads the
  sibling template, fills `{{spades.field}}` placeholders, expands
  `<!-- SPADES-BLOCK:name -->` repeating sections, and writes
  `.spades/<dir>/<id>.html`. In CLI mode, the skill writes `.md` as
  in v2. Skill flow is identical between modes; only the artefact
  format changes.
- **Three consumer skills carry transient `template.html`** —
  `skills/status/template.html`, `skills/list/template.html`,
  `skills/intent/template.html`. In HTML mode, render to
  `.spades/.tmp/<view>.html` and auto-open.
- **Eight consumer skills auto-open in HTML mode** — `approve`,
  `evaluate`, `do`, `ship`, `close`, `status`, `list`, `intent`.
  When a step would today paste a Plan/Scope summary to the CLI,
  in HTML mode the skill auto-opens the relevant `.html` via the
  OPEN_CMD prelude (`open` / `xdg-open` / `start`).
- **Templates are sibling resource files**, not inlined in
  SKILL.md. Same pattern as `skills/ship/scm-github.md` —
  installed via the plugin marketplace alongside the skill body.
  This keeps SKILL.md focused on flow / decisions and templates
  focused on presentation.
- **B-style "Operational" visual language** across all eight
  templates (validated as `/tmp/spades-samples/v2-*.html` during
  design). 375px sidebar, 17.5px body text, line-height 1.6, gold
  `#FFC107` accents on white panels, status pills colour-mapped
  per the SPADES status enum, severity colours for review
  findings, vanilla-JS interactivity (project scope filter, plan
  task expand, review severity tabs). No external dependencies —
  every generated `.html` is `file://`-safe and standalone.

### Architecture

- **Frontmatter symmetry across formats.** `.md` artefacts keep
  their YAML frontmatter at the top between `---` delimiters
  (unchanged). `.html` artefacts embed the same frontmatter as a
  `<script type="application/yaml" id="spades-frontmatter">`
  block inside `<body>`. The browser ignores the script (non-JS
  MIME type); the lint script parses either source format with the
  same schema. New helpers in `scripts/lint/frontmatter.py`:
  `_extract_yaml_body(text)` + `_parse_yaml_body(body)`. The
  local-frontmatter lint walker now globs both `*.md` and `*.html`
  under `.spades/projects/`, `.spades/scopes/`, `.spades/plans/`.
- **Audit trail symmetry.** A second `<script type="application/yaml"
  id="spades-audit-trail">` block carries the chronological audit
  entries. Same shape across `.md` and `.html`.
- **OPEN_CMD prelude.** Skills detect OS once per session
  (`open` / `xdg-open` / `start`); empty fallback prints
  *"Open this file: <path>"* without crashing.
- **Backend mirror unchanged.** Linear backend continues to
  receive artefact content as Issue descriptions (Markdown). HTML
  mode affects only the local file format and presentation
  medium.

### Documentation

- **New `docs/FRAMEWORK.md § Output Format (CLI vs HTML)`** —
  canonical contract documenting the dual-format render rules,
  template placeholder syntax, OPEN_CMD detection, and template
  authoring guide. Every skill body that writes or presents an
  artefact references this section instead of restating the rules
  inline.

### What's NOT changed (intentional)

- **SKILL.md files stay Markdown.** Skills are framework
  instructions; Claude reads them. Same for `AGENTS.md`,
  `README.md`, `INTENT.md`, `ARCHITECTURE.md`, `PATTERNS.md`,
  `ANTI-PATTERNS.md`, `CHANGELOG.md`, and `docs/FRAMEWORK.md` /
  `docs/EXTENDING-*.md`. Only the *artefacts the human reads to
  review their work* flip to HTML in HTML mode.
- **No migration of existing artefacts.** A v2 repo that
  upgrades and picks HTML mode keeps its old `.md` files on
  disk — they're not auto-converted. Mode-switching on re-setup
  writes new artefacts in the new format only.
- **Existing CLI-mode behaviour is unchanged.** A v2 repo that
  upgrades but stays in CLI mode behaves exactly as v2 — same
  files, same prompts, same paste-to-terminal output.

### Versions

- Plugin **2.12.0 → 3.0.0** (MAJOR — new artefact format).
- Marketplace **3.0.0**, `.spades/version` **3.0.0**.
- All 14 skills bumped to 3.0.0:
  - Producing: `setup`, `newproject`, `scope`, `plan`, `learn`,
    `review` (templates added + render branch).
  - Consumer: `approve`, `evaluate`, `do`, `ship`, `close`,
    `status`, `list`, `intent` (auto-open branch).

## [2.12.0] — 2026-06-01

**Minor** — `/spades:setup` always re-runs the full interview; new
AI-assisted backend migration.

Previously setup short-circuited on re-runs: a meta-question at the
top asked *"what do you want to change?"* and each per-step
question recommended "Keep current". Humans drifted through
re-configurations without re-engaging with the choices, and config
grew stale.

This release flips that UX. Same questions every time. Current
state surfaced as context, never as bias. Diff shown before any
writes. Backend switch triggers AI-assisted migration.

- **New Step 0.7 — Existing config probe.** Captures
  `current_backend / current_scm / current_project / current_linear_*`
  / `current_github_remote` from `.spades/config` if it exists. These
  feed downstream as *context lines* on each question, not as
  routing inputs.
- **Steps 1, 1.5, 2 re-ask every time.** "Keep current" recommended
  option language removed throughout. Each question carries a
  *"Currently configured: X — pick whatever you actually want now"*
  context line on re-runs. Fresh installs see no context line.
- **New Step 2.5 — Diff & Confirm.** Before writing anything,
  setup shows the diff between captured current values and the
  human's new answers:
  - **No-change re-runs** get a "Nothing changed — refresh
    scaffolding?" prompt with Yes / Cancel options.
  - **Changed re-runs** get a full diff block (`field: old → new`
    or `(unchanged)`) with **Apply changes** / **Cancel** options.
  - **First-runs** skip the diff display (nothing to diff against).
- **New Step 2.6 — Backend-switch migration (AI-assisted).** Fires
  only when backend changed. Walks the existing artefacts and
  mirrors them to the new backend:
  - **`local → linear`** — for each `.spades/projects/`,
    `.spades/scopes/`, `.spades/plans/` file: search Linear for a
    matching artefact via the Linear MCP; link if matched, create
    if not. Writes `linear_*_id` back into the local file's
    frontmatter and appends an audit-trail entry. Status mapped
    SPADES → Linear (`scoped` → "Triage", `delivering` → "In
    Progress", `shipped` → "Done", etc.). Surfaces inline progress.
    Learnings stay local-only by design.
  - **`linear → local`** — reverse: pulls bound Linear Project's
    Issues + sub-Issues down to local files with `linear_issue_id`
    preserved.
  - **Skip migration** — write the new config but leave the old
    artefacts untouched. For genuinely-starting-fresh cases.
  - **Cancel the backend switch** — backs out the switch; backend
    stays as-is.
- **Error handling.** MCP unreachable mid-walk → graceful abort;
  already-linked items keep their `linear_*_id` so re-runs can
  resume. Duplicate-title disambiguation via `AskUserQuestion`.
  Rate-limit / network errors surfaced verbatim with retry /
  skip-this-item / abort options.
- **Step 9 summary** now shows actual transitions (`backend: local
  → linear`) where applicable and a `Migrated: N projects, M
  scopes, K plans → Linear` line when Step 2.6 ran.
- **Re-Run Behaviour section deleted.** The old meta-question is
  gone; its logic is fully absorbed into Step 0.7 (state capture)
  + Step 2.5 (diff/confirm) + Step 2.6 (migration).
- **Skills bumped:** `setup` 2.7.1 → 2.8.0 (Pre-Flight + per-step
  + new Steps 2.5/2.6 + Step 9 + intro rewrite + Re-Run section
  removal). No other skill bodies touched — the migration uses
  the existing Linear MCP surface area already documented in
  `docs/EXTENDING-BACKENDS.md`.

## [2.11.0] — 2026-05-31

**Minor** — audit follow-up batch 3: Scope rollup semantics
canonicalised, hybrid per-task routing format spec'd, README +
FRAMEWORK header version drift refreshed.

- **Scope status rollup — now canonical.** Previously each skill
  (do, ship, close) mentioned Scope rollup informally with
  slightly different wording, and the rule was nowhere documented
  at framework level. New § `docs/FRAMEWORK.md § Hierarchy →
  Scope status rollup (from child Plans)` documents:
  - Scope status = the **highest phase** any child Plan has
    reached (`scoped` → `planning` → `approval` → `delivering`
    → `evaluating` → `shipping` → `done`).
  - Plans drive Scope status, not the reverse.
  - Per-skill ownership of each transition is listed explicitly.
  - One-way transitions only — Scopes never move backward.
  - Rejected Plans are terminal but don't block rollup; mixed
    terminal Scopes (some shipped, some rejected) require a
    human decision before the Scope can move to `done`.

- **Hybrid per-task routing — now spec'd.** Previously
  `/spades:do` Branch C read "which task is AI vs human" from
  the Plan body, but neither `/spades:plan` nor `/spades:approve`
  documented the format. First-time consumers had to invent it.

  The canonical format is a `- **Routing:** ai | human` bullet
  under each task in the Plan body. Required when
  `delivery: hybrid`; omitted (inherits Plan-level routing) when
  `delivery: ai` or `delivery: human`. Documented at:
  - `skills/plan/SKILL.md` — task template now lists Routing as
    a per-task field with usage rules.
  - `skills/approve/SKILL.md` — when Hybrid is chosen, walk each
    task asking AI vs human; refuse to save approval if any
    task is missing its Routing field.
  - `skills/do/SKILL.md` Branch C — explicit "parse each task's
    Routing field; abort if missing" prose, replacing the
    earlier "should record which is which" hand-wave.

- **README + FRAMEWORK.md header version refreshed.** The README
  badge said `version-2.0.0` (stale since v2.1.0); the
  FRAMEWORK.md H1 header said `v2.0`. Both refreshed to
  `v2.11.0` to match the actual current version. Drift caught
  by the original audit — cosmetic but embarrassing on a README
  that's the first thing new users see.

- **Skills bumped:** `plan` 2.0.0 → 2.1.0 (Routing field added
  to task template), `approve` 2.0.0 → 2.1.0 (Hybrid walks per
  task), `do` 2.3.0 → 2.4.0 (Branch C reads canonical Routing
  format). Other skills unchanged.

## [2.10.0] — 2026-05-31

**Minor** — two small fixes from external review feedback.

- **Spelling fix: `Revertable` → `Revertible`.** CodeRabbit flagged
  this on a downstream consumer repo's stamped AGENTS.md, which
  traced back to the embedded marker block in
  `skills/setup/SKILL.md`. Five occurrences fixed across the
  framework — `docs/FRAMEWORK.md` § Fast-Track Path, the
  consumer-facing setup marker block, `skills/quick/SKILL.md`
  (gate criterion + retrospective checklist), and the dogfood
  `AGENTS.md`. Consumer repos pick up the fix on next
  `/spades:setup` re-stamp.

- **`/spades:do` Step 3.A / Step 5 redundancy removed.** Branch A
  (the AI-delivery path) previously transitioned the Plan status
  to `evaluating` *and* appended an audit-trail line, then Step 5
  did effectively the same thing — duplicated status-transition
  logic in two places. Tightened: Step 3.A now records completion
  in the audit trail only (no status change) and falls through to
  Step 5, which owns the single canonical transition to
  `evaluating`. Same outcome, single source of truth for the
  status change.

- **Skills bumped:** `do` 2.2.0 → 2.3.0 (Step 3.A body change),
  `setup` 2.7.0 → 2.7.1 (typo fix in marker block), `quick`
  2.0.0 → 2.0.1 (typo fix). Other skills unchanged.

## [2.9.0] — 2026-05-30

**Minor** — AGENTS.md now codifies "defer to the `repo` plugin for
all git operations" as an explicit operating rule.

A SPADES skill that tries to roll its own `git init` / branch
creation / post-merge cleanup risks drifting out of agreement with
the `repo` plugin's discipline (branch-name regex,
no-commits-on-main rule, refuse-on-dirty pulls). The principle was
already followed in practice (`/spades:close` invokes `/repo:sync`;
`/spades:do` and `/spades:close` create branches under
`/repo:branch`'s validation) but wasn't written down.

This PR writes it down. Documentation-only — no skill body changes.

- **New §** `plugins/spades/AGENTS.md` § Defer to the `repo` Plugin
  for Git Operations — operating rule listing the four common
  cases (init, new branch, post-merge sync, no-commits-on-main)
  and the matching `repo` slash command for each. Plus a
  *"If you don't have a git repo yet, run `/repo:init` first"*
  subsection covering the brand-new-repo case.
- **Mirrored into the consumer-facing marker block** in
  `skills/setup/SKILL.md` so every SPADES-configured consumer repo
  gets the rule stamped into its own `AGENTS.md` on next
  `/spades:setup`.
- **The dependency is one-directional**: SPADES → `repo`. The
  `repo` plugin never calls SPADES. This is consistent with the
  freshness convention (PR #12) where `/spades:close` invokes
  `/repo:sync` but `/repo:sync` never calls `/spades:close`.
- **Belt-and-braces — new Step 0.5 in `/spades:setup`: git-repo
  probe.** Complements the AGENTS.md rule above with a mechanical
  enforcement at setup time:

  ```bash
  git rev-parse --git-dir >/dev/null 2>&1
  ```

  If the cwd isn't a git repository, setup aborts cleanly with a
  pointer to `/repo:init`. No auto-init — the human runs
  `/repo:init` explicitly so they can confirm origin URL and branch
  preferences. SPADES setup resumes once `/repo:init` has
  completed.

  Layered defense: the AGENTS.md rule tells *agents* what to do;
  the Step 0.5 probe enforces it *mechanically* at setup time so a
  brand-new-repo flow can't accidentally produce SPADES files
  outside version control.

- **Skills bumped:** `setup` 2.5.0 → 2.7.0 (marker block content
  changed + new Step 0.5 probe). No other skill bodies touched.

## [2.8.0] — 2026-05-30

**Minor** — `/spades:scope` hard-gates on `INTENT.md`; framework docs
the two-layer intent model.

A Scope is meaningless without a north star to measure against. The
previous flow allowed `/spades:scope` to run even when `INTENT.md`
was missing — silent scope-drift waiting to happen. This PR closes
that gap.

- **`skills/scope/SKILL.md` Pre-Flight Step 3 (new) — INTENT.md
  gate.** Probes for `INTENT.md` at the project root. If missing,
  asks the human (via `AskUserQuestion`):
  - **Run `/spades:intent` now** *(Recommended)* — composes
    project intent before scoping, then resumes.
  - **Override and proceed without INTENT** — for throwaway /
    sandbox repos. Records `- YYYY-MM-DD: Scope created without
    INTENT.md (override).` in the new Scope's audit trail. Drift
    risk accepted by the human.
  - **Abort** — exit, handle manually.

  Friction is the feature. `/spades:intent` is six probing
  questions; the cost of running it is minutes, the cost of months
  of silent scope drift is much higher.

- **`docs/FRAMEWORK.md` § Hierarchy → Two layers of "intent"
  (new).** Documents the project-vs-scope intent split:
  - **Project-level** = `INTENT.md` at the repo root.
  - **Scope-level** = the `## Statement of Intent` section in each
    `S-…md`. There is no separate per-scope INTENT file; the
    section is the intent.

  Each Scope's intent should be measured against the project-level
  INTENT.md. A Scope whose intent contradicts INTENT is a drift
  signal — refresh INTENT before scoping (or revise the Scope so
  it fits). The doc also states the hard-gate explicitly so a
  reader knows the contract before invoking `/spades:scope`.

- **Skills bumped:** `scope` 2.1.0 → 2.2.0 (new Pre-Flight Step 3).
  Other skills unchanged.

## [2.7.0] — 2026-05-30

**Minor** — audit follow-up trio: Strategy/Roadmap hook, canonical
`Shipped` marker contract, rejection-cascade rule.

These three additions came out of the 2026-05-30 consistency audit
(captured in memory). Bundled into one PR because each is small and
they touch overlapping files (`FRAMEWORK.md`, scope + do skills,
example fixture, frontmatter linter).

- **Strategy/Roadmap hook on Scopes.** SPADES is the implementation
  layer; Strategy / Roadmap / OKR planning lives above it in
  whatever tool an org uses. A Scope is the moment a roadmap item
  becomes concrete — but the framework had no documented link
  upward. Fixed by:
  - **New §** `docs/FRAMEWORK.md` § Hierarchy → *What sits above a
    Scope* — paragraph + ASCII diagram of the audit chain from
    Roadmap item → Scope → Plan → shipped.
  - **New optional Scope frontmatter field:** `strategy_link:` —
    free-form string (URL, Linear ID, OKR code, Notion ref).
    Omitted when a Scope arises reactively; `origin:` carries that
    rationale.
  - `skills/scope/SKILL.md` adds Step 4 / Question 11 — *"Does this
    scope trace to a roadmap item or OKR?"* — recorded verbatim if
    supplied.
  - `examples/example-scope.md` shows the field as a commented row
    so the shape is visible.
  - `scripts/lint/frontmatter.py` allow-list extended to accept
    `strategy_link` as a known optional Scope field.
- **Canonical `Shipped` marker contract.** SCM drivers emit
  `Shipped` markers with varying suffixes (`Shipped. PR: ...`,
  `Shipped (local-git). Branch: ...`). The audit found this drift
  was un-documented at the framework level — `/spades:ship` Step 0
  and `/spades:close` Step 1 both grep these markers but the
  contract was scattered. Fixed by:
  - **New §** `docs/FRAMEWORK.md` § Audit Trail → *The `Shipped`
    marker (contract)* — table mapping each SCM driver to its
    marker shape, plus the universal rule: every Plan reaching
    `status: shipped` MUST have a line beginning with `Shipped`.
  - Driver fragments unchanged — they already emit conforming
    markers; this just makes the contract canonical.
- **Plan rejection — no cascade rule.** A Plan with `status:
  rejected` no longer leaves dependants in undefined state. Fixed
  by:
  - **New §** `docs/FRAMEWORK.md` § Audit Trail → *Plan rejection —
    no cascade* — explicit contract: dependants stay in their
    current state, but `/spades:do` refuses to start any Plan
    whose `depends_on:` chain contains a `rejected` ancestor.
    Human decides whether to replan the ancestor or mark
    dependants rejected too.
  - `skills/do/SKILL.md` dependency-check (Pre-Flight Step 5)
    extended: aborts with a pointer to `/spades:plan` when any
    `depends_on:` ancestor is `rejected`. Prevents silent stuck
    work.
- **Skills bumped:** `scope` 2.0.0 → 2.1.0 (strategy_link prompt),
  `do` 2.1.0 → 2.2.0 (rejected-dependency abort). Other skills
  unchanged — the Shipped-marker contract is FRAMEWORK-only.

## [2.6.0] — 2026-05-30

**Minor** — Freshness convention (`docs/FRAMEWORK.md` § Freshness +
`AGENTS.md` operating rule) and Layer-2 subagent freshness
pre-flights in `/spades:review` and `/spades:research`.

- **The problem.** SPADES skills read files from the local
  filesystem. If a recently merged PR isn't pulled locally,
  audits, plan-drafting, do-phase branch creation, and review
  subagents all silently operate against the wrong source of
  truth. We hit this on 2026-05-30 — an audit produced findings
  ("`/spades:close` doesn't exist") that were already false on
  `origin/main` because the local checkout hadn't been pulled
  after PR #10 merged. Two of eleven audit findings were stale.
- **Layer 1 — Behavioural rule.** Operators run `/repo:sync`
  immediately after any PR merge, before context-switching to a
  new SPADES skill. Captured as the rule in:
  - **New §** `docs/FRAMEWORK.md` § Freshness — canonical
    definition + when-it-applies block.
  - **New §** `plugins/spades/AGENTS.md` § Freshness Before
    Read-Across — operating-rule restatement; same rule appears
    in the consumer-facing marker block inside
    `skills/setup/SKILL.md` so consumer repos get it stamped into
    their AGENTS.md on next `/spades:setup`.
- **Layer 2 — Subagent prompt pre-flights.** Skills that spawn
  read-across subagents now run the freshness check before
  spawning, so the subagents never produce findings against stale
  state:
  - `skills/review/SKILL.md` — Pre-Flight Step 1 (mandatory)
    runs `git rev-list --count main..origin/main`. If non-zero,
    abort with a pointer to `/repo:sync`; the four-persona panel
    is never spawned against stale code.
  - `skills/research/SKILL.md` — same Pre-Flight check before
    spawning the researcher. The researcher's Scope-context reads
    stay fresh.
- **Why the rule lives in FRAMEWORK + AGENTS, not in every
  skill.** A single canonical definition (FRAMEWORK) +
  operating-rule restatement (AGENTS) covers every SPADES skill
  without repeating the check in each Pre-Flight. Skills that
  spawn subagents codify the check explicitly (Layer 2); other
  skills inherit the rule via AGENTS. Adding a new skill that
  reads cross-cutting state? The skill author reads FRAMEWORK §
  Freshness and references it; the convention propagates.
- **Skills bumped:** `setup` 2.4.0 → 2.5.0 (new § in marker
  block), `review` 2.0.0 → 2.1.0 (new Pre-Flight Step 1),
  `research` 2.0.0 → 2.1.0 (new Pre-Flight Step 1). Other skills
  unchanged.

## [2.5.0] — 2026-05-30

**Minor** — new `/spades:close` skill (post-merge close-out) + setup
now probes for the prerequisite `repo` plugin.

- **New skill `/spades:close`** — the SPADES-specific half of the
  post-`/spades:ship` workflow. After the human runs `/repo:sync`
  (which cleans up the local checkout), `/spades:close P-<id>`:
  1. Verifies the ship PR merged (`gh pr view`).
  2. Checks preconditions — must be on a clean `main` that's
     fast-forwarded to origin. If not, refuses and points at
     `/repo:sync`. **Does not duplicate sync logic.**
  3. Creates a `chore/close-<plan-id>` bookkeeping branch off main.
  4. Applies the close-out edits there: Plan → `status: shipped` +
     `Shipped` audit-trail marker, Scope → `done` if every sibling
     Plan is shipped.
  5. Pushes the bookkeeping branch and opens its PR.
  6. **Waits** via `AskUserQuestion` for the human to merge the
     bookkeeping PR on GitHub (no auto-merge — branch protection /
     required reviews are respected).
  7. Cleans up after confirmation: ff-pull main, delete the local
     bookkeeping branch.
  8. Mirrors completion to Linear when `backend: linear` (sub-issue
     → Done, parent Issue → Done if rolled up).
  9. Suggests `/spades:learn` and prints the summary.
- **Why a bookkeeping PR?** The `Shipped` audit-trail marker is part
  of the source-of-truth on `main` — it MUST land via a regular PR,
  not as an unversioned local file edit. The bookkeeping PR is
  markdown-only, gates against `/repo:branch`'s no-commits-on-main
  rule, and gives the human one explicit moment to approve the
  close-out before Linear sees Done.
- **GitHub-only.** For `scm: local-git`, `/spades:close` aborts with
  a note pointing at `/spades:ship`'s single-phase flow (local-git
  Plans go straight to `shipped` inside ship; there's no second
  command to run).
- **`/spades:setup` now probes for the `repo` plugin** (Step 0). The
  `repo` plugin from the [`ai-skills` marketplace](https://github.com/ChrisFmlyc/ai-skills)
  provides `/repo:sync` and `/repo:branch`, both of which SPADES
  skills rely on. If the plugin isn't installed, setup walks the
  human through `plugin marketplace add` + `plugin install` and
  re-probes before continuing. The human can skip the probe if they
  prefer to install later — but `/spades:close`, `/spades:do`, and
  `/spades:ship` will refuse to run without it.
- **Workflow integration with `/repo:sync`** — `/repo:sync` stays in
  the `repo` plugin as the canonical post-merge git-cleanup command.
  `/spades:close` runs after it as the SPADES-specific bookkeeping
  step. A future enhancement to the `repo` plugin would have
  `/repo:sync` auto-detect Plans in `status: shipping` and offer to
  chain into `/spades:close`; until then, the two commands run in
  sequence.
- **`skills/ship/scm-github.md`** Phase 1 handoff updated: now reads
  *"Once squash-merged: `/repo:sync` then `/spades:close P-<id>`"*.
  `/spades:ship` Step 6 stays in place as a legacy fallback for any
  in-flight Plans from 2.4.0.
- **AGENTS.md skill tables** (both `skills/setup/SKILL.md`'s
  consumer-facing marker block and `plugins/spades/AGENTS.md`'s
  dogfood mirror) updated to 16 rows including `/spades:close`.
- **Skills bumped**: new `close` at 2.0.0; `setup` 2.3.0 → 2.4.0
  (added Step 0 repo-plugin probe). Other skills unchanged.

## [2.4.0] — 2026-05-30

**Minor** — `/spades:ship` progressive disclosure by SCM.

- **The per-SCM ship flow moves out of `skills/ship/SKILL.md` into
  sibling driver files.** SKILL.md now reads `scm:` from
  `.spades/config` and Reads only the matching `scm-<value>.md`
  driver — never both at once. As more SCMs are added (GitLab,
  Bitbucket), SKILL.md's context cost stays flat instead of growing
  linearly with options the human never uses on a given run.
- **New files:** `plugins/spades/skills/ship/scm-github.md`
  (two-phase: fresh ship + resume after merge) and
  `plugins/spades/skills/ship/scm-local-git.md` (single-phase push +
  record). Both have no frontmatter — they are instruction fragments
  consumed by SKILL.md, not skills on their own. The lint walker
  (`skills/*/SKILL.md`) ignores them, by design.
- **SKILL.md** keeps the SCM-agnostic skeleton: Pre-Flight, Step 0
  fresh-vs-resume detection (now general — recognises `PR opened:`
  and `MR opened:` per `docs/EXTENDING-SCM.md` § 4), Step 1 status
  transition, Step 2 dispatch on `deliverable_type`, Steps 3–5
  finalise / learning / confirm. Step 2 Branch A and Step 6 are
  thin "Read the driver and follow it" hand-offs.
- **No behaviour change for end users.** The GitHub two-phase flow
  and the local-git single-phase flow are byte-for-byte the same
  procedure as 2.3.0 — only the file they live in changed. Resume
  marker contract (`PR opened:` / `MR opened:` / `Shipped`) is
  unchanged.
- **Skills bumped**: `ship` 2.2.0 → 2.3.0. Other skills unchanged.

## [2.3.0] — 2026-05-29

**Minor** — SCM (source-code-management) abstraction.

- **`/spades:setup` now asks for an SCM choice** alongside the
  backend question. Two options ship: `local-git` (default — work
  commits stay local, optional push to a remote) and `github` (work
  flows through GitHub PRs via the `gh` CLI). The choice is stored
  as `scm:` in `.spades/config`. Re-runnable.
- **GitHub install guidance** — if the human picks GitHub and `gh
  auth status` fails, the skill walks them through installing the
  `gh` CLI (brew / apt / winget) and authenticating, mirroring the
  Linear-MCP install guide added in 2.1.0.
- **`/spades:ship`'s code branch is routed by `scm:`**:
  - `scm: github` — original two-phase flow (push + `gh pr create`,
    resume after squash-merge).
  - `scm: local-git` — new single-phase flow: push to the configured
    remote if any, record the commit SHA, mark the Plan `shipped`.
    No PR loop.
- **Other SCMs** (GitLab, Bitbucket) are documented as extension
  points in `docs/EXTENDING-SCM.md` (new file).
- **AGENTS.md + the consumer-facing setup fragment** updated Phase
  6 (Ship) to describe the SCM routing.
- **`.spades/config` schema in `docs/FRAMEWORK.md`** updated with
  the new `scm:`, `github:`, and `local_git:` blocks.
- **Skills bumped**: `setup` 2.2.0 → 2.3.0, `ship` 2.1.0 → 2.2.0.
  Other skills unchanged.

## [2.2.0] — 2026-05-29

**Minor** — code-deliverable branch lifecycle is now first-class.

- **`/spades:do` creates a feature branch** at the start of the
  `deliverable_type: code` flow (Step 1, before any commits land).
  Branch name is derived from the Plan's title via the same slug
  rules as `/repo:newbranch`, prefixed `feat/` / `fix/` /
  `refactor/` per the change's nature, and validated against the
  `/repo:branch` regex. The branch name is recorded in the Plan's
  `## Audit Trail` for `/spades:ship` to pick up later.
- **`/spades:ship` becomes two-phase** for `deliverable_type: code`:
  - **Phase 1 (fresh):** verify the Do branch, run pre-push checks,
    push to origin, `gh pr create` with body derived from the Plan,
    record `PR opened: <URL>` in the audit trail, exit. Plan stays
    in `status: shipping`. CodeRabbit runs against the PR; fixes
    commit to the same branch.
  - **Phase 2 (resume after squash-merge):** re-invoke
    `/spades:ship` after `/repo:sync` cleans up. Step 0 detects the
    resume via the `PR opened:` audit-trail marker, verifies the PR
    is `MERGED` via `gh pr view`, captures the merge SHA, records
    `Shipped. PR: <URL>. Merge: <sha>` in the audit trail, marks
    the Plan `shipped`.
  - No more auto-merge from inside the skill — squash-merge happens
    in GitHub after CodeRabbit review.
- **AGENTS.md + the consumer-facing setup fragment** updated to
  reflect both changes in the Phase Rules.
- **Skills bumped**: `do` 2.0.0 → 2.1.0, `ship` 2.0.0 → 2.1.0,
  `setup` 2.1.0 → 2.2.0. Other 12 skills unchanged.

## [2.1.0] — 2026-05-29

**Minor** — additive changes accumulated since 2.0.0, plus the new
per-PR versioning policy.

- **Per-PR versioning policy** documented in `AGENTS.md` § Versioning
  and in the consumer-facing fragment embedded in
  `skills/setup/SKILL.md`. Plugin version bumps on every PR;
  per-skill `version:` bumps only when that skill changes; both
  follow semver.
- **New `version:` field** required on every `SKILL.md` frontmatter,
  enforced by `scripts/lint/lint-skill-frontmatter.sh` (semver
  format check: `X.Y.Z`). All 15 skills seeded at `version: 2.0.0`;
  `setup` bumps to `2.1.0` since this PR modifies its body.
- **Catches up changes accumulated since 2.0.0:**
  - PR #2 — `setup` skill: Linear MCP install guidance when the
    probe fails (skill body expansion)
  - PR #3 — interactive target pickers for `scope`, `plan`,
    `approve`, `do`, `evaluate`, `ship`, `review` (new framework
    section `§ Target Resolution`, all six skills updated)
  - PR #4 — `review` skill: rule-delimited persona summaries
    in the inline report (presentation refactor)
  - PR #5 — `evaluate` skill: AI / Human / Hybrid routing with
    two-phase resume; renamed `delivery: mixed` → `delivery: hybrid`;
    new `evaluation:` Plan frontmatter field; vocabulary aligned
    across `approve` / `do` / `evaluate`
- **Skills bumped**: `setup` 2.0.0 → 2.1.0 (modified in this PR for
  the policy embedding). All other 14 skills remain at 2.0.0 (no
  body changes in this PR — only the new `version:` frontmatter
  field, which is bookkeeping, not behaviour).

## [2.0.0] — 2026-05-29

**Substantial restructure.** Treat this as a new framework that shares
the SPADES name with v1 — there is no automatic migration.

### Six-phase loop, with Do and Ship as first-class phases

The loop is now **Scope → Plan → Approve → Do → Evaluate → Ship**. The
old "Deliver" phase splits into **Do** (execute the work — `code`,
`artefact`, or `action`) and **Ship** (release the deliverable: open a
PR + review + merge, or record an artefact reference, or record
evidence of a completed action). Each phase has its own skill.

### Project layer above Scope

A new top-level record — a Project — groups related Scopes under one
identity (a repo, a service, a set of repos). Per-repo `.spades/config`
names exactly one active project. `/spades:newproject` creates new
Project records.

### Pluggable backends

Storage and audit-trail recording are abstracted behind the contract
in `docs/FRAMEWORK.md` § Backend Interface. v2.0 ships two drivers:
**Linear MCP** and **local filesystem**. Adding a backend (Notion,
Confluence, GitHub Issues, …) means writing a driver per
`docs/EXTENDING-BACKENDS.md` and per-skill branches — no core
changes. The auto-probe Mode Resolver from v1 is gone; backend
selection is explicit at `/spades:setup` time and stored under
`backend:` in `.spades/config`.

### Semantic IDs

- Projects: `<project-slug>` (lowercase, hyphen-safe).
- Scopes: `S-<description-slug>`.
- Plans: `P-<description-slug>-<4-char-suffix>[-<dep-suffix>...]`.
  The dependency chain is encoded in the filename in dependency order
  (most recent dep first) and authoritatively in `depends_on:`
  frontmatter.

Plan dependencies replace v1's delivery bundles — each Plan stands on
its own and can list earlier Plans it relies on.

### 15 skills

`setup`, `newproject`, `scope`, `plan`, `approve`, `do`, `evaluate`,
`ship`, `quick`, `review`, `learn`, `research`, `list`, `status`,
`intent`. `init` was absorbed by `setup`; `do` and `ship` are new;
the rest were rewritten or trimmed for the new IDs and backend
contract.

### Routing decision recorded at Approve

`/spades:approve` now asks the routing question — `ai` /
`human` / `mixed` — and writes the answer to the Plan's `delivery:`
frontmatter. `/spades:do` reads that field and routes accordingly,
rather than rediscovering the answer at execution time.

### Embedded templates — no `templates/` or `fragments/` directories

Every template the framework injects into a consumer repo lives
inline inside the SKILL.md of the producing skill: the AGENTS.md
marker-block content and the ARCHITECTURE / PATTERNS / ANTI-PATTERNS
scaffolding live inside `skills/setup/SKILL.md`; the INTENT.md
template lives inside `skills/intent/SKILL.md`; the Scope and Plan
body shapes live inside their respective skills. The standalone
`templates/` and `fragments/` directories are gone.

### `AGENTS.md` only — no `CLAUDE.md`

SPADES now writes only `AGENTS.md` into consumer repos. AGENTS.md is
the cross-vendor convention (Claude Code, Cursor, Codex, Aider all
read it), and a single source-of-truth file beats one file per
vendor. The `CLAUDE.md` fragment, the `CLAUDE-section.md` injection,
and the framework's own dogfooded `CLAUDE.md` are all removed.

### Lint suite refresh

The lint suite is now five checks (skills, agents, examples,
learnings, local-mode artefacts). `lint-fragments.sh` and
`lint-mcp-guard.sh` are gone (their premises no longer apply). The
local-mode lint covers v2 Project, Scope, and Plan schemas with
planted-fixture self-tests for both passing and failing cases.

### Renamed config field

`mode:` in `.spades/config` becomes `backend:`. There is no `hybrid`
backend — that mode was rarely correct in practice; teams now pick
`linear` or `local` and stay there.

### Migration

No automatic migration tool. v2.0 is a fresh start. Existing v1
artefacts (M-NNN-plan.md files, sp-XXXXXX scope IDs) won't pass the
v2 lint. Users should treat v2 as a clean install — run
`/spades:setup`, `/spades:newproject`, and re-create scopes as needed.

## [Earlier history — v1.x]

## [Previous 2.0.0 marketplace-repackage entry] — 2026-05-24

**Breaking — pure-Markdown plugin. No bash, no `~/.spades`, no setup
script.** SPADES is now distributed solely as a Claude Code plugin.
The two-place install (`/plugin install` + `git clone ~/.spades && setup`)
collapses to one command. All bash helpers are gone; the marker-replace
contract that maintains the framework block in consumer `AGENTS.md` /
`CLAUDE.md` now lives in skill prose as a state machine Claude executes
through `Read` and `Edit`.

Skill renames (breaking):

- All skills lose their `spades-` filename prefix. They are now
  plugin-namespaced as `/spades:<name>` via the plugin name in
  `.claude-plugin/plugin.json`.
- `/spades-onboard` → `/spades:init` — clearer name for the
  initialise-this-project flow.
- `/spades-update` — **deleted.** Plugin marketplace handles updates
  (`/plugin update spades@spades-framework`); re-running `/spades:init`
  re-stamps the consumer's fragment markers in place.
- `/spades-handoff` — **deleted.** The macOS-only AppleScript spawner
  is gone; humans can still launch a fresh agent manually.

Distribution / install:

- Repo restructured to canonical plugin layout: `skills/` and
  `agents/` at the root (no longer under `.claude/`); fragments,
  templates, examples, and docs at the plugin root.
- `setup`, `setup.ps1`, `bin/` directory (4 bash helpers), the
  `scripts/spades-*` mirrors, `scripts/release-plugin.sh`, and
  `render/` (HTML CSS) — all deleted.
- Skill prose references bundled siblings via
  `${CLAUDE_PLUGIN_ROOT}/<path>` substitution.

Templates:

- New `templates/ARCHITECTURE.md`, `templates/PATTERNS.md`,
  `templates/ANTI-PATTERNS.md` — proper blank templates with
  `<!-- Describe ... -->` placeholders for consumer repos. The
  framework's own root architecture docs no longer double as
  consumer templates (a pre-existing wart from v1.x).

CI:

- `.github/workflows/lint.yml` drops the `handoff`,
  `render-css-budget`, and `render-smoke` jobs. Deleted lints:
  `lint-render-smoke.sh`, `lint-handoff.sh`.

Cross-platform:

- Windows works natively without WSL or Git-Bash. The "External
  Toolchain Policy" subsection covering `bin/spades-marker-replace`
  bash dependency is gone.

Scope: M-1024 (collapse to pure plugin).

## [1.8.0] — 2026-05-18

**Local-mode artefact hardening — schema enforcement + stable IDs.**
The local-mode frontmatter schema is now machine-enforced in CI, and
every local Scope carries a stable identifier independent of its slug.

- `docs/FRAMEWORK.md` § Local Layout — adds the `id` field: a stable
  short identifier (`sp-` + six base32 characters) generated once at
  Scope creation, distinct from the title-derived slug, collision-
  resistant without a central allocator, and correctness-only — not an
  authorisation or trust primitive. The `status` / `type` / `priority`
  value sets are marked the canonical enum lists the schema lint
  enforces.
- New `scripts/lint/lint-local-frontmatter.sh` + a `local-frontmatter`
  CI job. `frontmatter.py` gains a `--schema` mode: Scope files
  hard-fail on an invalid `status` / `type` / `priority` enum value or
  a missing core field, and warn (not fail) on an unknown field or a
  missing `id` (grandfathered on pre-v1.8 files). Plan files get a
  light warn-only check; learnings stay with `lint-learnings.sh`. A
  legacy fixture and a bad-enum fixture self-test the check.
- `/spades:scope` now generates the `id` for new Scopes and aborts on a
  slug collision rather than silently overwriting an existing Scope.

Scope: M-1023. v1.8.0 also carries the `/spades-handoff` launcher,
merged unreleased since v1.7.0.

## [1.7.0] — 2026-05-18

**Local mode — read/write parity without Linear.** SPADES skills now
work end-to-end with no Linear MCP, reading and writing canonical state
from `.spades/`. A repo declares `mode: local | linear | hybrid` in
`.spades/config`; the canonical store becomes a per-repo choice rather
than a framework default. Consumer repos running under a hand-written
CLAUDE.md override to force local behaviour can drop that override.

Operating modes:

- `docs/FRAMEWORK.md` § Operating Modes — new single-source contract.
  § Mode Resolver: an explicit `mode:` wins; otherwise a `list_teams`
  probe with a 5-second timeout, resolving `linear` only when the
  configured `team_id` is in the returned set. Failure policy is
  asymmetric — fail-loud when an explicitly-configured tracker is
  unreachable, degrade-quiet to `local` when the repo was never
  configured. § Local Layout: canonical `.spades/` paths, slug grammar
  `[a-z0-9-]{1,64}`, the Scope frontmatter schema, and the
  `.spades/version` tie with pre-v1.7 grandfathering. § Hybrid Mode:
  tracker-canonical with a **non-authoritative** local mirror.

Skills:

- All nine skills (`/spades:scope`, `/spades:plan`, `/spades:approve`,
  `/spades:evaluate`, `/spades:list`, `/spades:status`, `/spades:learn`,
  `/spades:quick`, `/spades:init`) carry a "Mode Resolution" section
  and key tracker-vs-local behaviour off the resolved mode.
- `/spades:list` and `/spades:status` gain genuine `local`-mode code
  paths — they scan `.spades/scopes/` and parse frontmatter instead of
  hard-requiring Linear MCP. This was the M-879 origin bug.
- `/spades:init` scaffolds `.spades/scopes|plans|learnings` and writes
  a starter `.spades/config` with an explicit `mode:` chosen once at
  onboard time.
- `/spades-update` adds the v1.6.1 → v1.7.0 migration: it writes an
  explicit `mode:` line into `.spades/config` if absent, leaving every
  `.spades/plans/*` file grandfathered.

Lint:

- New `scripts/lint/lint-mcp-guard.sh` + `mcp-guard` CI job — fails
  when a skill names a Linear MCP tool without a "## Mode Resolution"
  section. A planted-violation fixture self-tests the check on every
  run, closing the manual-verification gap.

Fixtures:

- `examples/fixture-local-mode/` and `examples/fixture-linear-mode/` —
  minimal consumer repos for the manual happy-path verification.

Scope: M-879 (planned and delivered under the SPADES loop; the Scope's
stale "v1.4.0" version target was re-pointed to 1.7.0 at planning, the
framework already being at 1.6.1). v1.7.0 also carries the INTENT.md
project-intent loop (M-951).

## [1.6.1] — 2026-05-16

**Patch release — renderer fix and polish.** v1.6.0's HTML renderer
did not work on Pandoc 3.x. This release fixes it, gives the rendered
output a real visual design, and realigns the render lint with what
the feature is — a local-only convenience renderer, not a web app.

Renderer:

- `render/template.html`: fixed the `$for(css)$` block. It called
  non-existent Pandoc partials (`$styles.css()$`, `$css-content()$`)
  and made `spades-render` fail with exit 3 (`Could not find data file
  templates/styles.css`) on Pandoc 3.x. The stylesheet is now linked
  and inlined via `--embed-resources`, with `$highlighting-css$` for
  syntax highlighting. The `<html>` element carries `data-spades-status`
  so the stylesheet can theme to the document's phase.
- `bin/spades-render`: switched the deprecated `--highlight-style` flag
  to `--syntax-highlighting` (Pandoc 3.9+).
- `render/spades.css`: editorial redesign — status-coloured top accent
  bar, restructured document header (kicker pills, prominent title,
  quiet meta line), refined table of contents with nested indent
  guides, zebra-striped tables, softer code chips, tightened type
  scale. Light and dark both verified. 8.9KB, within the 12KB budget.

Lint:

- `scripts/lint/lint-render-security.sh` → `lint-render-smoke.sh`. The
  XSS / CSP / path-leak scan is replaced by a render smoke test: every
  fixture must render (exit 0) to a non-empty, standalone HTML document
  with the stylesheet inlined. `spades-render` turns the user's own
  Markdown into a local file they open themselves, so there is no
  web-security threat model to enforce; a functional regression guard
  (it would have caught the Pandoc 3.x breakage) is the right check.
  CI job renamed `render-security` → `render-smoke`.

Skills:

- `/spades:scope`: the render-and-link step is now a mandatory closing
  step, promoted from a trailing section so it is not treated as an
  optional appendix.

No fragment changes. Consumers on v1.6.0 only need to bump their
`.spades/version` pin to `1.6.1`.

## [1.6.0] — 2026-05-13

**HTML rendering for scopes and plans (Pandoc).** Every locally-stored
SPADES Scope and Plan now gets a sibling `.html` rendering produced by
the new `bin/spades-render` POSIX-shell wrapper around `pandoc`.
`/spades:scope` and `/spades:plan` append a clickable
`View in browser: file://...` link on every local write — modern
terminals (iTerm2, Warp, VS Code, Terminal.app) auto-linkify the URL
for cmd-click. Markdown remains canonical; HTML is a read-only
rendered view.

Released artefacts:

- `bin/spades-render` — POSIX-shell wrapper around `pandoc`, ≤100 lines.
- `render/template.html` — Pandoc HTML5 template (status header from
  frontmatter, TOC, restrictive CSP meta).
- `render/spades.css` — ≤12KB inlined stylesheet (system-font
  typography, six status pill colours, syntax highlighting via
  Pandoc's Skylighting, `prefers-color-scheme: dark`, `@media print`).
- `scripts/lint/lint-render-security.sh` + new `render-css-budget` and
  `render-security` CI jobs — fixture-driven XSS / path-leak / CSP
  assertions enforced on every PR.
- `tests/fixtures/render/{xss-attempts,minimal-scope}.md` — security
  and smoke fixtures.
- `docs/FRAMEWORK.md` §HTML Rendering — single source of truth for the
  Pandoc install matrix, renderer interface, status pill palette
  (hex values), security stance, recommended `.gitignore` line,
  `file://` linkification rule, and determinism contract.
- `ARCHITECTURE.md` §External Toolchain Policy — Pandoc named as a
  recommended consumer binary (same category as `git`/`jq`).

Skill changes:

- `/spades:scope` and `/spades:plan` gained a "Rendering and terminal
  link (v1.6+)" closing section. The render + link step is purely
  additive; existing skill behaviour is unchanged. Render failure
  never aborts the skill — the `.md` is always written.
- `/spades-update` documents the v1.3.x → v1.6.0 upgrade recipe with
  an informational pandoc presence check. No bulk render of historical
  `.md` files (lazy on next write only).

Architectural posture preserved:

- No vendored third-party code. No Node, no npm, no compiled
  artefacts. Pandoc is a recommended consumer dep, not a library.
- `PATTERNS.md` unchanged — "Markdown + YAML frontmatter is the only
  data format" still holds; HTML is a rendered view, not data.
- Graceful degradation: when pandoc is absent, `spades-render` exits 2
  and the calling skill surfaces an install hint on every write
  (not one-time-per-session) until pandoc is installed.

Deferred to v1.7+ (out of scope here):

- Mermaid pre-rendering (would pull in headless Chromium via `mmdc`).
- Terminal links on read skills (`/spades:status`, `/spades:list`,
  `/spades:approve`, `/spades:evaluate`, `/spades:review`).
- Bulk render on `/spades-update`.
- Auto-injection into the consumer's `.gitignore` (documented for
  opt-in only).
- AC checkbox state persistence, sticky TOC, dark-mode toggle button.
- Panel-report and learnings HTML rendering.

Scope: M-901. Two `/spades:review` panel rounds on the pre-shipped
drafts (33 + 41 findings, 4 blocking on the original Node-bundle
architecture) drove the switch to Pandoc and the minimum-viable
shape.

## [1.3.0] — 2026-04-28

- New skill `/spades:research` — landscape research via an isolated
  Opus 4.7 read-only subagent.
- New framework convention "Asking the Human" (`AskUserQuestion` for
  fixed-option decisions).
- Several skills retrofitted to the new convention.

## [1.2.0] — earlier

- M-420: Linear-canonical Plan storage. `.spades/plans/` becomes a
  fallback for Linear-less environments rather than a default
  dual-write.

## [1.1.x] — earlier

- Multi-persona `/spades:review` panel (5 subagents).
- `/spades:learn` skill.
- Execution posture field in Plan templates.
- CI lint suite.

## [1.0.0] — earlier

- Initial release: `/spades:scope`, `/spades:plan`, `/spades:approve`,
  `/spades:evaluate`, `/spades:quick`, `/spades:init`,
  `/spades:status`, `/spades:list`, `/spades-update`.
- Fragment-marker-based onboarding via `bin/spades-marker-replace`.
