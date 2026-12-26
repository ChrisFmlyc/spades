# Finish checks — merge readiness, deploy gate and the FINISHED assertions

The probe mechanics for `/spades:loop` Stage 8 (GitLab merge readiness)
and Stage 9 (deploy gate), and the whole of Stage 15's finished gate,
on GitHub (`gh`) and GitLab (`glab`). Stages 8 and 9 own what must be
true and this file owns how you find out; for the finished gate it
holds both.

GitHub probes name the repository behind `github.remote`, as
`docs/FRAMEWORK.md § SCM Drivers` sets out: `<gh-host>`, `<owner>` and
`<repo>` are read from that remote's URL, and `<gh-repo>` is
`<gh-host>/<owner>/<repo>`. `gh pr` takes `-R <gh-repo>`; `gh api`
takes `--hostname <gh-host>`, REST endpoints address
`repos/<owner>/<repo>`, and GraphQL queries take `-F owner=<owner> -F
repo=<repo>`. `<n>` is the pull request's (PR's) number.

GitLab probes name the project from `.spades/config`, as
`docs/FRAMEWORK.md § SCM Drivers` sets out: `<host>` is `gitlab.host`,
`<project>` is `gitlab.project` with each `/` as `%2F`, and `<repo-url>`
is `https://<host>/<gitlab.project>`. `<iid>` is the merge request's
(MR's) number. `glab api` has no `--jq` flag, so its JSON is piped to
`jq`; every such block starts with `set -o pipefail` (or `set -eo
pipefail` when it runs several), so a `glab` HTTP error fails the probe
instead of reaching `jq` as data. List endpoints
return 20 items a page: `--paginate` with `jq -s` reads them all,
whether `glab` prints one array or one per page, and an empty response
is an error rather than an empty list. Review-request
state and merging use `review_state` and `merge_review` from
`docs/FRAMEWORK.md § SCM Drivers`.

## Contents

- Thread sweep — the canonical unresolved-threads query
- Merge readiness — Stage 8's assertions
- Deploy gate — is deployment configured, did it succeed
- FINISHED — the finished gate, its FINISHED block, and the probe for
  each of its four assertions

---

## Thread sweep

The canonical query for unresolved review threads. Stage 7's final
sweep uses it, Stage 8 re-runs it immediately before merging, and
FINISHED assertion 2 uses it on the ship and bookkeeping PRs.

**GitHub:**

```bash
gh api graphql --hostname <gh-host> -f query='
  query($owner: String!, $repo: String!, $pr: Int!) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $pr) {
        reviewThreads(first: 100) {
          nodes { id isResolved path
            comments(first: 10) { nodes { databaseId author { __typename login } body url } } } } } }
  }' -F owner=<owner> -F repo=<repo> -F pr=<n>
```

A thread is outstanding when `isResolved == false`. It is a bot's
when its first comment's `author.__typename` is `Bot` and every later
comment is a `Bot`'s or one of `/codereview:loop`'s and
`/codereview:fix`'s own replies; it goes to `/codereview:loop`. A
reply is theirs when it starts with `(ai-skills:` and its
`author.login` is the account `gh` is signed in as, which
`gh api --hostname <gh-host> user --jq .login` prints (look it up once
per run). Any other thread — a person's, one a person has replied in,
or one with no author — is a human's and a pause; an `(ai-skills:` reply from any
other account is a person's. GraphQL bot logins carry no `[bot]`
suffix, so match on the type rather than the login.

**GitLab:** GitLab marks no account as a review bot, so the bots are
the accounts in `gitlab.review_bots`, matched by user ID. Look each one
up once per run, and with them the ID of the account `glab` is signed
in as, which posts `/codereview:loop`'s and `/codereview:fix`'s
replies:

```bash
set -o pipefail
glab api --hostname <host> "users?username=<username>" | jq '.[0].id'
glab api --hostname <host> user | jq .id
```

The signed-in ID is an integer; anything else fails the probe. Then,
with the bot IDs as a JSON array (`[]` when there are none) and the
signed-in ID as `<self-id>`:

<!-- scm-test: gitlab-thread-sweep -->
```bash
set -o pipefail
glab api --paginate --hostname <host> "projects/<project>/merge_requests/<iid>/discussions" \
  | jq -s --argjson bots '<bot-ids>' --argjson me '<self-id>' '(if length == 0 then error("no response from glab") else add end)
      | [.[] | select(any(.notes[]; .resolvable and (.resolved | not)))
        | [.notes[] | select(.system | not)] as $n
        | {id, author: $n[0].author.username, author_id: $n[0].author.id,
           path: $n[0].position.new_path, body: $n[0].body,
           by: (if ($n[0].author.id | IN($bots[]))
                   and all($n[]; (.author.id | IN($bots[]))
                                 or (.author.id == $me and (.body | startswith("(ai-skills:"))))
                then "bot" else "human" end)}]'
```

A discussion is outstanding when any resolvable note in it is
unresolved. It is a bot's (`by: "bot"`) when a listed bot
opened it and every other note is that bot's, another listed bot's, or
one of `/codereview:loop`'s and `/codereview:fix`'s own replies — a
note that starts with `(ai-skills:` and whose `author.id` is
`<self-id>`; it goes to `/codereview:loop`. Anything else is
`by: "human"` and a pause: a thread a person opened, one a person has
replied in — including an `(ai-skills:` note from any account other
than `<self-id>` — and one opened by an unlisted account, including a
`bot: true` account or a `project_<n>_bot_…` user.

---

## Merge readiness (Stage 8)

**GitHub:** Stage 8 step 3 holds the assertions.

**GitLab:**

<!-- scm-test: gitlab-merge-readiness -->
```bash
set -eo pipefail
glab mr view <iid> -R <repo-url> --output json \
  | jq -c '{state, draft, detailed_merge_status, sha, source_branch}'
glab api --hostname <host> "projects/<project>/merge_requests/<iid>/reviewers" \
  | jq -c --argjson bots '<bot-ids>' '[.[] | select(.state == "requested_changes")
          | {username: .user.username, by: (if (.user.id | IN($bots[])) then "bot" else "human" end)}]'
pushed=$(glab api --hostname <host> "projects/<project>/merge_requests/<iid>/versions" \
  | jq -r --arg sha '<sha>' '[.[] | select(.head_commit_sha == $sha)] | max_by(.id) | .created_at // ""')
glab api --paginate --hostname <host> "projects/<project>/merge_requests/<iid>/pipelines" \
  | jq -sc --arg sha '<sha>' --arg pushed "$pushed" '
      def epoch: sub("Z$"; "+00:00")
        | (.[0:19] + "Z" | fromdateiso8601) + (.[19:-6] | if . == "" then 0 else tonumber end)
          - (if .[-6:-5] == "-" then -1 else 1 end) * ((.[-5:-3] | tonumber) * 3600 + (.[-2:] | tonumber) * 60);
      (if length == 0 then error("no response from glab") else add end)
      | [.[] | select(.source != "external")
             | select(.sha == $sha
                      or (.ref == "refs/merge-requests/<iid>/merge" and $pushed != ""
                          and (.created_at | epoch) >= ($pushed | epoch)))]
      | max_by(.id) // {} | {id, status, ref}'
glab api --hostname <host> "projects/<project>" | jq -c '{squash_option, merge_method, merge_trains_enabled}'
```

- `state == "opened"` and `draft == false`.
- `detailed_merge_status == "mergeable"`. GitLab computes mergeability
  asynchronously: re-poll `checking`, `unchecked`, `preparing`,
  `approvals_syncing` and `ci_still_running`, and for up to 15 minutes
  `status_checks_must_pass` (an external status check still reporting).
  `need_rebase` returns to Stage 8 step 1. Any other value is a pause
  that names it — `conflict`, `ci_must_pass`, `not_approved`, `discussions_not_resolved`,
  `draft_status`, `requested_changes`, `merge_request_blocked`,
  `merge_time` (merging is held until a set time), and the rest.
- **The MR's CI pipeline** — the newest pipeline this MR ran for its
  current head. The MR's pipelines list holds only its own: its merge
  request pipelines and the branch pipelines on its source branch, so
  a tag or another branch that built the same commit never counts. Of
  those, a pipeline whose `sha` is the head counts, and so does a
  merged-results pipeline (`refs/merge-requests/<iid>/merge`) created
  at or after the MR version that recorded the head. A merged-results
  pipeline runs on a temporary merge commit and never carries the head
  SHA; one created before that version tested an earlier head.
  `epoch` turns GitLab's timestamps, in UTC or the instance's offset,
  into seconds so the two compare. The query also skips `external`
  pipelines: a review bot's commit status (CodeRabbit's, for one)
  creates one on a commit with no CI pipeline, and it reads `success`
  whatever CI did. The newest of the rest:
  - `success`, `skipped` or `manual` → green.
  - `created`, `waiting_for_resource`, `preparing`, `waiting_for_callback`,
    `pending`, `running`, `scheduled`, `canceling` → poll.
  - `failed` or `canceled` → the pause § Failed pipeline gives for
    its cause.
  - none → no CI ran for this commit. That passes unless
    `detailed_merge_status` says otherwise (`ci_must_pass`): then
    `.gitlab-ci.yml`'s `rules` or `workflow:rules` added no job, and
    the pause shows § Failed pipeline's lint result.
- **The review bots' statuses on the head** — the newest status each
  listed bot set under each name, read across every pipeline of the
  head. The query returns the ones that failed:

  <!-- scm-test: gitlab-head-bot-statuses -->
  ```bash
  set -o pipefail
  glab api --paginate --hostname <host> "projects/<project>/repository/commits/<sha>/statuses?all=true" \
    | jq -sc --argjson bots '<bot-ids>' '(if length == 0 then error("no response from glab") else add end)
        | [.[] | select(.author.id | IN($bots[]))]
        | group_by([.author.id, .name]) | map(max_by([.pipeline_id, .id]))
        | [.[] | select((.status | IN("failed","canceled")) and (.allow_failure | not))
               | {name, status, description, target_url, author: .author.username, author_id: .author.id, pipeline_id}]'
  ```

  A bot's status can sit on any of the head's pipelines — one older
  than the MR's CI pipeline, or an `external` one — so the query reads
  the statuses on all of them. A bot's newest status of a name is the
  one with the highest `pipeline_id`, then the highest `id`, among
  those whose `author.id` is that bot's. `all=true` lists every
  status: within a pipeline GitLab retires each older status of a name
  when a new one arrives, whoever set it, and the default listing
  leaves the retired ones out. Reading them all lets only a bot's own
  later status replace its failed one.
  - none, or each one approved as § Failed pipeline defines → green.
  - any other → Pause 28, as § Failed pipeline's **A review bot's
    failed status** sets out.
- The reviewers query returns no `human`. A human requesting changes
  is a pause, and only they or a person with merge rights clears it —
  by approving, removing the request, or bypassing it. A listed review
  bot requesting changes — GitLab Duo does whenever it has findings —
  belongs to `/codereview:loop` while its threads are open, like a
  bot's `CHANGES_REQUESTED` on GitHub; once its threads are clean, a
  `requested_changes` merge status that remains is the same pause, with
  the same remedies.
- **Squash allowed.** `squash_option == "never"` forbids a squash
  merge: pause and report it — the project setting *Squash commits when
  merging*. Every other value accepts `merge_review`'s `--squash`.

`sha` is the head SHA that `merge_review` pins.

### Failed pipeline

<!-- scm-test: gitlab-failed-pipeline -->
```bash
set -eo pipefail
glab api --hostname <host> "projects/<project>/pipelines/<pipeline-id>" | jq '{status, yaml_errors}'
glab api --paginate --hostname <host> "projects/<project>/pipelines/<pipeline-id>/jobs?scope[]=failed&scope[]=canceled" \
  | jq -s '(if length == 0 then error("no response from glab") else add end) | [.[] | {name, stage, status, failure_reason, web_url}]'
glab api --paginate --hostname <host> "projects/<project>/pipelines/<pipeline-id>/trigger_jobs?scope[]=failed&scope[]=canceled" \
  | jq -s '(if length == 0 then error("no response from glab") else add end) | [.[] | {name, stage, status, web_url, downstream_pipeline: .downstream_pipeline.web_url}]'
```

The two jobs queries list the pipeline's CI jobs. Trigger jobs, which
each start a downstream pipeline, have a route of their own:
`trigger_jobs`, or `bridges` on an instance that answers
`trigger_jobs` with 404.

GitLab adds each commit status set on the head to one of the head's
pipelines and counts it towards that pipeline's result, so a review
bot's failed status fails a pipeline whose CI jobs all passed; Wiz
Code sets one status per scanner (`Wiz IaC Scanner`, for one). The
failed statuses that count towards `<pipeline-id>`, whoever set them:

<!-- scm-test: gitlab-failed-bot-status -->
```bash
set -o pipefail
glab api --paginate --hostname <host> "projects/<project>/repository/commits/<sha>/statuses" \
  | jq -sc --argjson bots '<bot-ids>' --argjson pipeline '<pipeline-id>' '(if length == 0 then error("no response from glab") else add end)
      | [.[] | select(.pipeline_id == $pipeline and (.status | IN("failed","canceled")) and (.allow_failure | not))
             | {name, status, description, target_url, author: .author.username, author_id: .author.id,
                bot: (.author.id | IN($bots[]))}]'
```

The API lists each CI job as a status too. Every status its default
listing returns for a pipeline counts towards that pipeline's result,
so the query keeps each failed one. `author` and `author_id` are the
`username` and `id` of the account that set a status, and `bot` marks
one whose `author.id` is one of `<bot-ids>`, as for a thread: anyone
who can set commit statuses chooses a status's name.

Take the first row that holds:

| The queries show | The cause | The pause |
|---|---|---|
| A failed or canceled job from either jobs query | A CI job failed. | Pause 9, naming each job with its `web_url`, and each trigger job's `downstream_pipeline` too. |
| `yaml_errors` set, or no failed status | The pipeline never started: the CI configuration is invalid. | Pause 9, with the lint result under **A pipeline that never started**. |
| A failed status with `bot: false` | A status from an account outside the review bots failed the pipeline. | Pause 9, naming each such status with its `description` and `target_url`. |
| Failed statuses, each with `bot: true` | A review bot's status failed the pipeline, and every CI job passed. | Pause 28, as **A review bot's failed status** sets out. |

**A review bot's failed status.** The pause block names each failed
status with its `author`, `description` and `target_url`. From the
table's last row it says that every CI job passed; from § Merge
readiness's check of the bots' statuses on the head it says which
pipeline each status is on (`pipeline_id`). It gives the human three
ways forward:

1. **Fix the finding.**
2. **Mark it as a false positive.**
3. **Merge over it.**

For the first two, hand the status and the human's choice to
`/codereview:fix` as one finding, push its commit, and return to
Stage 7; a false positive is its `.wiz` entry to write
([`../SKILL.md § Boundaries`](../SKILL.md#boundaries)). For the third,
record the approval as `SKILL.md § Loop state` sets out:

```markdown
- YYYY-MM-DD: Loop — merge over failed bot status approved by human: <status> by <bot>; … (<short-head>).
```

The line holds one `<status> by <bot>` pair for each failed status,
separated by `; `. A pair names a status when `<status>` is the
status's `name` and `<bot>` is the `gitlab.review_bots` username whose
ID from § Thread sweep is the status's `author.id`.

The approval covers the statuses its pairs name on two commits, which
the pause block names beside the third way: the head `<short-head>`,
and the commit that head's merge leaves on the target branch —
`merge_sha`, once `review_state` reads `MERGED` with a `head_sha` that
starts with `<short-head>`. On either commit, a failed status is
approved when one of the line's pairs names it, and the approval
covers a pipeline, which then counts as green, while the queries put
it in the table's last row and every failed status in it is approved.
Before the merge, any other head, row or status goes through the
table, or § Merge readiness's check of the bots' statuses, again; on
the merge commit, any other row or status fails § FINISHED
assertion 2.

Where `detailed_merge_status` reads `ci_must_pass`, the project
requires a passing pipeline and GitLab refuses the merge, so the block
gives the first two ways and names that setting.

**A pipeline that never started.** Lint the CI configuration at the
head commit for the whole error list and the jobs it would create:

<!-- scm-test: gitlab-ci-lint -->
```bash
set -o pipefail
glab api --hostname <host> "projects/<project>/ci/lint?content_ref=<sha>&dry_run=true&dry_run_ref=<source_branch>&include_jobs=true" \
  | jq '{valid, errors, warnings, jobs: [.jobs[]?.name]}'
```

The pause shows `yaml_errors` and `errors` as they are. GitLab stops at
the first logical error (a job in an undeclared stage, say), so fixing
one can reveal the next. `valid: true` with no `jobs` means the rules
excluded every job.

---

## Deploy gate (Stage 9)

A deploy triggered by the merge to `main` runs against the ship PR's
merge SHA. Two questions, in order.

### 1. Does this repo deploy at all?

**GitHub:**

```bash
gh api --hostname <gh-host> "repos/<owner>/<repo>/deployments" --jq 'length'
```

`0` → check for deploy-shaped check runs, since some stacks (Vercel,
Netlify, some GitHub Actions setups) report deploys that way:

```bash
gh api --hostname <gh-host> "repos/<owner>/<repo>/commits/<merge-sha>/check-runs" \
  --jq '[.check_runs[] | select(.name | test("deploy|vercel|netlify|release"; "i"))
        | {name, status, conclusion}]'
```

**GitLab:**

```bash
set -o pipefail
glab api --hostname <host> "projects/<project>/deployments?per_page=1" | jq 'length'
```

`0` → check the merge commit's statuses, where deploy jobs and external
services (Vercel, Netlify and similar) report:

```bash
set -o pipefail
glab api --paginate --hostname <host> "projects/<project>/repository/commits/<merge-sha>/statuses" \
  | jq -s '(if length == 0 then error("no response from glab") else add end) | [.[] | select(.name | test("deploy|vercel|netlify|release"; "i")) | {name, status}]'
```

Nothing in either → the repo has no deployments configured.

A matching check run or status is treated exactly like a deployment
below: success passes, a failure pauses, anything unfinished is polled.

### 2. Did it succeed?

**GitHub:**

```bash
gh api --hostname <gh-host> "repos/<owner>/<repo>/deployments?sha=<merge-sha>" --jq '.[0].id'
gh api --hostname <gh-host> "repos/<owner>/<repo>/deployments/<id>/statuses" --jq '.[0] | {state, environment_url}'
```

**GitLab** — the deployments API has no SHA filter, so read every
deployment updated since the merge and match the merge SHA. A merge's
deployments all start after it, so the bound drops none of them and
keeps the read short. `<merged-at>` is the `merged_at` that
`review_state` returned; `@uri` encodes it, since a `+hh:mm` offset
would otherwise reach GitLab as a space, and `updated_after` needs
`order_by=updated_at`. A merge can deploy to more than one
environment; each one's newest deployment counts — the highest `id`,
as a retried deploy job makes a new one:

<!-- scm-test: gitlab-deploy-status -->
```bash
set -eo pipefail
since=$(jq -rn --arg t '<merged-at>' '$t | @uri')
glab api --paginate --hostname <host> "projects/<project>/deployments?updated_after=$since&order_by=updated_at&per_page=100" \
  | jq -sc --arg sha '<merge-sha>' '(if length == 0 then error("no response from glab") else add end)
      | [.[] | select(.sha == $sha)] | group_by(.environment.name)
      | map(max_by(.id) | {environment: .environment.name, status,
                           environment_url: .environment.external_url})'
```

Every environment `success` → success; any failed one → pause; any
unfinished one → poll.

| GitHub `state` | GitLab `status` | Action |
|---|---|---|
| `success` | `success` | Record `Loop — deploy: success (<environment_url>).` and continue to Stage 10. |
| `failure`, `error` | `failed`, `canceled`, `skipped` | Pause. |
| `pending`, `queued`, `in_progress` | `created`, `running`, `blocked` | Poll at 60–90 seconds. Deploys are slower than CI; `blocked` waits for a manual approval. |
| no deployment for this SHA yet | no deployment for this SHA yet | Poll; after about 15 minutes in a repo that clearly deploys, Pause 20 (`SKILL.md § Pauses`). |

---

## FINISHED (Stage 15)

### The finished gate

Assert all four against the SCM host, never from memory of the run.
The probe for each follows the FINISHED block.

| # | Must be true |
|---|---|
| 1 | Ship PR squash-merged — `state: MERGED` with a merge SHA |
| 2 | Nothing open on the host — every PR or MR named by a `PR opened:` or `MR opened:` line in the Scope's Plans, rejected Plans included, reads `MERGED` or `CLOSED`; zero unresolved threads on the ship and bookkeeping PRs; every check on the merge commit green, or a failed bot status that the human's Pause 28 approval covers; every linked issue closed |
| 3 | Deploy successful, or `not configured`, shown as such |
| 4 | Close bookkeeping PR squash-merged — `state: MERGED` with a merge SHA |

A Scope whose shipped Plans are all artefact or action Plans has no
ship PR, deploy or bookkeeping PR. Assertions 1, 3 and 4 read `n/a`
with the deliverable types it shipped — `n/a (artefact)`,
`n/a (action)` or `n/a (artefact, action)`. Assertion 2 then checks
only that no PR or MR is left open, and reads `n/a` the same way when
no Plan in the Scope opened one.

An unmet assertion is Pause 27. On GitLab, a failed bot status that the
human has yet to approve (§ Failed pipeline) is Pause 28 instead: the MR is
merged, so it asks only whether the human accepts that status on the merge
commit, and the answer counts as the approval. When all four hold, follow
`docs/FRAMEWORK.md § Scope Worktrees → Removing shipped worktrees` for the
Scope, which makes the run's one `/repo:sync --remove` call, then print:

```
════════════════════════════════════════════════════════
  ✅  FINISHED — S-<scope-slug>
════════════════════════════════════════════════════════

  Ship PR       #<n> merged        <short-sha>
  GitHub        clean — 0 open threads, checks green
  Deploy        success <url>   |  not configured
  Close PR      #<m> merged        <short-sha>
  Scope         done — <n> plan(s) shipped
  Leads         closed <L-id>, <L-id>
                kept <L-id>, still promoted
                issue still open: <url> — <reason>. Once that is put right, run
                /spades:leads --sync <L-id> in an up-to-date <default branch>
  Worktrees     removed <branch> (was <short-sha>)
                kept <branch> — <reason>
                not a leftover: <path> — <why>
                to remove it: <what clears the reason>, then /spades:close <id>

  Nothing outstanding. This Scope is closed.
════════════════════════════════════════════════════════
```

The `Leads` lines give what became of each Lead the Scope came from, and are
left out when there was none. The `Worktrees` lines cover each branch removed
and each one left or kept, as that section's last step sets out. For a Scope
that its step 1 does not count as shipped, the one line is `kept — waits for
<what step 1 names>`. On GitLab the block reads `Ship MR` and `Close MR` with
`!<iid>` references, and `GitLab` in place of `GitHub`. Where assertion 2
counted approved bot statuses as green, the `GitLab` line ends `checks green
except <status> by <bot>; … (failed bot status you approved merging over)`.

### 1. Ship PR squash-merged

`review_state` on the ship PR reads `MERGED` with a merge SHA.

### 2. Nothing open on the host

**No PR or MR left open** — take the URL from every `PR opened:` and
`MR opened:` line in the Scope's Plans and read each distinct URL once
with `review_state`; Plans that shared a ship PR record the same URL.
`MERGED` and `CLOSED` pass. `OPEN` → not finished; the pause names the
PR or MR and the Plans that recorded it.

Then three things, on the ship PR and the bookkeeping PR where the
Scope opened them, as § The finished gate sets out:

**Zero unresolved review threads** — the § Thread sweep query on
each PR, counting every outstanding thread regardless of author.

**Every check green on the merge commit.** A check still running is
pending, not failed.

GitHub:

<!-- scm-test: github-finished-checks -->
```bash
gh api --hostname <gh-host> "repos/<owner>/<repo>/commits/<merge-sha>/check-runs" \
  --jq '{ pending: ([.check_runs[] | select(.status != "completed")] | length),
          failed:  ([.check_runs[] | select(.status == "completed"
                    and .conclusion != "success"
                    and .conclusion != "neutral"
                    and .conclusion != "skipped")] | length) }'
```

GitLab — the merge commit's pipelines, plus the statuses external
services set on it. `<bot-ids>` is the bot-ID array from § Thread
sweep, and `<approved-statuses>` is a JSON array holding
`[<bot-id>, "<status>"]` for each pair in every approval line, in the
Scope's Plans or printed in this run, that covers this merge commit
(§ Failed pipeline), with `<bot-id>` as the ID § Thread sweep looked up for the pair's `<bot>`;
`[]` when no line covers it:

<!-- scm-test: gitlab-finished-checks -->
```bash
set -eo pipefail
glab api --paginate --hostname <host> "projects/<project>/pipelines?sha=<merge-sha>&ref=<default-branch>" \
  | jq -s '(if length == 0 then error("no response from glab") else add end)
        | [.[] | select(.source != "external")] | [max_by(.id) // empty]
        | { id: .[0].id,
          pending: ([.[] | select(.status | IN("created","waiting_for_resource","preparing",
                      "waiting_for_callback","pending","running","scheduled","canceling"))] | length),
          failed:  ([.[] | select(.status | IN("failed","canceled"))] | length) }'
glab api --paginate --hostname <host> "projects/<project>/repository/commits/<merge-sha>/statuses?all=true" \
  | jq -sc --argjson bots '<bot-ids>' --argjson approved '<approved-statuses>' '(if length == 0 then error("no response from glab") else add end)
      | [([.[] | select(.author.id | IN($bots[]))] | group_by([.author.id, .name])[] | max_by([.pipeline_id, .id])),
         (group_by([.pipeline_id, .name])[] | max_by(.id) | select(.author.id | IN($bots[]) | not))] as $current
      | [$current[] | select((.status | IN("failed","canceled")) and (.allow_failure | not))
             | {name, author: .author.username,
                approved: ((.author.id | IN($bots[])) and ([.author.id, .name] | IN($approved[])))}] as $failed
      | { pending:  [$current[] | select(.status | IN("created","waiting_for_resource","preparing","pending","running","scheduled")) | .name],
          failed:   [$failed[] | select(.approved | not) | {name, author}],
          approved: [$failed[] | select(.approved) | {name, author}] }'
```

The pipelines are the default branch's on the merge commit; when GitLab
merged without a new commit, older MR pipelines on the same SHA don't
count. Of those, the newest — the highest `id` — decides, as it does
for GitLab's own commit status: running a pipeline again on the same
commit makes a new one, which replaces the one before it. A pipeline
reading `success`, `skipped` or `manual` is green. For one counted
under `failed`, § Failed pipeline's queries, run with `id` as
`<pipeline-id>` and `<merge-sha>` as `<sha>`, show whether the
approval covers it.

The second command reads every status on the merge commit
(`all=true`) and sorts the current ones. A listed bot's current
status of a name is that bot's newest, as § Merge readiness defines
it for the head. Any other account's is the newest of its name on
its pipeline — the highest `id`, whoever set the others, which
GitLab has retired — so a retried CI job is read by its last run.
A status under `failed` counts as failed, a name under `pending` as
pending, and a status under `approved` — approved as § Failed
pipeline defines — as green.

- A pipeline counted under `failed` that the approval does not cover,
  `failed > 0` on GitHub, or a status under `failed` → not finished;
  pause with the failing checks.
- `pending > 0`, or a status under `pending` → not yet knowable; poll at
  60–90 seconds. Post-merge
  runs on `main` routinely trail the merge by a minute or two.
- Neither → green.

Statuses under `approved` are shown as approved with the result: in
the FINISHED block (§ The finished gate), and beside the failing
checks in a pause. A status under `failed` or
`approved` is shown as its `name` by its `author`.

**Every linked issue closed.**

GitHub — `gh pr view --json` has no field for this, so use GraphQL:

```bash
gh api graphql --hostname <gh-host> -f query='
  query($owner:String!,$repo:String!,$pr:Int!){
    repository(owner:$owner,name:$repo){ pullRequest(number:$pr){
      closingIssuesReferences(first:20){ nodes{ number state } } } }
  }' -F owner=<owner> -F repo=<repo> -F pr=<n>
```

A node with `state: OPEN` → not finished; the PR claimed to close an
issue and didn't.

GitLab:

```bash
set -eo pipefail
glab api --paginate --hostname <host> "projects/<project>/merge_requests/<iid>/closes_issues" \
  | jq -s '(if length == 0 then error("no response from glab") else add end) | [.[] | select(.state == "opened") | .iid]'
glab api --hostname <host> "projects/<project>" | jq '.autoclose_referenced_issues'
```

A non-empty list → not finished. GitLab closes linked issues only when
the MR merges into the default branch, and only while the project's
*Auto-close referenced issues on default branch* setting is on: when
the second query reads `false`, the pause names that setting.

### 3. Deploy successful, or not configured

Re-read the `Loop — deploy:` marker from Stage 9. `success` and `not
configured` both pass.

### 4. Close bookkeeping PR squash-merged

The assertion-1 probe against the bookkeeping PR. A run that did not open it
finds it with `find_review` on the last entry of the Scope's
`bookkeeping_branches:`, taking the name as step 2 of
`docs/FRAMEWORK.md § Scope Worktrees → Removing shipped worktrees` does.
