---
last_reviewed: 2026-12-18
---

# Patterns

## Code Organisation

- **One script per command.** Each command is a script under `src/`.

## Error Handling

- **Fail with a message.** A script prints the reason on stderr and
  exits non-zero.

## Testing

- **One test script.** `test/greet.test.sh` holds every check and
  stops at the first failure.

## Naming

- **Lower-case script names.** A script is named for its command.

## Verification

- **Test.** `test/greet.test.sh --all-languages` — prints one `ok`
  line per check and exits 0.
- **Exercise.** Run `src/greet.sh <name> <language>` — prints the
  greeting in that language.
