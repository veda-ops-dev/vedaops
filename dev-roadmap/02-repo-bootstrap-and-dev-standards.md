# Phase 2 — Repo Bootstrap and Dev Standards

## Goal

Create a clean, predictable, implementation-ready code repo structure for VedaOps before business logic begins.

This phase exists to prevent the codebase from turning into a grab bag of random folders, unclear runtime surfaces, and mixed-responsibility modules.

This is a structure-and-standards phase, not a feature phase.

---

## Why This Phase Exists

Without a deliberate bootstrap phase:
- code gets scattered across ad hoc folders
- runtime and system boundaries get blurred
- local scripts become inconsistent
- environment/config handling drifts
- later phases become slower and messier than they need to be

This phase makes the code repo boring in the best possible way.

---

## Scope

This phase covers:
- creating the initial VedaOps code repo structure
- defining high-level folder and module organization
- standardizing configuration / environment file posture
- standardizing local run-script posture
- defining basic developer workflow expectations
- defining implementation repo conventions that reflect the V Ecosystem model

---

## Out of Scope

This phase does not include:
- implementing business logic
- implementing full schemas
- implementing seam endpoints
- implementing desktop UI logic
- implementing content graph features
- introducing convenience structures that violate system boundaries

---

## Authority Docs To Read First

### Required roadmap/control docs
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- `C:\dev\vedaops\dev-roadmap\00-master-roadmap.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`
- this phase doc

### Required authority/source docs
- `C:\dev\v-ecosystem-docs\ecosystem\ecosystem-schema-spine.md`
- `C:\dev\v-ecosystem-docs\governance\actor-identity-schema-spec.md`
- `C:\dev\v-ecosystem-docs\interfaces\data-boundaries.md`
- `C:\dev\v-ecosystem-docs\ecosystem\cross-system-boundaries.md`

### Why these matter
- define the actual architecture the repo structure must support
- define shared schema and identity expectations
- prevent the implementation repo from collapsing systems into one shapeless runtime

---

## Repo Bootstrap Principles

## 1. The repo must reflect the architecture

VedaOps is one product, but it contains three bounded systems:
- Project V
- VEDA
- V Forge

The repo structure should make this visible and maintainable.

## 2. Shared foundations must be explicit

Shared code should be truly shared infrastructure or contracts.
It must not become a dumping ground for logic that does not have a real shared justification.

## 3. Desktop/runtime concerns must be explicit

Desktop-app concerns are real, but they must not silently replace or swallow the core system architecture.

## 4. Avoid mixed-responsibility modules

Do not create giant modules that blend:
- planning logic
- evidence logic
- execution logic
- local desktop/runtime logic

---

## Recommended Initial Repo Structure

This is the intended initial shape. Exact names can be adjusted if needed, but the boundaries should remain clear.

```text
C:\dev\vedaops
├── dev-roadmap/
├── apps/
│   └── desktop/
├── services/
│   ├── project-v/
│   ├── veda/
│   └── v-forge/
├── packages/
│   ├── shared-contracts/
│   ├── shared-runtime/
│   ├── activity-trail/
│   └── test-support/
├── scripts/
├── docs/
└── ...
```

### Intent of each major area
- `apps/desktop` = desktop shell/runtime entry concerns
- `services/project-v` = Project V implementation surfaces
- `services/veda` = VEDA implementation surfaces
- `services/v-forge` = V Forge implementation surfaces
- `packages/shared-contracts` = authority-backed shared contracts only
- `packages/shared-runtime` = true shared runtime helpers only
- `packages/activity-trail` = activity-trail implementation support
- `packages/test-support` = hammer/test utilities and fixtures
- `scripts/` = standardized local tooling and run commands

---

## Environment / Config Standards

## 1. Environment variables must be standardized

Do not allow random ad hoc environment naming.

Define one standard convention for:
- DB connections
- service runtime settings
- desktop runtime settings
- local dev flags

## 2. Config must not hide ownership boundaries

A “single config blob” that erases the distinction between Project V / VEDA / V Forge is not acceptable.

Shared config is allowed only where the settings are actually shared.

## 3. Local defaults must remain explicit

No hidden fallbacks that create dangerous ambiguity.
Especially not for writes.

---

## Local Run / Script Standards

## 1. Standardize local commands early

The repo should define standard commands/scripts for:
- install/bootstrap
- local start
- DB init/reset
- migrations
- test/hammer execution
- desktop app launch

## 2. Scripts must be predictable

Do not create one-off mystery scripts that only make sense to the person who wrote them.

## 3. Scripts must respect guardrails

Local tooling must not bypass:
- DB integrity assumptions
- authority boundaries
- transaction discipline
- hammer gates

---

## Schema / Endpoint Constraints

This phase must not invent schema or business endpoints.

It may define repo structure and shared package boundaries, but it must not create convenience APIs or undocumented data surfaces.

If a bootstrap decision seems to require a new schema or seam, that decision belongs in a later phase.

---

## Required Outputs

This phase should produce:
- the initial VedaOps implementation repo structure
- standardized top-level folder layout
- basic package/service/app separation
- initial environment/config convention
- initial script/run convention
- architecture source-of-truth note in the code repo

---

## Hammer Gates

### Relevant hammer relation
This phase supports future hammer execution but is not a deep hammer phase by itself.

### What must be true
- repo shape supports later hammer implementation
- no repo decision makes hammer awkward or impossible later
- service/package boundaries remain testable

---

## Exit Criteria

This phase is complete when:
- the repo structure clearly reflects the VedaOps architecture
- service boundaries for Project V / VEDA / V Forge are visible
- shared packages are bounded and justified
- desktop runtime area is explicit
- local script/config posture is defined
- nothing in the bootstrap layout encourages cross-system spaghetti

---

## LLM Coding Context Pack

Before working this phase, load:
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- `C:\dev\vedaops\dev-roadmap\00-master-roadmap.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`
- this phase doc
- the required authority/source docs listed above

---

## Notes / Known Discipline Rules

- do not collapse the three systems into one shapeless implementation module
- do not let “shared” become an excuse for mixed ownership logic
- do not treat the desktop shell as the real system boundary; it is a runtime surface, not the architecture itself
- do not create convenience package layouts that hide system truth ownership
