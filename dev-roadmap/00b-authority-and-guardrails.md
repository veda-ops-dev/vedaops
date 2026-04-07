# VedaOps Authority and Guardrails

## Purpose

This document defines the implementation guardrails for building VedaOps.

These are not optional style preferences.
They are the rules that prevent VedaOps from turning into a pile of convenience hacks, schema drift, and cross-system spaghetti.

This document applies to all implementation phases in `C:\dev\vedaops`.

---

## 1. Authority Model

### 1.1 Authority docs live outside the code repo

Canonical architecture and system authority live in:

- `C:\dev\v-ecosystem-docs`

The code repo:
- `C:\dev\vedaops`

implements that authority.

Code is not allowed to quietly redefine architecture.

### 1.2 Docs repo is authority, code repo is implementation

If code reveals a genuine gap:
1. identify the exact gap
2. classify it correctly
3. decide whether it is:
   - implementation choice
   - partial authority gap
   - actual authority contradiction
4. update authority docs intentionally if needed

Do not let “the code already does it” become a substitute for authority.

---

## 2. System Truth Boundaries

### 2.1 Project V = planning truth

Project V owns:
- planning records
- decision records
- approval records
- handoff records
- intake outcomes
- readiness / launch planning records
- planning-side continuity and supersedence

Project V must not become evidence truth or execution truth.

### 2.2 VEDA = evidence / signal / observability truth

VEDA owns:
- evidence records
- signal packages
- observatory scope changes
- observatory/source/provenance concerns
- observation-side truth

VEDA must not become planning truth or execution truth.

### 2.3 V Forge = execution truth

V Forge owns:
- task records
- execution returns
- execution intelligence
- bounded execution findings
- content graph truth
- execution-side lifecycle and reporting

V Forge must not become planning truth or evidence truth.

### 2.4 No cross-system truth duplication

Cross-system records must be referenced by thin reference.
A system may reference another system’s canonical record.
It may not silently absorb that record as local truth.

---

## 3. Schema Discipline

### 3.1 Do not invent schema for convenience

If a schema authority doc exists, implementation must follow it.

If a field is needed but not documented:
- stop
- identify the gap
- do not casually add it

### 3.2 Partial means partial, not freeform invention

If a schema area is intentionally partial:
- implement only the closed portion if that is sufficient
- or stop and escalate the missing needed detail

Do not use partiality as permission to freestyle.

### 3.3 JSON is not a substitute for laziness

Structured payload fields may exist where authority docs allow them.
But hot-query, logic-driving, or lifecycle-driving fields must be explicit schema fields.

Do not hide important system truth in an undifferentiated blob.

### 3.4 Scope and uniqueness must match real ownership

Constraints must reflect actual ownership scope:
- per-system where appropriate
- per-project where appropriate
- global only when explicitly justified

Do not use global uniqueness when scoped uniqueness is the real rule.

### 3.5 Database constraints are authoritative for critical integrity

Critical integrity should be enforced at the database layer where practical.

Examples:
- forbidden cross-boundary references
- uniqueness guarantees
- critical foreign-key integrity
- non-null lifecycle anchors
- invalid duplication of canonical identifiers

App-layer checks alone are not enough for structural integrity.

---

## 4. Endpoint and API Discipline

### 4.1 Endpoints must derive from documented seams and entities

No endpoint should exist just because it feels handy.

Endpoints must map to:
- documented seams
- documented workflows
- documented authority entities
- real lifecycle transitions

### 4.2 No convenience endpoints that blur ownership

Do not create:
- merged planning/evidence endpoints
- merged evidence/execution truth endpoints
- “do everything” cross-system endpoints
- generic shortcuts that bypass seam contracts

### 4.3 Reads must not mutate state silently

Read operations must not create state changes unless explicitly modeled as a distinct concern.

This includes:
- implicit event logging for reads
- silent lifecycle mutation during retrieval
- hidden status repair on GET

### 4.4 Writes must enforce explicit context

Write paths must require explicit context and ownership.
No silent fallback on mutation.
No “best guess” scope resolution for writes.

---

## 5. Transaction and Atomicity Rules

### 5.1 Multi-write mutations must be transactional

Any operation that changes persisted state across multiple writes must execute atomically.

No partial writes.

### 5.2 State change and activity/event logging must be atomic

If an operation:
- changes state
- and must emit an activity/event record

then both must succeed or fail together.

It must be impossible for:
- state to change without its required record
- a record to exist without the corresponding state transition

### 5.3 Rollback behavior must be testable

Claims of atomicity are not enough.
Rollback must be testable and verified.

---

## 6. Activity Trail and Logging Discipline

### 6.1 Activity trail records are canonical historical records

Where the ecosystem schema spine requires activity-trail output:
- it must exist
- it must be correct
- it must be append-only

### 6.2 Activity trail records are never rewritten

Historical activity records must not be edited to “clean up” truth after the fact.

Corrections require explicit new records, not silent rewriting.

### 6.3 Read-only operations do not emit state-change activity

Reads are not state-change events.
Do not silently mix observability of reads into the canonical activity trail.

### 6.4 Event/activity vocabulary must remain in-bounds

No ad hoc event names.
No unofficial lifecycle values.
Use documented vocabulary only.

---

## 7. Determinism Rules

### 7.1 Ordering must be deterministic

No endpoint, list, queue, or query may rely on implicit DB ordering.

Stable ordering and stable tie-breakers are required.

### 7.2 Validation must be explicit and reproducible

No vague coercion.
No unsafe enum casting.
No hidden acceptance of malformed values.

Validation failures must be deterministic and reproducible.

### 7.3 System behavior must prefer reproducibility over cleverness

LLMs may assist implementation and operator workflows.
They do not replace deterministic system truth.

If the same state and same input are used, the system should behave reproducibly unless intentional nondeterminism is explicitly designed and documented.

---

## 8. Anti-Spaghetti Rules

### 8.1 No “temporary” architecture violations

There is no “just for now” exception to:
- ownership boundaries
- schema authority
- seam contracts
- transaction rules
- hammer gates

### 8.2 No silent shadow stores

Do not create local stores that shadow another system’s truth.

Examples:
- V Forge accumulating VEDA evidence as a shadow observatory
- Project V copying V Forge execution truth as though it were planning truth
- desktop/local caches becoming canonical by accident

### 8.3 No mixed responsibility modules

Implementation modules should align to system ownership and seam responsibilities.
Avoid giant modules that mix:
- planning logic
- evidence logic
- execution logic
- activity logic

### 8.4 No freeform endpoint growth

A new endpoint requires:
- phase relevance
- authority support
- clear ownership
- clear lifecycle purpose

Not:
- “the LLM thought it would help”

---

## 9. Hammer Gate Discipline

### 9.1 Hammer is a gate, not decoration

Hammer exists to verify structural correctness.

It must test:
- valid operations succeed
- invalid operations fail
- boundary violations fail
- illegal transitions fail
- rollback works
- DB constraints hold

### 9.2 Hammer includes negative testing

A happy path passing is not enough.
Hammer must try to break the system.

### 9.3 A phase is not complete without its hammer gate

If the relevant hammer gate for a phase does not pass, the phase is not done.

---

## 10. Local Runtime and Desktop Rules

### 10.1 SQLite is not the core system database

SQLite is allowed for desktop/local app concerns.
It is not a replacement for the main canonical system persistence model.

### 10.2 Core system stores remain aligned to canonical system boundaries

Keep the core system stores explicit and bounded.
Do not collapse all system persistence into one shapeless local blob for convenience.

### 10.3 Local tooling must not bypass system guardrails

A local/dev/desktop environment is not permission to ignore:
- boundary enforcement
- transaction rules
- lifecycle rules
- hammer gates

---

## 11. Old VEDA Discipline Imported Here

The following old VEDA disciplines are intentionally carried into VedaOps:

- bounded-domain enforcement
- scope-aware uniqueness and isolation
- DB constraints for critical integrity
- append-only canonical event/activity history
- read/write separation discipline
- transaction-required multi-write mutations
- deterministic ordering and validation
- hammer as structural verification gate

The following are **not** blindly imported:
- old VEDA ownership assumptions that conflict with the current V Ecosystem model
- any stale assumption that VEDA still owns content graph truth
- any stale assumption that VEDA is the central system for non-observability domains

---

## 12. Stop Conditions

Stop and escalate instead of improvising if:

- a required field is not authority-backed
- a lifecycle transition is not clearly documented
- an endpoint would cross system boundaries improperly
- a needed record has only partial authority and the missing part is required now
- a local convenience move would create shadow truth
- a DB constraint should exist but has no documented basis

### Stop-and-Report Protocol

When a stop condition is hit, do the following instead of improvising:

1. **State the gap clearly.** Name the field, transition, endpoint, or constraint that is missing or unclear. One or two sentences is enough.
2. **Classify it.** Is it an implementation-detail question, a partial authority gap, or a genuine authority contradiction?
3. **Record it in `open-questions-and-decisions.md`** with status `open`, the relevant phase, and what the question is. Do not scatter the gap in a chat message and move on.
4. **Stop the coding path that requires the missing piece.** Do not stub it, do not guess, do not defer silently.
5. **Continue only on coding paths that are fully grounded.** If nothing is fully grounded, the session output should be the gap record, not invented code.

The goal is an explicit, findable record of the gap so it can be resolved intentionally — not a convenience fix baked invisibly into the codebase.

---

## Final Rule

VedaOps must be implemented as a disciplined multi-system application, not as a convenience-driven pile of code.

If a choice makes implementation easier but weakens boundaries, integrity, determinism, or hammerability, the choice is wrong.
