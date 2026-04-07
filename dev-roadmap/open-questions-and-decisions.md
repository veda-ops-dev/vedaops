# Open Questions and Decisions

## Purpose

This file tracks open questions, gaps, and explicit decisions made during VedaOps implementation.

When a stop condition is hit (per `00b-authority-and-guardrails.md`), the gap is recorded here
instead of being improvised in code or left in a chat message.

When a question is resolved, it is marked `decided` with the resolution and date.

---

## Format

Each entry uses this shape:

```
### OQ-NNN — Short title
- **Status:** open | decided | deferred
- **Phase:** the phase this arose in
- **Type:** implementation-detail | partial-authority-gap | authority-contradiction
- **Question:** what is unclear or missing
- **Resolution:** (fill in when decided)
- **Date opened:** YYYY-MM-DD
- **Date resolved:** (fill in when decided)
```

---

## Open Items

### OQ-001 — pnpm version pin in package.json
- **Status:** open
- **Phase:** Phase 2
- **Type:** implementation-detail
- **Question:** `package.json` pins `"packageManager": "pnpm@9.0.0"`. The exact pnpm version installed during Phase 1 was not recorded in `dependency-matrix.md`. If the installed version is higher (e.g., 9.x.x), the pin should match. Run `pnpm --version` locally and update the field if needed.
- **Resolution:** —
- **Date opened:** 2026-04-07
- **Date resolved:** —

### OQ-002 — TypeScript module system for desktop runtime
- **Status:** open
- **Phase:** Phase 2
- **Type:** implementation-detail
- **Question:** `tsconfig.base.json` uses `"module": "NodeNext"` / `"moduleResolution": "NodeNext"`. This is correct for Node 20 + ESM services. However, if the desktop runtime uses Electron, Electron's main process uses CommonJS and would require `"module": "CommonJS"` in a local tsconfig override for `apps/desktop`. This is a standard pattern (local tsconfig extends base and overrides module). No change to the base is needed now, but the override should be added when the desktop stack is locked in Phase 7.
- **Resolution:** —
- **Date opened:** 2026-04-07
- **Date resolved:** —

---

## Decided Items

### OQ-003 — Migration tooling choice
- **Status:** decided
- **Phase:** Phase 3
- **Type:** implementation-detail
- **Question:** Which migration tooling to use for the three canonical Postgres databases. Options included Flyway, node-pg-migrate, Liquibase, or a minimal custom runner.
- **Resolution:** Plain SQL files per system DB (under `infra/migrations/project-v/` and `infra/migrations/v-forge/`) with a minimal Node.js/`pg` runner at `infra/migrations/run-migrations.ts`. Rationale: no new tooling dependency beyond `pg` (already required for runtime), migrations are plain readable SQL, runner is ~120 lines and fully auditable, each migration runs in its own transaction with rollback on failure, applied migrations are tracked in a `migration_log` table per DB. Can be replaced with a proper migration framework in Phase 10 hardening if operational pressure justifies it.
- **Date opened:** 2026-04-07
- **Date resolved:** 2026-04-07

### OQ-004 — `pg` as the DB driver
- **Status:** decided
- **Phase:** Phase 3
- **Type:** implementation-detail
- **Question:** Which Node.js Postgres driver to use. No ORM was under consideration per guardrails (no schema invention from a DSL).
- **Resolution:** `pg` (node-postgres). Standard, stable, widely used, no abstraction overhead, raw SQL for all queries. No ORM. No query builder. This is consistent with the authority-backed schema approach.
- **Date opened:** 2026-04-07
- **Date resolved:** 2026-04-07

### OQ-005 — activity_trail table per system DB vs shared table
- **Status:** decided
- **Phase:** Phase 3
- **Type:** implementation-detail
- **Question:** Whether to use one shared activity_trail table across all systems or a separate table per system DB.
- **Resolution:** Separate `activity_trail` table in each system's own DB (`project_v` and `v_forge`). Rationale: matches the three-DB canonical separation in the authority docs; each system writes its own records to its own DB; no cross-DB join is needed for governance replay within a single system's scope. Cross-system replay is assembled at the application layer, not the DB layer. This preserves system DB independence.
- **Date opened:** 2026-04-07
- **Date resolved:** 2026-04-07

### OQ-006 — MVP stub value for approval_record_ref on handoff
- **Status:** decided
- **Phase:** Phase 4
- **Type:** partial-authority-gap
- **Question:** `project-v-schema-authority.md` defines `approval_record_ref` as a required non-nullable field on the handoff entity. It references a real `approval_record` entity. The `approval_record` entity is a Phase 5 concern; the full approval model is not implemented in Phase 4. The DB column is `TEXT NOT NULL` (no FK constraint, so a stub value satisfies the constraint). Without a real `approval_record_ref`, the MVP spine cannot be run.
- **Resolution:** Use an explicit, obviously-temporary stub value for `approval_record_ref` in MVP handoff creation. The stub value is centralized in `services/project-v/src/application/mvp-stub-values.ts` (a single file, clearly named, clearly scoped to Phase 4 MVP posture). The stub value is `"STUB-approval-record-ref-phase4-not-real"` — unambiguously not a real entity identifier. This satisfies the DB `NOT NULL` constraint and allows the MVP spine to be proven without implementing the approval model. The stub file is deleted and replaced with real approval_record creation in Phase 5. V Forge does not see or interpret this stub value. The stub decision is local to Project V handoff creation posture.
- **Date opened:** 2026-04-07
- **Date resolved:** 2026-04-07

### OQ-007 — MVP stub value for readiness_basis_ref on handoff
- **Status:** decided
- **Phase:** Phase 4
- **Type:** partial-authority-gap
- **Question:** `project-v-schema-authority.md` defines `readiness_basis_ref` as a required non-nullable field on the handoff entity. It references a `readiness_evaluation` entity. The `readiness_evaluation` entity field contract is partially specified and deferred (noted in `00c-current-status.md`). Without a real `readiness_basis_ref`, the MVP spine cannot be run. The DB column is `TEXT NOT NULL` (no FK constraint).
- **Resolution:** Same pattern as OQ-006. Use the obvious stub value `"STUB-readiness-basis-ref-phase4-not-real"` centralized in the same `services/project-v/src/application/mvp-stub-values.ts` file. Clearly scoped to Phase 4 MVP posture. Replaced with real `readiness_evaluation` creation when that entity is implemented. V Forge does not see or interpret this stub value. Stub decision is local to Project V handoff creation.
- **Date opened:** 2026-04-07
- **Date resolved:** 2026-04-07

### OQ-008 — Cross-database atomicity boundary at the handoff confirmation seam
- **Status:** decided
- **Phase:** Phase 4
- **Type:** implementation-detail
- **Question:** V Forge confirming a handoff involves two separate actions: (a) V Forge writes `handoff.confirmed` to `v_forge.activity_trail`, (b) Project V updates the `handoff.delivery_state` to `confirmed` in `project_v.handoff`. These are different databases with different pools. A single atomic DB transaction cannot span both.
- **Resolution:** The two writes are explicitly separate. V Forge's `confirm-handoff` application function performs an atomic write within the `v_forge` DB (activity record + any V Forge state). Project V's `apply-handoff-confirmation` function performs a separate atomic write within the `project_v` DB (handoff state update + Project V activity record). Neither pretends cross-DB atomicity exists. The seam is the activity trail records — if V Forge's record is written and Project V's update fails, the discrepancy is detectable from the activity trail. This matches the correct seam posture from the interface doc: delivery and receipt are distinct phases owned by distinct systems. No distributed transaction is faked.
- **Date opened:** 2026-04-07
- **Date resolved:** 2026-04-07

---

## Deferred Items

_(deferred architecture areas are tracked in `00c-current-status.md` under Intentional Deferred Areas)_
