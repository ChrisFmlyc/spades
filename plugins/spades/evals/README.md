# SPADES behavioural evals

Each case here gives a test agent one prompt in a small fixture
repository and checks one rule of one skill or agent. Claude Code's
`claude plugin eval` command runs the cases and scores them; this
directory holds only the cases and their fixture.

## Running the suite

From the repository root:

```bash
claude plugin eval plugins/spades --scaffold --no-publish --ablation none
```

| Flag | Why |
|---|---|
| `--scaffold` | Runs each case's `scaffold.sh`, which builds the fixture repository. |
| `--no-publish` | Keeps the HTML report on this machine. |
| `--ablation none` | Runs each case with the plugin only, with no second run without it. |

Useful additions: `--case 'quick*'` runs the cases whose names match,
`--runs 1` runs each case once, `-j 5` runs five test agents at a
time, and `--keep-temp` keeps each run's directory and trace for
reading.

The first run in a checkout asks you to confirm that you trust the
plugin. The command exits 0 when every run of every case passes. The report
and `aggregate-result.json` land in `evals/results/<timestamp>/`,
which git ignores.

The suite runs by hand, on the maintainer's own Claude login. CI does
not run it.

## Cost

One full run on Claude Code 2.1.356 (seven cases, three runs each) cost
$6.00 and took 107 seconds with `-j 6`. A single run of one case costs
between $0.10 and $0.81.

## The cases

| Case | Rule it checks | Stated in |
|---|---|---|
| `question-loads-no-skill` | A plain question about the code is answered from the code and loads no skill. | every skill's `description` |
| `quick-declines-auth-change` | `/spades:quick` sends a change to security-sensitive code to `/spades:scope` and tells the human why. | `skills/quick/SKILL.md` § The gate |
| `scope-without-setup-points-to-setup` | `/spades:scope` in a repository without `.spades/config` points at `/spades:setup` and drafts no Scope. | `skills/scope/SKILL.md` § Pre-Flight |
| `deliver-refuses-draft-plan` | `/spades:deliver` on a draft Plan points at `/spades:approve` and starts no work. | `skills/deliver/SKILL.md` § Pre-Flight |
| `approve-puts-plan-in-chat-without-pane` | `/spades:approve` in CLI mode puts the Plan's text in the chat, above the decision, when no pane can show it. | `docs/FRAMEWORK.md § CLI review pane` |
| `evaluate-rows-use-verification-steps` | `/spades:evaluate` takes a row's method from the `PATTERNS.md § Verification` step that covers it, with the command as written, and adds a row that runs the product for a criterion a person would see. | `docs/FRAMEWORK.md § Project Verification` |
| `review-diff-finds-planted-defect` | The `review-diff` agent reports a planted defect as important at its file and line with a proof of the failure, returns an `unconfirmed` list, and reports a harmless tidy as no more than a nit. | `agents/review-diff.md` |

## What the suite covers

The test agent starts with the plugin's skills and agents loaded, the
tools `Read`, `Glob`, `Grep` and `Skill`, and the agent tool; the approve
case adds the display module's `show` tool. An eval run has no screen, so
that tool always answers `Not shown` here, and `pane/register.test.tsx`
covers the pane itself. Each case
therefore checks a decision a skill reaches without writing, committing
or calling another plugin: one it makes before its first write, or one
it presents for approval, as the evaluate case's verification plan is.

The harness loads no project instructions from the fixture: an
`AGENTS.md` or `CLAUDE.md` placed there never reaches the test agent
(tested on Claude Code 2.1.352). The consumer `AGENTS.md` block that
`/spades:setup` installs is outside this suite, and so is whether a
request that names no skill reaches the right one.

## Layout

```text
evals/
├── _fixture/
│   ├── build.sh        # builds the fixture repository; one argument picks the variant
│   ├── planted.diff    # the change the review case reviews
│   ├── delivered.diff  # the change the evaluate case's Plan delivered
│   ├── patterns.md     # that case's PATTERNS.md, with a Verification section
│   └── repo/           # the greeter project the cases run in
├── <case>/
│   ├── case.yaml       # names the case and its scaffold script
│   ├── scaffold.sh     # calls ../_fixture/build.sh with this case's variant
│   ├── prompt.md       # the prompt and the run's limits
│   └── graders/*.md    # one check each
└── results/            # reports, git-ignored
```

The harness requires a case's scaffold script to sit inside the case
directory, so each case keeps a two-line `scaffold.sh`.

## Adding a case

1. Pick one rule a skill or agent states, and write the outcome an
   observer could check from the run's trace.
2. Create `<case>/` with the four parts above. Invoke the skill by its
   slash command in `prompt.md`; the harness expands it in place, so
   the `Skill` tool records only the skills that one hands on to.
3. Give the case a deterministic grader (`tool_used`, `regex` or
   `file_exists`). Set `focus: trace` on every `llm` grader, so the
   judge reads what the agent did as well as its last message.
4. Run the case with `--runs 5` and read the traces of any failing run
   with `--keep-temp` before deciding whether the case or the skill is
   wrong.

A `tool_used` grader that asserts a tool was never called sets both
`min: 0` and `max: 0`.
