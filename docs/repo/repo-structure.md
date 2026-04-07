# VedaOps Repo Structure

## Purpose

This document defines the Phase 2 target repo shape for `C:\dev\vedaops`.

Its purpose is to keep the implementation repo professional, predictable, and highly navigable for both humans and LLMs.

This is an implementation-structure document.
It does not replace architecture authority, which lives in `C:\dev\v-ecosystem-docs`.

---

## Status of This Document

This document defines the **Phase 2 bootstrap target shape**.
It is not a claim that every directory must be fully populated immediately.

Rules:
- establish the top-level repo shape early
- deepen internal structure only when the active phase requires it
- do not overscaffold for appearance
- do not create empty architecture theater

---

## Repo Structure Goals

The repo structure should:
- make Project V / VEDA / V Forge boundaries obvious
- prevent shared-code sprawl
- improve LLM pathfinding and file selection
- make review and ownership easier
- reduce random root-level clutter
- support hammerability and future hardening

---

## Phase 2 Target Top-Level Shape

```text
C:\dev\vedaops
├── README.md
├── ARCHITECTURE-SOURCE-OF-TRUTH.md
├── .gitignore
├── .editorconfig
├── .gitattributes
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
│
├── dev-roadmap/
│   ├── 00a-llm-session-bootstrap.md
│   ├── 00b-authority-and-guardrails.md
│   ├── 00c-current-status.md
│   ├── 00-master-roadmap.md
│   ├── 01-env-and-machine-reset.md
│   ├── 02-repo-bootstrap-and-dev-standards.md
│   ├── 03-shared-contracts-and-data-layer.md
│   ├── 04-mvp-handoff-task-execution-return.md
│   ├── dependency-matrix.md
│   ├── doc-authority-map.md
│   ├── hammer-gates.md
│   ├── open-questions-and-decisions.md
│   └── veda-discipline-import-extraction.md
│
├── docs/
│   ├── repo/
│   │   ├── repo-structure.md
│   │   ├── local-development.md
│   │   ├── environment-variables.md
│   │   └── scripts-and-commands.md
│   ├── adr/
│   └── reviews/
│
├── apps/
│   └── desktop/
│
├── services/
│   ├── project-v/
│   ├── veda/
│   └── v-forge/
│
├── packages/
│   ├── shared-contracts/
│   ├── activity-trail/
│   ├── shared-runtime/
│   └── test-support/
│
├── scripts/
│
├── infra/
│   ├── env/
│   └── migrations/
│
└── tests/
    ├── hammer/
    ├── integration/
    └── smoke/
```

---

## Top-Level Area Intent

### Root files
Root files should stay minimal, stable, and obvious.
Do not turn the repo root into a junk drawer.

### `dev-roadmap/`
Implementation control layer for this repo.
These docs guide execution and sequencing.
They do not replace the authority docs.

### `docs/`
Implementation-facing documentation only.
Examples:
- repo structure
- local development instructions
- environment variable conventions
- command/script references
- implementation reviews

Do not duplicate architecture authority here.

### `apps/`
Runtime surfaces.
For now this primarily means the desktop shell/runtime surface.

### `services/`
System-owned implementation surfaces.
These are the primary bounded implementation areas for:
- Project V
- VEDA
- V Forge

### `packages/`
Truly shared code only.
Shared packages must remain bounded and justified.
This area must not become a dumping ground.

### `scripts/`
Standardized local repo/dev/test/bootstrap commands.
No mystery scripts.
No one-off personal convenience files.

### `infra/`
Environment, migration, and runtime infrastructure support.
This is not a license to blur system ownership.

### `tests/`
Top-level test organization for hammer, integration, and smoke coverage.
Do not over-architect this area before the stack and runtime settle.

---

## Internal Deepening Rules

### Rule 1 — top-level early, internals when needed
Create the top-level repo shape early.
Only deepen internal folders when the active phase requires them.

### Rule 2 — avoid fake completeness
Do not scaffold a large internal tree just because it looks professional.
Empty folder theater creates confusion and false expectations.

### Rule 3 — MVP priorities come first
For the MVP implementation phases, the first deepening priority is:
- `services/project-v`
- `services/v-forge`
- `packages/shared-contracts`
- `packages/activity-trail`
- selected supporting areas only

VEDA should remain lighter until its phase becomes active, unless a small justified placeholder is useful.

---

## Suggested Service-Internal Shape

This is a suggested internal pattern for services when the active phase requires more structure.
It is not a command to fully scaffold every service immediately.

```text
services/<system>/
├── README.md
└── src/
    ├── application/
    ├── domain/
    ├── infrastructure/
    ├── contracts/
    └── index.ts
```

### Intent
- `application/` = system-local use cases and orchestration
- `domain/` = system-owned rules and entities
- `infrastructure/` = persistence/adapters/runtime integration
- `contracts/` = system-local contracts only
- `index.ts` = explicit exports only

### Important note
This should be introduced where implementation pressure makes it useful.
It should not be blindly stamped into every service on day one.

---

## Shared Package Discipline

### `packages/shared-contracts/`
For authority-backed shared contracts actually needed across systems.
Examples:
- IDs
- thin reference shapes
- actor reference types
- enumerations required by active scope

### `packages/activity-trail/`
For activity-trail writing, validation, and shared support needed for canonical activity output.
This package is justified early because activity-trail obligations are not optional.

### `packages/shared-runtime/`
This is the most dangerous folder in the repo if left vague.

Allowed examples:
- config loading
- time helpers
- db connection primitives
- logging primitives

Not allowed examples:
- planning logic
- execution logic
- cross-system orchestration
- convenience domain mixing
- generic workflow abstractions that blur ownership

`shared-runtime` must never become the sewer where mixed-responsibility code goes to hide.

### `packages/test-support/`
Shared fixtures/builders/helpers for hammer and related testing support.
Only add what is actually shared.

---

## Docs and ADR Discipline

### `docs/adr/`
Allowed only for local implementation/runtime/tooling decisions inside the code repo.

It is **not** canonical architecture authority.
It must not become a shadow architecture source.

If an architectural contradiction or true authority gap is found, route it back to:
`C:\dev\v-ecosystem-docs`

### `docs/reviews/`
Use for implementation review notes, repo review snapshots, and similar local stewardship artifacts.

---

## Migration and Infra Note

`infra/migrations/` is a valid Phase 2 target location.
However, exact migration layout may be finalized after tooling/runtime choices are confirmed.

So the presence of `infra/migrations/` should be treated as:
- intended
- practical
- not yet sacred if tooling decisions later justify a better ownership-aligned structure

Any such decision should be recorded explicitly, not improvised silently.

---

## File Naming Rules for LLM Readability

Use these conventions whenever possible:
- lowercase
- hyphen-separated
- no spaces
- no vague names
- no cute abbreviations unless canonical
- filenames should communicate purpose clearly without opening the file

### Good examples
- `create-handoff.ts`
- `handoff-repository.ts`
- `execution-return-validator.ts`
- `write-activity-record.ts`
- `environment-variables.md`

### Bad examples
- `helpers.ts`
- `utils.ts`
- `stuff.ts`
- `temp.ts`
- `new.ts`
- `forgeLogic.ts`

If a filename could describe twenty unrelated files, it is not specific enough.

---

## Anti-Landfill Rules

Avoid creating vague folders such as:
- `core`
- `utils`
- `common`
- `misc`
- `backend`
- `server`
- `shared` as an everything-dump

These names usually hide ownership problems instead of solving them.

If a folder is truly shared, its scope should be explicit in the name.

---

## Phase-Aligned Adoption Guidance

### Phase 2
Establish the top-level repo structure and the minimum supporting docs.
Do not overscaffold internal service trees.

### Phase 3
Deepen shared contracts, activity-trail support, migrations, and the first system-owned implementation areas required for the MVP.

### Phase 4
Deepen only the parts needed for the MVP slice:
- Project V handoff path
- V Forge task and execution return path
- activity trail support
- hammer support for the slice

Do not prematurely deepen later-phase surfaces.

---

## Final Rule

The VedaOps repo should be shaped to support disciplined implementation, not the illusion of completeness.

Good structure should:
- make ownership obvious
- make wrong placement feel wrong
- make LLM navigation easier
- reduce convenience drift
- support review and hammerability

If a structure choice looks tidy but weakens ownership clarity, it is the wrong choice.
