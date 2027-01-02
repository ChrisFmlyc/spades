# Connecting the review bot

A review bot keeps two things in a configuration file of its own in the
repository: the rules it reviews against, and which pull or merge
requests it reviews without being asked. This flow brings the file of
the project's review bot in line with two rules:

| Rule | Why |
|---|---|
| The bot reads `REVIEW.md`. | `REVIEW.md` decides which findings matter, for every reviewer. |
| The bot reviews requests into the default branch, and no others. | A change is reviewed once, on the request that takes it into the default branch. Where work reaches that branch through another, such as `staging`, a request into `staging` gets no bot review, and the request from `staging` into the default branch gets one. `/codereview:loop` works the same requests. |

## Contents

- Which bot
- Asking
- CodeRabbit
- Greptile
- Brief lines

## Which bot

The bot is the one `review_tool:` names in `.spades/config`. Where the
config has no such field, it is the bot whose file the repository
holds, or the one the human says reviews it. SPADES writes the file of
that one bot. With `review_tool: none` the project has no review bot,
and this flow asks nothing and writes nothing.

| `review_tool:` | Its file |
|---|---|
| `coderabbit` | The first that exists of `.coderabbit.yaml`, `.coderabbit.yml` and `.coderabbit.config.ts`. CodeRabbit reads that one alone. |
| `greptile` | `.greptile/config.json` and `.greptile/files.json` at the repository root. A root `greptile.json` serves a repository that has no `.greptile/` folder. |
| `duo`, `other` | Kept in the bot's own settings. Write nothing, and give the human the two rules to set there. |

## Asking

Each question names the bot, as these do for CodeRabbit.

**The bot has no file** → show the full content of each file that
creating writes, then ask: **Create CodeRabbit's configuration**
*(Recommended)* / **Leave CodeRabbit without one**. CLI mode writes the
content in a code block to `.spades/.tmp/review-bot.md` and shows that
file in the CLI review pane; HTML mode puts it in the message directly
above the question.

**The bot has a file** → ask about each rule the file falls short of:

- `REVIEW.md` is not listed → **Add REVIEW.md to CodeRabbit's rules**
  *(Recommended)* / **Leave CodeRabbit's rules as they are**.
- The file has the bot review requests into a branch other than the
  default one → name those branches, then ask: **Review requests into
  the default branch only** *(Recommended)* / **Keep reviewing those
  branches**.
- The file has the bot skip requests into the default branch → name the
  setting that does it, then ask: **Review requests into the default
  branch** *(Recommended)* / **Keep skipping the default branch**. Ask
  this whatever other branches the file reviews, since a file that
  lists the default branch alone can still skip it.

Ask in that order, and ask each question about the file as the changes
before it leave it. After the last change, check the file against both
rules once more: taking out a setting that skipped the default branch
can leave the file reviewing branches it did not review before, and
for those the second question is asked again.

Each change follows a yes to its own question. A change to an existing
file touches the keys its rule names and keeps every other key and
value as it is, the review profile included. The change lands in the
same commit as `REVIEW.md`.

A bot most often reads its file from the branch a request comes from,
so a branch cut before the change can keep the old rule until it takes
the change in. Where the bot's settings name another branch as the
source, the rule changes when that branch has the change. After a change
to which branches are reviewed, tell the human that open work can still
get the old reviews, and which of the two ends them is theirs to check.

## CodeRabbit

CodeRabbit reads `AGENTS.md`, `CLAUDE.md` and `REVIEW.md` as code
guidelines by default, and further files through the code guidelines
list in its file. The list names `REVIEW.md`, so the first rule holds
whatever CodeRabbit's defaults are.
It reviews requests into the default branch whatever the file says, and
`reviews.auto_review.base_branches` adds requests into other branches.

Creating writes `.coderabbit.yaml` in the schema version CodeRabbit
reads for the repository, and the message that shows the content names
that version and what decided it:

| Repository | Version |
|---|---|
| Its remote is on `github.com`, CodeRabbit's hosted service reviews it, and its file serves this repository alone | 3 |
| Every other: a GitHub Enterprise Server or GitLab host, a CodeRabbit the human says they host themselves, or the organisation's central CodeRabbit configuration repository, whose file other repositories inherit | 2 |

Version 3, with exactly this content:

```yaml
version: 3
inheritance: true
reviews:
  behavior:
    profile: chill
    code_guidelines:
      filePatterns:
        - "REVIEW.md"
  auto_review:
    enabled: true
    incremental_review: true
```

Version 2, with exactly this content:

```yaml
inheritance: true
reviews:
  profile: chill
  auto_review:
    enabled: true
    auto_incremental_review: true
knowledge_base:
  code_guidelines:
    filePatterns:
      - "REVIEW.md"
```

- `inheritance: true` keeps the settings the repository takes from
  CodeRabbit's own settings pages, which a file without it replaces.
- The profile of a file this flow creates is always `chill`:
  `REVIEW.md` decides which findings matter.
- After the first review of a request, a later one covers only the new
  commits.
- Version 3 has no poem, sequence diagrams, review effort estimate or
  linked-issue assessment in CodeRabbit's summary. Say so above the
  question when the file to create is version 3.

In a file that exists:

- **A file that sets only `remote_config`** → leave it as it is, and
  ask the human to apply both rules in the file it points to.
- **Adding `REVIEW.md`** → add it to the list the file's schema version
  uses: `reviews.behavior.code_guidelines.filePatterns` with
  `version: 3`, `knowledge_base.code_guidelines.filePatterns` with
  `version: 2` or no `version`. Where the file has `enabled: false`
  beside that list, tell the human that `REVIEW.md` takes effect once
  they turn code guidelines on.
- **Reviewing the default branch only** → remove the `base_branches`
  key from the file's automatic review settings.

With `inheritance: true`, CodeRabbit adds to the file's base branches
those of every configuration the file inherits from: a central
configuration repository, and CodeRabbit's settings pages for the
repository and the organisation. Only their source changes them.
Whenever the bot's file has `inheritance: true`, whether this flow
created it, changed it or found it in line, tell the human to check
each of those sources for base branches. A source can serve other
repositories too, so where one lists base branches the human chooses:
clear them at the source, for every repository it serves, or take
`inheritance: true` out of this file, which also drops every other
setting the file inherits.

## Greptile

Greptile reviews requests into every branch unless `includeBranches`
lists the branches to review, and it reviews a request once, when it
opens, unless `autoReview` adds pushes.

Creating writes two files. `.greptile/config.json`, with the
repository's default branch by name in place of `<default-branch>`:

```json
{
  "includeBranches": ["<default-branch>"],
  "autoReview": ["open", "push"]
}
```

`.greptile/files.json`, whose paths start at the folder that holds
`.greptile/`:

```json
{
  "files": [
    {
      "path": "REVIEW.md",
      "description": "The rules for reviewing a change to this repository: what blocks a merge, what is a nit, and what to skip."
    }
  ]
}
```

`"push"` has Greptile review each push that adds commits, which
`/codereview:loop` waits for.

A request into a branch is reviewed when the branch matches an entry of
`includeBranches`, or when that list is absent or empty, and matches no
entry of `excludeBranches`. Entries are globs matched without regard to
case: `*` stands for any characters up to a `/`, `**` for any characters
at all, `?` for one character, and braces hold alternatives. So `m*`,
`MAIN` and `{main,release}` all match `main`, and `*` does not match
`release/main`. Read both lists by those rules to find the branches a
file reviews and whether it skips the default one.

A list the file leaves out takes the value set in Greptile's dashboard,
which this flow cannot read. Whenever the bot's file leaves out
`includeBranches` or `excludeBranches`, as a created file leaves out
`excludeBranches`, tell the human to check the dashboard's branch
filters for that list.

Some repositories have no entry that matches the default branch alone:
its name holds `*`, `?`, `{` or `}`, or another branch has the same name
in a different case. There, tell the human the branch rule cannot be
applied to this repository. Leave the branch lists of a file that exists
as they are, and create no file where the bot has none, since a created
file without `includeBranches` reviews requests into every branch.

In files that exist, each answer changes one thing:

| Answer | A `.greptile/` folder | A root `greptile.json` and no `.greptile/` folder |
|---|---|---|
| Add `REVIEW.md` | Add the `REVIEW.md` entry to `files` in `.greptile/files.json`, creating that file where the folder has none. | Add the same entry to `customContext.files`. |
| Review the default branch only | Set `includeBranches` in `.greptile/config.json` to the default branch alone. | Set `includeBranches` to the default branch alone. |
| Review the default branch | In `.greptile/config.json`, add the default branch by name to an `includeBranches` that has entries and none that matches it, and take each entry that matches it out of `excludeBranches`. Leave the other entries of both lists as they are. | Change both lists the same way. |

The question about a skipped default branch names each entry it would
take out. Where one is a pattern, say before asking that taking it out
also ends the skip for every other branch it matches.

## Brief lines

One line for each file this flow created or changed, and one for a file
the human left skipping the default branch, in the skill's brief:

```
✓ .coderabbit.yaml created: chill, reviews requests into the default branch only, lists REVIEW.md as a code guideline
✓ .greptile/ created: reviews requests into the default branch only, lists REVIEW.md as context
✓ <file>: REVIEW.md added to <bot>'s rules
✓ <file>: reviews requests into the default branch only (<branches> removed)
✓ <file>: reviews requests into the default branch (<entries> taken out of <setting>)
! <file>: still skips requests into the default branch (<setting> kept)
```

While a file skips the default branch, no line says it reviews requests
into that branch: the fourth line then reads `✓ <file>: <branches>
removed`, and the last line follows it.
