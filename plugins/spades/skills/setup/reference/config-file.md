# `.spades/config` — the file Step 10 writes

`/spades:setup` Step 10 writes this file from the choices made in Steps
1 to 7. `docs/FRAMEWORK.md § .spades/config schema` defines each key.

---

## Step 10 — Write `.spades/config`

```yaml
backend: linear            # or: local
project: <project-slug>
review_format: html        # or: cli
scm: github                # or: gitlab, local-git
review_tool: coderabbit    # or: greptile, duo, other, none
security_tool: wiz         # or: other, none
leads: on                  # or: off — a kill switch; Leads mirror to Linear per backend: and to GitHub or GitLab issues per scm:
agent_instructions:        # Step 7's list, one double-quoted string per instruction; the key is absent when Step 7 returns none
  - "<instruction>"
linear:                    # backend: linear
  team_id: <uuid>
  project_id: <uuid>
github:                    # scm: github
  remote: origin
gitlab:                    # scm: gitlab
  remote: origin
  host: gitlab.com          # the remote's host
  project: acme/app         # the project path on that host
  review_bots:              # the list Step 5 returns; [] when it has no entry
    - username: acme-coderabbit
      kind: coderabbit      # or: greptile, duo, generic
    - username: acme-wiz
      kind: wiz             # or: generic
```

With `backend: linear`, `project:`, `linear.team_id` and
`linear.project_id` are written together, once the project's Linear
binding is in place: the active project, its Linear Project, and a
team that Linear Project is on. `team_id` stands alone only in a
config with no `project_id`.

An existing project is written here when it is ready: with `backend:
local`, its slug; with `backend: linear`, a record with a
`linear_project_id`, as its slug, the recorded `team_id` and the
recorded `project_id`. Step 11 writes a new project
(`create_new_project`) once it exists and, with `backend: linear`, an
existing record without `linear_project_id` once it is bound. Until
then a **fresh install** and a **switch to `backend: linear`** write
`project:` unset (and, for Linear, Step 1's `team_id` alone), and any
other **re-run** keeps the existing `project:`, `linear.team_id` and
`linear.project_id`, writing Step 1's `team_id` only when there is no
`project_id` to keep.
