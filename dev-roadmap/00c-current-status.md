# VedaOps Current Status

## Purpose

This file is the current implementation-state checkpoint for VedaOps.

Every LLM coding session should read this file before starting work so it knows:
- what phase we are in
- what has already been completed
- what is active now
- what is intentionally deferred
- what must not be reopened casually

This file should be updated as phases move forward.

---

## Project Identity

- **Project / app being built:** VedaOps
- **Architecture model being implemented:** V Ecosystem
- **Systems inside the architecture:**
  - Project V
  - VEDA
  - V Forge

### Repo split
- **Authority / source docs:** `C:\dev\v-ecosystem-docs`
- **Implementation / code repo:** `C:\dev\vedaops`

---

## Current Overall Status

### Authority baseline status
The V Ecosystem docs baseline is in strong shape and has already completed:
- governance remediation
- interface/workflow audit
- schema-readiness audit
- final gap summary
- schema-authority wave
- schema-authority checkpointing
- final pre-code sanity pass

### Coding status
**Phase 1 — Environment and Machine Reset** — complete.
**Phase 2 — Repo Bootstrap and Dev Standards** — complete.
**Phase 3 — Shared Contracts and Data Layer** — complete.

Implementation is ready to move into Phase 4.

---

## Completed

### Docs / audit side
- full audit passes completed in `C:\dev\v-ecosystem-docs\audit\full-audit`
- schema-authority wave completed and checkpointed
- final pre-code sanity audit completed
- handoff → task → execution_return slice confirmed viable for first implementation

### Guardrail / roadmap side in `C:\dev\vedaops\dev-roadmap`
- `00a-llm-session-bootstrap.md`
- `00b-authority-and-guardrails.md`
- `00-master-roadmap.md`
- `00c-current-status.md`
- `01-env-and-machine-reset.md`
- `02-repo-bootstrap-and-dev-standards.md`
- `03-shared-contracts-and-data-layer.md`
- `04-mvp-handoff-task-execution-return.md`
- `hammer-gates.md`
- `doc-authority-map.md`
- `dependency-matrix.md`
- `veda-discipline-import-extraction.md`
- `open-questions-and-decisions.md`

### Phase 1 — Environment and Machine Reset
- Git, Node.js, pnpm, Python verified
- PostgreSQL 17 installed and running as Windows service
- psql and Postgres client tools available
- SQLite tooling installed
- Rust toolchain (rustup) installed
- Canonical local Postgres databases established: `project_v`, `veda`, `v_forge`
- Stale unrelated local DBs removed
- Password-based Postgres auth established (trust auth removed)
- `.env.example` created at repo root

### Phase 2 — Repo Bootstrap and Dev Standards
- Top-level directory structure established
- `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitattributes`
- `docs/repo/local-development.md`, `environment-variables.md`, `scripts-and-commands.md`
- README placeholders in all empty directories

### Phase 3 — Shared Contracts and Data Layer

#### packages/shared-contracts
- `package.json`, `tsconfig.json`
- `src/actor-types.ts` — ActorType, ActorSystem, ActionClass, TargetSystem, ActorRef
- `src/entity-types.ts` — EntityType (all 15 canonical values), MvpEntityType
- `src/action-types.ts` — ActionType (full canonical vocabulary), MvpActionType
- `src/cross-system-refs.ts` — ThinRef, HandoffRef, SignalPackageRef, EvidenceRef
- `src/index.ts`

#### packages/activity-trail
- `package.json`, `tsconfig.json`
- `src/activity-record.ts` — ActivityRecord interface (all 18 schema spine fields)
- `src/validate-activity-record.ts` — runtime validator (enum checks, cross-field consistency, 5 constraint rules)
- `src/index.ts`

#### packages/shared-runtime
- `package.json`, `tsconfig.json`
- `src/timestamp.ts` — nowUtcIso(), toUtcIso()
- `src/db-config.ts` — getDbConfig(CanonicalDb) — reads env vars, no hardcoded credentials
- `src/db-pools.ts` — getPool(CanonicalDb), closeAllPools()
- `src/transaction.ts` — withTransaction(pool, fn) — BEGIN/COMMIT/ROLLBACK wrapper
- `src/index.ts`

#### packages/test-support
- `package.json`, `tsconfig.json`
- `src/activity-record-builder.ts` — buildActivityRecord(overrides?) for hammer tests
- `src/index.ts`

#### services/project-v
- `package.json`, `tsconfig.json`
- `src/infrastructure/write-activity-record.ts` — validates + inserts into project_v activity_trail
- `src/infrastructure/handoff-repository.ts` — createHandoff, updateHandoffDeliveryState, getHandoffById
- `src/index.ts`

#### services/v-forge
- `package.json`, `tsconfig.json`
- `src/infrastructure/write-activity-record.ts` — validates + inserts into v_forge activity_trail
- `src/infrastructure/task-repository.ts` — createTask, updateTaskLifecycleState, getTaskById
- `src/infrastructure/execution-return-repository.ts` — createExecutionReturn, updateExecutionReturnDeliveryState, getExecutionReturnById
- `src/index.ts`

#### infra/migrations
- `project-v/001-create-handoff.sql` — handoff table with all authority-doc fields + constraints + indexes
- `project-v/002-create-activity-trail.sql` — activity_trail table with all schema spine fields + constraints + indexes
- `v-forge/001-create-task.sql` — task table with all authority-doc fields + constraints + indexes
- `v-forge/002-create-execution-return.sql` — execution_return table with all authority-doc fields + constraints + indexes
- `v-forge/003-create-activity-trail.sql` — activity_trail table (structurally identical to project-v's)
- `run-migrations.ts` — minimal Node.js/pg runner; per-migration transactions; migration_log table per DB

#### tests/hammer
- `validate-activity-record.hammer.ts` — standalone hammer script; 20+ positive and negative tests for the validator

---

## Active Work Right Now

Phase 3 is complete. No active implementation work is in progress.

Next up: Phase 4 — MVP Slice: Handoff → Task → Execution Return.

---

## Next Immediate Work

Before starting Phase 4:
1. Run `pnpm install` from repo root to install workspace dependencies.
2. Run migrations: `npx tsx infra/migrations/run-migrations.ts all`
3. Verify typecheck: `pnpm typecheck`
4. Run the Phase 3 hammer script: `npx tsx tests/hammer/validate-activity-record.hammer.ts`
5. Confirm OQ-001 (pnpm version pin) is resolved.

Then begin Phase 4:
- Read `04-mvp-handoff-task-execution-return.md`
- Read required Phase 4 authority docs (see `doc-authority-map.md`)
- Implement the handoff → task → execution_return flow logic using the Phase 3 foundation

---

## Expected First Implementation Slice

The first implementation slice is:

1. Project V creates `handoff`
2. V Forge receives/confirms `handoff`
3. V Forge creates `task`
4. V Forge emits `execution_return`
5. Project V receives/processes `execution_return`
6. activity trail records are produced through the slice

This remains the MVP spine. The Phase 3 foundation supports all of these steps.

---

## Intentional Deferred Areas

These are known and intentionally deferred. They are not missing by accident.

- V Forge content graph field contracts (Phase 9)
- Project V `readiness_evaluation` deep field structure (Phase 5)
- VEDA source capture / source item deeper topology (Phase 6)
- V Forge execution record full field contract (partial authority — Phase 4/8)
- VEDA provider configuration schema (Phase 6)
- later Graphify evaluation as a retrieval/index layer (post Phase 10)
- desktop runtime framework choice (Electron vs Tauri — Phase 7)
- per-package `package.json` files for `services/veda` (Phase 6)
- VEDA migrations (Phase 6 — no MVP entities land in the veda DB in Phase 3/4)
- application-layer (use case) and domain-layer code in services (Phase 4)
- test runner framework wiring (Phase 4 / Phase 10)
- migration tooling upgrade (can stay as plain runner through Phase 10 if no pressure)

---

## Things That Must Not Be Reopened

- Project V = planning truth
- VEDA = evidence / signal / observability truth
- V Forge = execution truth
- operator-mediated observatory scope expansion is settled
- External Actor is outside canonical activity-trail `actor_type`
- ADR is not a separate Project V entity
- `signal_package` remains one VEDA entity family
- V Forge owns the content graph
- `execution_return` is bounded findings delivery, not planning truth
- `finding_boundary_marker` must always be TRUE on execution_return records

---

## Machine / Runtime Intent

### Core system stores
Three canonical local Postgres DBs:
- `project_v`
- `veda`
- `v_forge`

### Desktop/local app store
SQLite — later, desktop/local app concerns only.

---

## Hammer Status

- Phase 3 hammer foundation: `tests/hammer/validate-activity-record.hammer.ts` — written, not yet run
- DB-level constraint hammer tests (invalid states, rollback, missing activity records): Phase 4
- Full Phase 3 gate is passed when: migrations apply cleanly + typecheck passes + hammer script exits 0

A phase is not done because code runs.
A phase is done when the relevant hammer gate passes.

---

## Decisions Made in Phase 3

See `open-questions-and-decisions.md` for full records.

- OQ-003 decided: plain SQL + minimal pg runner for migrations
- OQ-004 decided: `pg` as DB driver, no ORM
- OQ-005 decided: separate activity_trail table per system DB

---

## Update Protocol

This file must be kept current. Stale status is worse than no status.

Update this file at the end of every phase transition.

---

## LLM Session Rule

Before any coding work, read in this order:

1. `00a-llm-session-bootstrap.md`
2. `00b-authority-and-guardrails.md`
3. `00c-current-status.md`
4. active phase doc
5. listed authority docs from `C:\dev\v-ecosystem-docs`

If those files are not read first, the session context is incomplete.
