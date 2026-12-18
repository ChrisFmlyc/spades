# Merge — squash-merging a PR on the head that was checked

`/spades:loop` Stage 8 runs all four steps against the ship PR; Stage
13 runs steps 1, 3 and 4 against the bookkeeping PR. Pause numbers are
those of [`../SKILL.md § Pauses`](../SKILL.md#pauses).

## Contents

- Stage 8 — what the merge guarantees, and reading the PR
- 1. Current with the base — the forward merge and its cap
- 2. Post-evaluation re-check (ship PR) — re-running rows for paths
  changed after evaluation
- 3. Merge assertions — GitHub's, and zero unresolved threads on both
  hosts
- 4. Merge — the squash-merge pinned to the checked head

---

## Stage 8 — Squash-merge the ship PR

The merge lands the exact head that was checked, and that head
contains the default branch as fetched seconds before the merge
(step 4). Branch protection that requires an up-to-date branch also
covers those seconds; without it, GitHub — and GitLab, unless the
project's merge method is fast-forward — squashes onto any base
commit that lands in that gap, a combination no check ran on. Run the
four steps in order from the PR's worktree. A command that exits
non-zero is a failed step, and a failed step is Pause 9 unless the
step names another outcome.

Read the PR first. `<headRefOid>` and `<base>` below are, on GitLab,
the MR's `sha` and `target_branch`. The repository placeholders —
`<gh-repo>`, `<gh-host>`, `<owner>` and `<repo>` on GitHub,
`<repo-url>` on GitLab — name the configured repository as
`docs/FRAMEWORK.md § SCM Drivers` sets out:

```bash
gh pr view <n> -R <gh-repo> --json state,baseRefName,headRefOid,mergeable,mergeStateStatus,statusCheckRollup
glab mr view <iid> -R <repo-url> --output json
```

### 1. Current with the base

```bash
git fetch <remote> <base> &&
git rev-list --count <headRefOid>..<remote>/<base>
```

It prints how many base commits the PR head lacks. `0` means the PR
head contains the current base; go to step 2. A higher count means the
base has commits the PR's checks never ran with, and the PR takes a
forward merge.

A merge of the base is a two-parent merge whose second parent is
reachable from `<remote>/<base>`. The PR's forward merges so far are
the merges of the base on its branch's first-parent line since it left
the base. Count them from git, which gives the same count in any
checkout of the PR:

```bash
set -o pipefail
n=$(git rev-list --first-parent --merges --parents <remote>/<base>..<headRefOid> |
while read -r commit first second others; do
  [ -z "$others" ] || continue
  git merge-base --is-ancestor "$second" <remote>/<base>
  case $? in 0) echo "$commit" ;; 1) ;; *) exit 1 ;; esac
done | wc -l) && echo $n
```

Below two, the loop runs the forward merge on its own. At two or more,
it runs the merge once the human approves it, which is Pause 19; on
approval, append `Loop — forward merge approved by human.` and run the
merge. An approval covers one merge, in the session it was given in; a
run resumed in a new session asks again.

To forward-merge, confirm the worktree's `HEAD` is `headRefOid`, merge
the base through `/repo:branch` with `git merge --no-edit
<remote>/<base>`, push the branch, and append `Loop — base merged into
PR: …`. Then wait for the checks, run Stage 7's sweep for reviews of the
new head, and restart Stage 8. A merge that stops on conflicts is
aborted with `git merge --abort`, and the pause names the conflicting
paths for the human to resolve.

A `mergeStateStatus` of `BEHIND` on GitHub (reported where branch
protection requires an up-to-date branch), or a `detailed_merge_status`
of `need_rebase` on GitLab, is the same condition; the git check also
catches it in repos without that rule. The forward merge also satisfies
a GitLab project that merges by fast-forward, because the branch then
contains the base. A rejected push follows `docs/FRAMEWORK.md § SCM
Drivers → Pushing`: pause with the remote's message.

### 2. Post-evaluation re-check (ship PR)

Each participating Plan's latest `Evaluation — verdict: PASS` line
records the revision its rows ran against. List the paths the PR
branch changed after it, one first-parent commit at a time. A merge
of the base (step 1) contributes only the paths where its committed
result differs from git's own merge, which are its conflict
resolutions; the base's own changes stay out. Every other commit,
including a merge of any other branch, contributes every path it
changes against its first parent:

```bash
set -o pipefail
paths=$(git merge-base --is-ancestor <evaluated-sha> <headRefOid> &&
git log --first-parent --format='%H %P' <evaluated-sha>..<headRefOid> |
while read -r commit first second others; do
  if [ -n "$second" ] && [ -z "$others" ] &&
     git merge-base --is-ancestor "$second" <remote>/<base>; then
    git show --remerge-diff --no-renames --format= --name-only "$commit"
  else
    git diff --no-renames --name-only "$first" "$commit"
  fi || exit
done | sort -u) && printf '%s\n' "$paths"
```

The command exits non-zero, printing no list, when the evaluated
revision is missing from the checkout, when it is not an ancestor of
`headRefOid` (a force-push replaced it), or when any git command in it
fails.

Set aside paths under the SPADES root's `.spades/`; those are the
run's records. The repository's `.wiz`, Wiz's exceptions file, changes
no code and re-runs no AI row; it counts towards `QH` alone. The rest
are code changes made after evaluation, usually `/codereview:fix`
commits and conflict resolutions. Re-run, against `headRefOid`, every
AI verification row whose method covers one of those paths: a test,
lint or build command over code that contains it, or an inspection
that names it. Append the `Loop — post-evaluation re-check` line with
the rows and results, or `no code changes`.

- **Every re-run row passes** → step 3.
- **A row fails** → a rework on the open PR. Hand the row, its
  method, its output and the commits that touched its paths to
  `/codereview:fix` as one finding, append `Loop — rework <n>/2 after
  post-evaluation re-check: …`, push, and return to Stage 7. These
  reworks share the PARTIAL count, so the third is Pause 6.
- **A Human row covers a changed path** → the human re-runs it, and
  the loop appends `Loop — human re-check …` with their result. `QH`
  covers every changed path that `REVIEW.md § Human Sign-off` lists.
  A result recorded at `headRefOid` is that row's re-run: a pass
  counts with the passing rows and a fail is a rework as above.
  Without one, it is Pause 23.

Without a complete list — a verdict line that records no revision, or
a command that exits non-zero — step 2 counts every path the PR
changed as changed after evaluation: re-run every AI row against
`headRefOid`, and treat every Human row as covering a changed path,
its Pause 23 naming the PR's commits
(`git log --first-parent --no-merges --oneline
<remote>/<base>..<headRefOid>`).

### 3. Merge assertions

**GitLab** — every assertion under § Merge readiness, which the
Stage 8 pointer in `SKILL.md` names, then zero unresolved threads, as
below.

**GitHub:**

- `state == "OPEN"`.
- `mergeable == "MERGEABLE"` — re-poll `UNKNOWN`, pause on
  `CONFLICTING`.
- No required check `FAILURE` / `ERROR` / `TIMED_OUT` / `CANCELLED`;
  wait while any is `PENDING`.
- `mergeStateStatus` is `CLEAN`, `HAS_HOOKS` or `UNSTABLE` (only
  non-required checks failing). `BEHIND` returns to step 1; `UNKNOWN`
  re-polls; `BLOCKED` pauses naming the unmet branch-protection
  requirement; `DIRTY` pauses with the conflicts; `DRAFT` pauses for
  the human to mark the PR ready.
- No **human** reviewer's latest review requests changes. Reviewers
  are told apart by account type, since bot logins carry no fixed
  suffix in every API:

  <!-- scm-test: github-human-changes-requested -->
  ```bash
  reviews=$(gh api --paginate --hostname <gh-host> "repos/<owner>/<repo>/pulls/<n>/reviews?per_page=100" \
    --jq '.[] | select(.user.type != "Bot")
          | select(.state == "APPROVED" or .state == "CHANGES_REQUESTED"
                   or .state == "DISMISSED")
          | "\(.user.login) \(.state)"') &&
  awk '{ last[$(1)] = $(2) }
       END { for (u in last) n += last[u] == "CHANGES_REQUESTED"; print n + 0 }' <<<"$reviews"
  ```

  `--paginate` reads every page of reviews and `--jq` runs once per
  page, so `reviews` holds one line per review in submission order.
  `awk` keeps each reviewer's last state across all pages and prints
  the count only once every page has been read.
  The PR-level `reviewDecision` mixes bots and humans and lags the
  thread sweep, so the per-reviewer query is the signal.

**Both hosts** — zero unresolved threads: re-run Stage 7's final
sweep; a bot can post between sweep and merge.

### 4. Merge

Re-run step 1's command, and merge as soon as it prints `0`:

<!-- scm-test: github-merge -->
```bash
gh pr merge <n> -R <gh-repo> --squash --match-head-commit <headRefOid> || {
  rc=$?
  now=$(gh pr view <n> -R <gh-repo> --json headRefOid --jq .headRefOid) &&
    [ "$now" != <headRefOid> ] && echo "head moved: $now"
  exit "$rc"
}
```

<!-- scm-test: gitlab-merge -->
```bash
glab mr merge <iid> -R <repo-url> --squash --auto-merge=false --sha <headRefOid> --yes || {
  rc=$?
  now=$(glab mr view <iid> -R <repo-url> --output json | jq -er .sha) &&
    [ "$now" != <headRefOid> ] && echo "head moved: $now"
  exit "$rc"
}
```

A higher count means the base moved after step 1 ran; return to
step 1. A refused merge exits non-zero. When it prints
`head moved: <sha>`, the head moved after these checks (GitLab
answers 409); restart Stage 8. On GitLab, `merge_review` in
`docs/FRAMEWORK.md § SCM Drivers` covers a merge train and the other
refusals. If branch protection or a GitLab merge
check blocks the merge, pause and report the blocking rule. Confirm
the merge as `docs/FRAMEWORK.md § SCM Drivers → Review-request
operations` sets out, then capture the merge SHA and append the marker.
