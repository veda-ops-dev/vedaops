# VedaOps Document Authority Map

## Purpose

This file maps each implementation phase in VedaOps to the authority docs that must be read before coding work begins.

It exists to prevent LLMs or operators from coding from memory, convenience, or vague summaries.

For each phase, this file identifies:
- required roadmap/control docs
- required authority docs from `C:\dev\v-ecosystem-docs`
- optional supporting docs
- why the docs matter

If a phase is active, the listed **must-read** docs are mandatory.

---

## Core Rule

Before coding any phase, always read:

### Required roadmap/control docs
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- the active phase doc
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`

Then read the phase-specific authority docs below.

## Audit Docs Are Historical, Not Primary Authority

Audit and history docs (`C:\dev\v-ecosystem-docs\audit\`) are historical validation artifacts.
They do not substitute for the current live authority docs unless a phase explicitly
requires historical context (e.g., tracing a provenance decision back to its audit record).

When this map lists an audit doc as a required read, the purpose is always narrowly stated.
Read those docs for the stated purpose only. If the audit doc and a current authority doc
conflict on any implementation point, the current authority doc governs.

---

## Phase 1 — Environment and Machine Reset

### Must read
- `C:\dev\vedaops\dev-roadmap\01-env-and-machine-reset.md`

### Why these matter
- scopes the environment preparation to the actual VedaOps system model
- prevents cleanup from drifting on DB count or role assumptions

### Optional supporting docs
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`

---

## Phase 2 — Repo Bootstrap and Dev Standards

### Must read
- `C:\dev\vedaops\dev-roadmap\02-repo-bootstrap-and-dev-standards.md`
- `C:\dev\v-ecosystem-docs\ecosystem\ecosystem-schema-spine.md`
- `C:\dev\v-ecosystem-docs\governance\actor-identity-schema-spec.md`

### Why these matter
- repo structure should reflect the actual multi-system architecture
- bootstrap layout must respect shared schema and actor identity rules
- dev standards must not drift from the source-of-truth model

### Optional supporting docs
- `C:\dev\v-ecosystem-docs\interfaces\data-boundaries.md`
- `C:\dev\v-ecosystem-docs\ecosystem\cross-system-boundaries.md`

---

## Phase 3 — Shared Contracts and Data Layer

### Must read
- `C:\dev\vedaops\dev-roadmap\03-shared-contracts-and-data-layer.md`
- `C:\dev\v-ecosystem-docs\ecosystem\ecosystem-schema-spine.md`
- `C:\dev\v-ecosystem-docs\governance\actor-identity-schema-spec.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-model.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-integration-map.md`

### Why these matter
- define the shared schema contract and enumerations
- define actor identity rules
- define the activity-trail obligations that span systems

### Optional supporting docs
- `C:\dev\v-ecosystem-docs\interfaces\data-boundaries.md`

---

## Phase 4 — MVP Slice: Handoff → Task → Execution Return

### Must read
- `C:\dev\vedaops\dev-roadmap\04-mvp-handoff-task-execution-return.md`
- `C:\dev\v-ecosystem-docs\project-v\project-v-schema-authority.md`
- `C:\dev\v-ecosystem-docs\v-forge\v-forge-schema-authority.md`
- `C:\dev\v-ecosystem-docs\ecosystem\ecosystem-schema-spine.md`
- `C:\dev\v-ecosystem-docs\governance\actor-identity-schema-spec.md`
- `C:\dev\v-ecosystem-docs\interfaces\project-v-to-v-forge-handoff-interface.md`
- `C:\dev\v-ecosystem-docs\interfaces\v-forge-to-project-v-return-to-planning-interface.md`
- `C:\dev\v-ecosystem-docs\workflows\handoff-workflow.md`
- `C:\dev\v-ecosystem-docs\workflows\maintenance-and-replanning-workflow.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-model.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-integration-map.md`

### Why these matter
- define the exact seam semantics
- define the entity contracts for `handoff`, `task`, and `execution_return`
- define activity-trail obligations for the first coding slice
- define the workflow routing and maintenance/replanning boundary

---

## Phase 5 — Project V Core Records

### Must read
- `C:\dev\vedaops\dev-roadmap\05-project-v-core-records.md`
- `C:\dev\v-ecosystem-docs\project-v\project-v-schema-authority.md`
- `C:\dev\v-ecosystem-docs\governance\approval-and-escalation-model.md`
- `C:\dev\v-ecosystem-docs\governance\approval-mechanics-seam-model.md`
- `C:\dev\v-ecosystem-docs\governance\decision-continuity-doctrine.md`
- `C:\dev\v-ecosystem-docs\governance\invalidation-and-supersedence-doctrine.md`
- `C:\dev\v-ecosystem-docs\workflows\project-intake-workflow.md`
- `C:\dev\v-ecosystem-docs\workflows\launch-readiness-workflow.md`
- `C:\dev\v-ecosystem-docs\interfaces\project-v-to-veda-evidence-request-interface.md`

### Why these matter
- define the real planning truth layer
- define approval and decision semantics
- define intake and launch/readiness behavior
- define evidence-request posture from Project V

### Optional supporting docs
- `C:\dev\v-ecosystem-docs\workflows\handoff-workflow.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-integration-map.md`

---

## Phase 6 — Minimal VEDA Signal / Evidence Layer

### Must read
- `C:\dev\vedaops\dev-roadmap\06-veda-minimal-signal-evidence.md`
- `C:\dev\v-ecosystem-docs\veda\veda-schema-authority.md`
- `C:\dev\v-ecosystem-docs\interfaces\veda-to-project-v-signal-interface.md`
- `C:\dev\v-ecosystem-docs\interfaces\veda-to-v-forge-signal-interface.md`
- `C:\dev\v-ecosystem-docs\interfaces\project-v-to-veda-evidence-request-interface.md`
- `C:\dev\v-ecosystem-docs\interfaces\v-forge-evidence-access-contract.md`
- `C:\dev\v-ecosystem-docs\interfaces\operator-to-veda-observatory-scope-expansion-interface.md`
- `C:\dev\v-ecosystem-docs\workflows\post-launch-observation-workflow.md`
- `C:\dev\v-ecosystem-docs\ecosystem\ecosystem-schema-spine.md`

### Why these matter
- define VEDA truth ownership
- define signal delivery semantics
- define evidence request/query semantics
- define observatory scope change behavior

### Optional supporting docs
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-model.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-integration-map.md`

---

## Phase 7 — Desktop Shell and Local Runtime

### Must read
- `C:\dev\vedaops\dev-roadmap\07-desktop-shell-and-local-runtime.md`
- `C:\dev\vedaops\dev-roadmap\01-env-and-machine-reset.md`
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`

### Why these matter
- desktop/runtime work must not drift from the established architecture
- local runtime choices must stay aligned with the planned DB posture
- SQLite rules must remain bounded to local app concerns

### Optional supporting docs
- any implementation docs created in earlier phases

---

## Phase 8 — Phase 2 Expansion

### Must read
- `C:\dev\vedaops\dev-roadmap\08-phase-2-expansion.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- the specific system schema authority docs relevant to the targeted expansion
- the specific workflows/interfaces touched by the expansion

### Why these matter
- expansion must remain targeted and authority-backed
- intentionally partial areas should only be closed when implementation pressure requires them

---

## Phase 9 — V Forge Content Graph Sub-Pass

### Must read
- `C:\dev\vedaops\dev-roadmap\09-content-graph-subpass.md`
- `C:\dev\v-ecosystem-docs\v-forge\v-forge-schema-authority.md`
- `C:\dev\v-ecosystem-docs\ecosystem\cross-system-boundaries.md`
- `C:\dev\v-ecosystem-docs\interfaces\data-boundaries.md`

### Why these matter
- content graph ownership is already settled in the V Forge schema authority doc
- this phase must design field contracts without reopening ownership

### Optional supporting docs
- future implementation notes from earlier V Forge phases

---

## Phase 10 — Hardening, Packaging, and Release

### Must read
- `C:\dev\vedaops\dev-roadmap\10-hardening-packaging-and-release.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`

### Why these matter
- release work must be gated, not improvised
- hardening must align with the actual implemented surface and hammer reality
- dependency/runtime facts must be centralized, not rediscovered ad hoc

### Optional supporting docs
- any implementation-facing runbooks or packaging notes created during the build

---

## Usage Rule

For any coding prompt, reference:
1. the bootstrap docs
2. the active phase doc
3. this authority map
4. the listed must-read docs for the active phase

If the must-read docs were not loaded, the coding context is incomplete.
