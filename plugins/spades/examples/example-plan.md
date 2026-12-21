---
id: P-add-healthz-endpoint-7QkP
id_suffix: 7QkP
scope: S-add-healthz-endpoint
title: "Add /healthz endpoint"
depends_on: []
status: draft
delivery: undecided
deliverable_type: code
created: 2026-05-29
updated: 2026-05-29
---

# Add /healthz endpoint

## Technical Approach

One new route answers the load balancer from the service's own state and
its database pool. The Scope fixes the path, the responses and the
router, and the ping risk below fixes the timeout; the rest is
delivery's to choose.

## Risks & Assumptions

- Assumption: DB pool `ping()` returns well within 50ms under normal
  load. If not, criterion 4 fails.
- Risk: a slow `ping()` could cascade across many health-check probes.
  Mitigation: a 100ms timeout on the ping call.

## Tasks

### Task 1: Answer health checks
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** none
- **Description:** `GET /healthz` tells the load balancer whether the
  service can take traffic. Every existing route behaves as before.
- **Approach:** The existing router and middleware stack (Scope,
  Architectural Constraints). The pool's `ping()` with a 100ms timeout
  (Risks & Assumptions).
- **Tests:** An integration test against the running service: 200 with
  the body in criterion 2, and 503 with the database disconnected. A
  unit test with a mocked pool: 503 when `ping()` takes over 100ms. The
  existing route tests pass.

### Task 2: Meet the latency figure
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** Task 1
- **Description:** The endpoint answers in under 50ms p99 under normal
  load, with the responses Task 1 tests unchanged.
- **Approach:** Open.
- **Tests:** A load check that fails at 50ms p99 or more; its figure is
  recorded.

### Task 3: Document the endpoint
- **Posture:** straight-through (docs-only)
- **Effort:** brief
- **Depends on:** Task 1
- **Description:** An operator finds the endpoint, its responses and a
  command to call it in the README and the ops runbook.
- **Approach:** Open.
- **Tests:** The command, copied from each document, returns the
  response that document shows.

## Delivery Sequence

1. Task 1 (no deps)
2. Tasks 2 and 3 (parallel, both depend on Task 1)

## Testing & Verification

The full suite passes once after the last task. Shipped means the load
balancer's check gets 200 from a healthy service and 503 when its
database is down. No task is a hard case.

## Audit Trail

<!-- Auto-appended by the SPADES skills. Do not edit by hand. -->
