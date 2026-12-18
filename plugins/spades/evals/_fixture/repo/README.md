# greeter

A two-script demo project. The SPADES eval cases run in a copy of it.

- `src/greet.sh <name> [lang]` prints a greeting. `lang` is `en` (the
  default) or `fr`.
- `src/session.sh <issued-at> [now]` exits 0 while a session token
  issued at that Unix time is still valid.
- `test/greet.test.sh` runs the checks.
