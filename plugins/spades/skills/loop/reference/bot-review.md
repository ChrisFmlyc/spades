# Bot review — getting a PR to zero unresolved threads

`/spades:loop` Stage 7 runs this against the ship PR; Stages 12–13
run it again against the bookkeeping PR.

`/codereview:loop` handles the findings of every bot on the PR: the
review tool's, the security tool's (`docs/FRAMEWORK.md § Review tool
and security tool`) and any other's, including `CHANGES_REQUESTED`
reviews, on a GitHub pull request or a GitLab merge request (MR). This
flow records the false positives marked for a bot, checks for human
threads and runs the final sweep before merge.

## Contents

- 1. Review bots → `/codereview:loop` (Wiz Code false positives)
- 2. Human threads — always a pause
- 3. Final sweep

---

## 1. Review bots → `/codereview:loop`

Invoke **`/codereview:loop <pr-url>`** with the PR's link on GitHub: a
bare number would let `gh` pick a repository by its own rules, which can
be another remote's (`docs/FRAMEWORK.md § SCM Drivers`). On GitLab pass
the MR link and the configured review bots, which tells it the host, the
project and whose threads it may answer:

```
/codereview:loop <mr-url> --bots <username>:<kind>,<username>:<kind>
```

The entries come from `gitlab.review_bots`, in order, each with the
`kind` recorded there (`docs/FRAMEWORK.md § .spades/config schema`).
With `review_bots: []` the project has neither tool, so there is
nothing for `/codereview:loop` to do: go to § 3.

It returns when the bots are clean. It owns the whole contract:
waiting for each review, pulling the open threads, handing them to
`/codereview:fix`, closing threads a fix didn't auto-resolve,
pushing, re-checking, and its own cycle cap. It reports one line at
the end — cycles run, findings found, and how many ended each way.
Resume this flow when `/codereview:loop` returns.

Print each WARNING in its report as it stands.

When `/codereview:loop` stops short — cycle cap, a guardrail refusal,
or a PR closed mid-flight — it says why. Surface that reason verbatim
and pause.

### Wiz Code false positives

`/codereview:fix` fixes a Wiz Code finding in code or answers it on
its thread, as it does any bot's. On a GitLab MR it also records a
false positive in the repository's `.wiz`, Wiz's exceptions file, as a
`FALSE_POSITIVE` entry in a commit of its own, when all three hold:

- A `wiz` account in `gitlab.review_bots` opened the finding's thread.
- The finding is a SAST one.
- `/codereview:fix`'s own check finds it wrong about the code.

Every other Wiz finding it leaves unfixed, a false positive on a
GitHub PR among them, is answered on its thread and has no entry. Wiz
counts it for as long as it finds it.

`/codereview:loop` reads what Wiz made of each entry on the pushes
that carry it, and its report lists the entries under `.wiz entries
added:`, each with its rule ID, file, commit and result. For each one,
print a status line and append an audit line to the Plan:

```
○ Bot false positive marked in .wiz — <rule> on <path> (<short-sha>): <result>
```

```markdown
- YYYY-MM-DD: Loop — bot false positive marked in .wiz: <rule> on <path> (<short-sha>), <result>.
```

| The report says | `<result>` | Where it leaves the finding |
|---|---|---|
| `matched` | `matched` | Wiz has stopped counting it. |
| `no effect, removed again in <commit>` | `no effect, entry removed in <short-sha>` | The entry is out of `.wiz`, and the finding is answered on its thread. |
| `not confirmed` | `not confirmed` | The entry is in `.wiz`, and nothing yet shows that Wiz matched it. |

A finding Wiz counts keeps its scanner's status on the head failing.
Stage 8's merge assertions (step 3) read that status, and the host
decides what follows:

| Where the status is | Stage 8 |
|---|---|
| On a GitLab MR | Pause 28: the human chooses what happens to the finding. |
| On a GitHub PR, as a required check | Pause 9: a required check failed. |
| On a GitHub PR, as a check that is not required | The assertions pass with `mergeStateStatus` at `UNSTABLE`, and the PR merges with the finding counted. |

## 2. Human threads — always a pause

A human's thread is theirs: no reply, no resolve, no fix on their
behalf. An unresolved human thread pauses the loop and hands it back.

## 3. Final sweep

A bot can post between `/codereview:loop` returning and the merge, so
sweep once more before Stage 8 with the Thread sweep query that
Stage 7 names for the configured host, which classifies each
unresolved thread as a bot's or a human's:

- **A bot's** → run `/codereview:loop` again; it either hasn't
  finished or stopped and told you why.
- **A human's** → § 2; pause.

Zero unresolved threads from any author → append the `Loop — bot
review clean` marker and return to the calling stage.
