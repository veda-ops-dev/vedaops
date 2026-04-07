# VedaOps Hammer Gates

## Purpose

This document defines the hammer philosophy and phase-gate model for VedaOps.

Hammer is not a cosmetic test suite.
Hammer is the integrity gate that verifies the system is structurally safe.

A phase is not complete because code runs.
A phase is complete when the relevant hammer gate passes.

---

## 1. What Hammer Is

Hammer is the system-level verification layer that tests:

- allowed behavior
- forbidden behavior
- boundary enforcement
- DB integrity enforcement
- lifecycle transition correctness
- rollback and atomicity claims
- deterministic behavior where required

Hammer is designed to stress the system, not flatter it.

---

## 2. What Hammer Is Not

Hammer is not:

- just unit tests
- just integration tests
- just endpoint smoke tests
- just happy-path verification
- just “did the service boot”

Those may exist separately.
Hammer is the gate that asks:
> can this system be trusted not to break its own rules?

---

## 3. Core Hammer Philosophy

### 3.1 Negative testing is required

Hammer must not only prove that valid operations work.
Hammer must prove that invalid operations fail.

### 3.2 DB claims must be tested, not assumed

If we claim constraints or atomicity, hammer must prove it.

### 3.3 Boundary violations are first-class hammer targets

Hammer must verify no cross-system truth leakage.

### 3.4 Hammer is a release/phase gate

If the phase gate fails, the phase is not done.

---

## 4. Hammer Categories

### 4.1 Integrity hammer

Tests:
- uniqueness rules
- required fields
- foreign-key / reference safety
- forbidden duplication
- invalid enum/state values

### 4.2 Boundary hammer

Tests:
- cross-system truth leakage attempts
- forbidden cross-context access
- invalid ownership assumptions
- scope contamination

### 4.3 Lifecycle hammer

Tests:
- valid transitions succeed
- invalid transitions fail
- terminal states behave correctly
- derived state rules are consistent

### 4.4 Transaction hammer

Tests:
- multi-write atomicity
- rollback correctness
- state+activity/event atomicity
- partial write prevention

### 4.5 Determinism hammer

Tests:
- stable ordering
- stable validation behavior
- reproducible output for same state/input where required

### 4.6 Surface hammer

Tests:
- documented seams behave as documented
- invalid surface usage fails cleanly
- endpoint contract discipline is upheld

---

## 5. Phase Gate Model

## Gate 0 — Environment Ready
This gate applies before implementation phases begin.

### Verifies
- required toolchain installed
- local DB environment cleaned and standardized
- canonical local DB set exists
- desktop/runtime prerequisites are installed
- local run scripts can execute

### Outcome
Machine is ready for VedaOps development.

---

## Gate 1 — Shared Foundation Ready
Applies to the shared contracts and data-layer foundation.

### Verifies
- migrations/bootstrap succeed
- base persistence works
- core ID/reference rules work
- activity-trail base writing works where applicable
- invalid basic writes fail correctly

### Outcome
The system has a usable implementation spine.

---

## Gate 2 — MVP Slice Ready
Applies to the first vertical slice:

- Project V creates `handoff`
- V Forge receives/confirms it
- V Forge creates `task`
- V Forge emits `execution_return`
- Project V receives/processes it
- activity trail is produced through the slice

### Verifies
- valid handoff lifecycle path works
- invalid handoff path fails
- task creation respects bounded scope
- execution_return respects contract and boundary
- Project V regains control cleanly on return
- required activity-trail records are produced
- state+activity writes are atomic
- invalid cross-scope or cross-system operations fail

### Outcome
The first real VedaOps slice is operational and trustworthy.

---

## Gate 3 — Project V Core Planning Ready
Applies when Project V core records deepen.

### Verifies
- approval_record integrity
- decision_record lifecycle integrity
- intake outcome correctness
- readiness-related lifecycle enforcement where implemented
- invalid planning transitions fail
- approval/decision linkage is structurally sound

### Outcome
Project V planning truth is implementation-grade.

---

## Gate 4 — VEDA Minimal Evidence/Signal Ready
Applies when VEDA truth surfaces are brought online.

### Verifies
- evidence integrity
- signal package integrity
- observatory scope-change guardrails
- provenance rules
- forbidden evidence misuse fails
- evidence-request / response behavior is correct where implemented

### Outcome
VEDA truth can be trusted as evidence/observability authority.

---

## Gate 5 — Desktop / Local Runtime Ready
Applies when the desktop shell and local runtime are introduced.

### Verifies
- desktop app boots
- local runtime wiring functions
- local SQLite usage stays in-bounds
- local boot/run does not bypass authority and integrity rules
- smoke flows work locally

### Outcome
VedaOps can run locally as a desktop app without violating system rules.

---

## Gate 6 — Expansion Gates
Applies to later-phase features such as:
- richer Project V planning flows
- deeper VEDA surfaces
- V Forge execution intelligence
- content graph implementation
- operator surfaces
- packaging/release hardening

### Verifies
Only the surfaces actually implemented in the current phase.

### Outcome
Expansion remains disciplined instead of ballooning into an untestable swamp.

---

## 6. Hammer Rules for LLM-Guided Development

### 6.1 Do not code past the gate
An LLM should not mark a phase “done” because code compiles or a smoke path works.

The relevant hammer gate must pass.

### 6.2 Hammer scope grows with implemented surface
Do not demand end-state hammer coverage for features that do not exist yet.
But do not skip hammer coverage for features that do exist.

### 6.3 Hammer failures are architectural signal
If hammer reveals:
- invalid transition acceptance
- broken rollback
- cross-boundary leakage
- schema weakness
- shadow truth creation

that is not “just a bug.”
It is a structural issue and must be treated seriously.

---

## 7. Required Hammer Mindset

For each implemented phase, hammer should ask:

- what should succeed?
- what must fail?
- what boundary should be impossible to cross?
- what partial write must never survive?
- what lifecycle transition is forbidden?
- what state must remain queryable after failure/supersedence/return?

If those questions are not being tested, the phase is under-verified.

---

## 8. Exit Rule

No phase in VedaOps is complete until:

- the documented implementation outputs exist
- the relevant authority docs were followed
- the relevant hammer gate passes
- no known structural violation is being waived “for now”

---

## Final Principle

Hammer protects the integrity of VedaOps.

It exists to prove the system obeys its own architecture under pressure.

If hammer fails, the phase is not done.
If hammer is skipped, the phase is not trustworthy.
