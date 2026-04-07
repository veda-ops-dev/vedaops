# VedaOps Master Roadmap

## Purpose

This document is the top-level implementation roadmap for VedaOps.

It organizes the development effort into manageable phases instead of one giant roadmap blob.
Each phase has a narrow purpose, explicit authority docs, hammer expectations, and exit criteria.

This roadmap is an execution-planning artifact.
It does not replace the architectural authority docs in `C:\dev\v-ecosystem-docs`.
It governs implementation execution in this repo and remains subordinate to the authority docs.

---

## Project Identity

- **Project being built:** VedaOps
- **Architecture model inside it:** V Ecosystem
- **Systems inside the V Ecosystem:**
  - Project V
  - VEDA
  - V Forge

### Repo split
- **Authority / source docs:** `C:\dev\v-ecosystem-docs`
- **Implementation / code repo:** `C:\dev\vedaops`

The docs repo is the source of truth.
The code repo implements that truth.

---

## How To Use This Roadmap

Before working a phase:

1. read `00a-llm-session-bootstrap.md`
2. read `00b-authority-and-guardrails.md`
3. read `00c-current-status.md`
4. read the active phase doc
5. read the authority docs listed for that phase

Do not start coding a phase from memory or summary alone.

---

## Roadmap Structure

The roadmap is intentionally split into small files.

Core control docs:
- `00a-llm-session-bootstrap.md`
- `00b-authority-and-guardrails.md`
- `00c-current-status.md`
- `hammer-gates.md`
- `doc-authority-map.md`
- `dependency-matrix.md`
- `open-questions-and-decisions.md`

Phase docs:
- `01-env-and-machine-reset.md`
- `02-repo-bootstrap-and-dev-standards.md`
- `03-shared-contracts-and-data-layer.md`
- `04-mvp-handoff-task-execution-return.md`
- `05-project-v-core-records.md`
- `06-veda-minimal-signal-evidence.md`
- `07-desktop-shell-and-local-runtime.md`
- `08-phase-2-expansion.md`
- `09-content-graph-subpass.md`
- `10-hardening-packaging-and-release.md`

---

## MVP Definition

The MVP is the first real end-to-end implementation slice:

1. Project V creates `handoff`
2. V Forge receives/confirms `handoff`
3. V Forge creates `task`
4. V Forge emits `execution_return`
5. Project V receives/processes `execution_return`
6. activity trail records are produced through the slice

This is the first real system spine and the first major hammer gate target.

---

## Phase Overview

## Phase 1 — Environment and Machine Reset

### Goal
Prepare the machine and local environment for clean VedaOps development.

### Scope
- inventory local Postgres installs/services/DBs
- remove stale or unrelated local project DBs
- keep only the intended canonical local DBs for VedaOps
- verify/install required dev dependencies
- verify desktop runtime prerequisites

### Desired DB posture
Keep only the 3 canonical local Postgres DBs:
- `project_v`
- `veda`
- `v_forge`

SQLite will later be used only for desktop/local app concerns.

### Output
- machine reset plan executed
- dependencies verified
- local runtime prerequisites confirmed

### Hammer relation
Pre-flight only. No real hammer gate yet.

---

## Phase 2 — Repo Bootstrap and Dev Standards

### Goal
Create a clean, boring, predictable implementation repo layout.

### Scope
- repo structure
- scripts
- environment templates
- standards for modules/services/packages
- local run conventions
- architecture source-of-truth note

### Output
A new developer can understand the repo layout without guessing.

### Hammer relation
Supports future hammer work; not a major hammer gate by itself.

---

## Phase 3 — Shared Contracts and Data Layer

### Goal
Create the shared persistence and contract spine needed for the first real slice.

### Scope
- IDs/reference posture
- activity-trail base structure
- foundational migrations
- shared persistence helpers
- closed first-slice record shapes

### Output
The system has a working persistence spine for the MVP slice.

### Hammer relation
This maps to the shared-foundation hammer gate.

---

## Phase 4 — MVP Slice: Handoff → Task → Execution Return

### Goal
Prove the V Ecosystem model works in real code.

### Scope
- Project V creates `handoff`
- V Forge receives/confirms `handoff`
- V Forge creates `task`
- V Forge emits `execution_return`
- Project V receives/processes `execution_return`
- activity trail across the slice

### Output
A working end-to-end spine of VedaOps.

### Hammer relation
This is the first major gate.
The MVP is not done until the relevant hammer gate passes.

---

## Phase 5 — Project V Core Records

### Goal
Deepen Project V planning truth beyond the MVP seam.

### Scope
- `project`
- `approval_record`
- `decision_record`
- `intake_outcome`
- `readiness_evaluation`
- `launch_authorization`
- `evidence_request`

### Output
Project V becomes a real planning system, not just a seam initiator.

### Hammer relation
Project V lifecycle and approval/decision hammer gate.

---

## Phase 6 — Minimal VEDA Signal / Evidence Layer

### Goal
Bring in enough VEDA truth to support real evidence/signal flows.

### Scope
- `evidence`
- `signal_package`
- minimal `observatory_scope_change`
- evidence request/response behavior as needed
- governed evidence query behavior as needed

### Output
VEDA truth can be consumed through real governed records.

### Hammer relation
VEDA evidence/signal hammer gate.

---

## Phase 7 — Desktop Shell and Local Runtime

### Goal
Make VedaOps runnable locally as a desktop app.

### Scope
- desktop shell
- local process/runtime orchestration
- SQLite for local app concerns only
- app boot/run flow
- dependency/build verification

### Output
The app launches locally and supports implemented flows.

### Hammer relation
Desktop/runtime smoke and integrity gate.

---

## Phase 8 — Phase 2 Expansion

### Goal
Expand beyond MVP and first planning/evidence layers in a controlled way.

### Scope
Only implement the next needed partial surfaces under explicit scope.

Examples:
- deeper readiness handling
- deeper VEDA internals as needed
- deeper V Forge execution intelligence
- better operator/runtime tooling

### Output
Controlled expansion without losing discipline.

### Hammer relation
Expansion hammer gates per implemented surface.

---

## Phase 9 — V Forge Content Graph Sub-Pass

### Goal
Design and implement the V Forge content graph intentionally.

### Scope
- `page`
- `topic`
- `entity`
- `internal_link`
- `archetype`
- `schema_usage`

### Important note
Ownership is already settled.
This phase exists to design and implement field contracts and runtime shape without reopening boundaries.

### Hammer relation
Dedicated content-graph hammer gates once implemented.

---

## Phase 10 — Hardening, Packaging, and Release

### Goal
Make VedaOps robust enough for repeatable use and release.

### Scope
- migration hardening
- packaging
- release/run instructions
- recovery/reset flows
- performance sanity
- operator/runtime polish

### Future architecture note
Potential future Graphify evaluation belongs after real implementation pressure is observed, not before.

### Hammer relation
Final hardening and release-gate checks.

---

## Current Immediate Priorities

The immediate next documents to complete are:

1. `01-env-and-machine-reset.md`
2. `doc-authority-map.md`
3. `dependency-matrix.md`
4. phase docs for Phases 1–4

No coding should begin before the control layer and Phase 1 planning are coherent.

---

## Roadmap Rules

- Do not invent schema because coding is easier that way
- Do not invent endpoints because coding is easier that way
- Do not reopen architecture inside roadmap docs
- Do not treat hammer as optional
- Do not drift from VedaOps naming into calling the app “v-ecosystem”
- Do not blur the docs repo and code repo roles

---

## Exit Condition For Starting Implementation

Implementation should begin once:
- roadmap control docs exist
- machine/dependency prep is planned and executed
- authority docs are mapped for the active phase
- the MVP phase doc is in place
- the coding context pack is stable

At that point, begin with the MVP slice — not the whole universe.
