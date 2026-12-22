---
last_reviewed: 2026-12-22
---

# Review Rules

How a change to this repository is reviewed — by the SPADES diff
review, by review bots, and by people.

## Important

- **Missed outcome.** A change that leaves out part of what its Plan, work item or request asks for, or alters something it says stays the same.
- **Correctness.** A wrong result, crash, lost or corrupted data, race, or unhandled failure path the change introduces.
- **Docs and config that lie.** Documentation, configuration, or prompts that contradict what the code does, or route something to the wrong place.
- **Security.** Injection, exposed secrets, missing authorisation, or unvalidated input crossing a trust boundary.
- **Broken contracts.** A change that breaks a documented interface, schema, command, or file format that others rely on.

## Nits

- **Five at most.** Report up to five nits per review, strongest first.
- **Never blocking.** A nit never holds up a merge.
- **Tooling owns style.** Formatting and style a formatter or linter enforces are not reported.

## Skip

- **Generated and vendored files.** Lockfiles, build output, vendored dependencies, and generated code.
- **SPADES records.** The `.spades/` audit records and their HTML renders.

## Writing Findings

- **Cite file and line.** Every finding names the file and line of its evidence: a line of code, a line the diff removes, or, for a deliverable the change never creates, the line of the Plan or work item that names it, or that record's issue identifier when it lives in an issue tracker. An earlier finding with no current line keeps the place it was first reported.
- **Show the proof.** Every finding says how to see the failure: a test that fails as it stands, the lines to read in order with the input that reaches the failure, a command to run, or the line of the record or rule the change falls short of.
- **Unconfirmed apart.** A suspected defect with no place or no proof is reported as unconfirmed, with where the reviewer looked. It never blocks the change.
- **Summary first.** A review opens with its count by severity, or states "No issues found."
- **Name the class.** Each finding names its bug class and lists every instance, so one fix covers them all.
- **Label pre-existing.** A defect that exists without the change is labelled pre-existing and never blocks the change. A defect the change causes is introduced, including one that surfaces in unchanged code such as a caller.

## Re-review

- **New commits only.** After the first round, a review covers only the commits since the last review.
- **Checked before it is acted on.** Whoever answers a finding, from a person or a bot, first reads the lines it cites and checks whether they show the problem.
- **Every Important finding gets an answer.** Fixed, with the commit; contested, with evidence the reviewer can read; escalated to a person; or pre-existing, with where it is tracked.
- **No repeats.** An earlier finding is not reported again once a review verifies its fix or accepts the evidence against it, or a person resolves it.
- **Open Important findings stay.** An earlier Important finding, answered or not, stays in the result as Important until a review settles it or a person resolves it.
- **Rethink after three rounds.** When Important findings remain after three rounds, the reviewer recommends reconsidering the approach rather than another patch.

## Human Sign-off

- **CI and release.** `.github/workflows/` and release or deploy configuration.
- **Access control.** Authentication, authorisation, and permission code.
- **Secrets.** Code and configuration that store, load, or rotate credentials.
- **Scanner exceptions.** `.wiz` and any other file that marks a security scanner's finding as a false positive or an accepted risk.

## Project Checks

<!-- List the checks specific to this project that a reviewer makes
     on every change, each with its reason. Then list the changes that
     need a closer look, such as a migration, each with its reason. -->
