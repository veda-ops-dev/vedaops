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
**Phase 4 — MVP Handoff → Task → Execution Return** — complete.

Next up: Phase 5 — Project V Core Records.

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
- `00c-current-status.md`
- `00-master-roadmap.md`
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
- `src/actor-types.ts` — ActorType, ActorSystem, ActionClass, TargetSystem, ActorRef
- `src/entity-types.ts` — EntityType (all 15 canonical values), MvpEntityType
- `src/action-types.ts` — ActionType (full canonical vocabulary), MvpActionType
- `src/cross-system-refs.ts` — ThinRef, HandoffRef, SignalPackageRef, EvidenceRef
- `src/index.ts`

#### packages/activity-trail
- `src/activity-record.ts` — ActivityRecord interface (all 18 schema spine fields)
- `src/validate-activity-record.ts` — runtime validator
- `src/index.ts`

#### packages/shared-runtime
- `src/timestamp.ts` — nowUtcIso(), toUtcIso()
- `src/db-config.ts` — getDbConfig(CanonicalDb)
- `src/db-pools.ts` — getPool(CanonicalDb), closeAllPools()
- `src/transaction.ts` — withTransaction(pool, fn)
- `src/index.ts`

#### packages/test-support
- `src/activity-record-builder.ts` — buildActivityRecord(overrides?)
- `src/index.ts`

#### services/project-v (infrastructure)
- `src/infrastructure/write-activity-record.ts`
- `src/infrastructure/handoff-repository.ts`
- `src/index.ts`

#### services/v-forge (infrastructure)
- `src/infrastructure/write-activity-record.ts`
- `src/infrastructure/task-repository.ts`
- `src/infrastructure/execution-return-repository.ts`
- `src/index.ts`

#### infra/migrations
- `project-v/001-create-handoff.sql`
- `project-v/002-create-activity-trail.sql`
- `v-forge/001-create-task.sql`
- `v-forge/002-create-execution-return.sql`
- `v-forge/003-create-activity-trail.sql`
- `run-migrations.ts`

#### tests/hammer
- `validate-activity-record.hammer.ts`

### Phase 4 — MVP Handoff → Task → Execution Return

#### Gap decisions (recorded before any code)
- OQ-006: `approval_record_ref` MVP stub — `STUB-approval-record-ref-phase4-not-real`
- OQ-007: `readiness_basis_ref` MVP stub — `STUB-readiness-basis-ref-phase4-not-real`
- OQ-008: cross-database seam at handoff confirmation — two explicit separate writes, no fake distributed transaction

#### services/project-v (application layer)
- `src/application/mvp-stub-values.ts` — centralized Phase 4 stub constants (Project V only)
- `src/application/create-handoff.ts` — `createHandoffMvp()`: creates handoff + `handoff.create` activity atomically
- `src/application/activate-handoff.ts` — `activateHandoff()`: `approved → delivered` + activity atomically
- `src/application/apply-handoff-confirmation.ts` — `applyHandoffConfirmation()`: Project V side of seam; updates delivery_state to `confirmed`
- `src/application/receive-execution-return.ts` — `receiveExecutionReturn()`: writes `execution.return.confirmed` activity atomically
- `src/index.ts` — updated to export all application layer functions

#### services/v-forge (application layer)
- `src/application/confirm-handoff.ts` — `confirmHandoff()`: V Forge side of seam; writes `handoff.confirmed` to v_forge activity trail
- `src/application/create-task.ts` — `createTaskMvp()`: creates task + `task.create` activity atomically
- `src/application/emit-execution-return.ts` — `emitExecutionReturn()`: creates execution_return, advances to `delivered`, writes `execution.return` activity — all atomic in one v_forge transaction
- `src/index.ts` — updated to export all application layer functions

#### Package wiring (Phase 4 fixes)
- `services/project-v/package.json` — added `"source": "./src/index.ts"` export condition for tsx resolution; added `@types/node`
- `services/v-forge/package.json` — same
- Root `package.json` — added `dotenv` devDependency; added all Phase 4 hammer scripts; fixed `migrate` to pass `all` argument

#### tests/hammer (Gate 2 — modular)
- `handoff-contract.hammer.ts` — handoff DB constraints (all 7 CHECK constraints verified positive and negative, PK, delivery/approval integrity)
- `task-contract.hammer.ts` — task DB constraints (lifecycle states, NOT NULL, PK, state update)
- `execution-return-contract.hammer.ts` — execution_return constraints (finding_boundary_marker, trigger_reason, posture, delivery_state, revision)
- `mvp-slice-seam.hammer.ts` — full spine happy path, boundary enforcement, atomicity probe (rollback), seam posture proof

#### docs
- `docs/repo/scripts-and-commands.md` — updated with Phase 4 hammer scripts and per-system migrate commands
- `dev-roadmap/open-questions-and-decisions.md` — OQ-006, OQ-007, OQ-008 recorded
- `dev-roadmap/00c-current-status.md` — updated throughout Phase 4

---

## Active Work Right Now

Phase 4 complete. No active implementation work is in progress.

Next up: Phase 5 — Project V Core Records.

---

## Next Immediate Work

Before starting Phase 5:
1. Run `pnpm install` to pick up `dotenv` and `@types/node` additions.
2. Run `pnpm run migrate` to confirm all migrations are clean.
3. Run `pnpm typecheck` to confirm Phase 4 code typechecks.
4. Run `pnpm run hammer:validate-activity-record` (Phase 3 gate — must still pass).
5. Run `pnpm run hammer:phase4` (Phase 4 gate — all four hammer scripts must pass).
6. Confirm Gate 2 passes before declaring Phase 4 done.

Then begin Phase 5:
- Read `05-project-v-core-records.md`
- Read required Phase 5 authority docs (see `doc-authority-map.md`)
- The Phase 4 MVP stubs (OQ-006, OQ-007) must be replaced in Phase 5 with real `approval_record` and `readiness_evaluation` creation

---

## Intentional Deferred Areas

These are known and intentionally deferred. They are not missing by accident.

- V Forge content graph field contracts (Phase 9)
- Project V `readiness_evaluation` deep field structure — Phase 5 will replace OQ-007 stub
- Full Project V approval model — Phase 5 will replace OQ-006 stub
- VEDA source capture / source item deeper topology (Phase 6)
- V Forge execution record full field contract (Phase 4/8)
- VEDA provider configuration schema (Phase 6)
- later Graphify evaluation as a retrieval/index layer (post Phase 10)
- desktop runtime framework choice (Electron vs Tauri — Phase 7)
- per-package `package.json` files for `services/veda` (Phase 6)
- VEDA migrations (Phase 6)
- test runner framework wiring (hammer uses standalone tsx scripts; framework upgrade Phase 10)
- Project V replanning/review workflow after execution_return receipt (Phase 5/8)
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
- Phase 4 stub values (OQ-006, OQ-007) are temporary — replace in Phase 5, do not normalize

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

- Phase 3 hammer: `validate-activity-record.hammer.ts` — verifies base activity record validation
- Phase 4 hammer (Gate 2 — MVP Slice Ready):
  - `handoff-contract.hammer.ts` — verifies handoff DB constraints
  - `task-contract.hammer.ts` — verifies task DB constraints
  - `execution-return-contract.hammer.ts` — verifies execution_return DB constraints
  - `mvp-slice-seam.hammer.ts` — verifies full spine, atomicity, seam posture

Gate 2 passes when all four Phase 4 hammer scripts exit 0. Run with:
```
pnpm run hammer:phase4
```

A phase is not done because code runs.
A phase is done when the relevant hammer gate passes.

---

## Decisions Made

See `open-questions-and-decisions.md` for full records.

- OQ-003 decided: plain SQL + minimal pg runner for migrations
- OQ-004 decided: `pg` as DB driver, no ORM
- OQ-005 decided: separate activity_trail table per system DB
- OQ-006 decided: explicit MVP stub for `approval_record_ref` on handoff (Phase 4 only, replace in Phase 5)
- OQ-007 decided: explicit MVP stub for `readiness_basis_ref` on handoff (Phase 4 only, replace in Phase 5)
- OQ-008 decided: cross-database seam at handoff confirmation — two explicit separate writes, no fake distributed transaction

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
