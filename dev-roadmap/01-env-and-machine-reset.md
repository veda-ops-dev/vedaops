# Phase 1 — Environment and Machine Reset

## Goal

Prepare the local machine for clean, repeatable VedaOps development before implementation begins.

This phase exists to remove stale local database clutter, verify required dependencies, and ensure the system can support both the core VedaOps runtime and the later desktop app runtime.

This is a preparation phase, not a coding phase.

---

## Why This Phase Exists

If the machine state is messy, everything after this gets harder:
- wrong databases get hit
- stale local services create false confidence
- dependency gaps slow down the first implementation slice
- desktop runtime work becomes a surprise later

The purpose of this phase is to establish one clean local development baseline.

---

## Scope

This phase covers:
- inventorying local Postgres services, versions, and databases
- removing stale/unneeded local Postgres databases where appropriate
- standardizing the canonical local database set for VedaOps
- identifying and verifying required local dev/runtime dependencies
- identifying desktop app runtime prerequisites
- confirming local environment readiness for later phases

---

## Out of Scope

This phase does not include:
- coding business logic
- implementing schemas beyond environment preparation
- creating production deployment infrastructure
- implementing desktop app features
- replacing canonical Postgres persistence with SQLite

SQLite is only a later local desktop-app concern, not the primary system persistence layer.

---

## Authority Docs To Read First

### Required VedaOps roadmap docs
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- `C:\dev\vedaops\dev-roadmap\00-master-roadmap.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`

### Required authority/source docs

No additional authority docs are required for this phase beyond the roadmap/control docs listed above.
The system model, DB names, and ownership boundaries are already established in the live authority docs
and reflected in the roadmap. Refer to the live schema and ecosystem docs if a specific question arises.

---

## Canonical Local Database Posture

The desired local Postgres posture for VedaOps is:

- `project_v`
- `veda`
- `v_forge`

These are the only canonical local core system databases that should remain after cleanup for the VedaOps build.

### Important note
Do not keep stale mystery local databases around if they are not intentionally part of VedaOps development.
They create confusion, wrong connections, and dirty test assumptions.

### SQLite posture
SQLite is expected later for desktop/local-app concerns only.
It is not the replacement for the core system data stores.

---

## Environment Tasks

## 1. Inventory local Postgres state

Identify:
- installed Postgres versions
- running Postgres services
- local clusters/instances
- all local databases
- existing credentials / connection defaults if relevant
- ports in use

Record what exists before deleting or modifying anything.

## 2. Remove stale or unrelated local databases

Delete only the stale/unneeded local databases that are not part of the VedaOps build posture.

The goal is a clean development base, not destruction for its own sake.

## 3. Standardize canonical local DB set

Ensure the intended local DB set is exactly:
- `project_v`
- `veda`
- `v_forge`

Document:
- host
- port
- DB name
- local user/role assumptions
- environment variable names to use later

## 4. Verify core development tooling

Confirm installation and usable versions for at minimum:
- Git
- Node.js
- package manager in use
- Postgres client tools
- SQLite tooling
- Python if used for scripts/tools

## 5. Verify desktop/runtime prerequisites

Confirm installation or readiness for:
- desktop runtime/tooling
- local build requirements
- packaging/runtime prerequisites where relevant
- OS-specific dependencies needed to launch the future desktop app locally

## 6. Capture dependency results

Any dependency/version findings should be written into:
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`

Do not scatter dependency facts across random files.

---

## Schema / Endpoint Constraints

This phase must not invent schema or endpoints.

It is environment preparation only.

If any tool or runtime requirement appears to imply a schema or API change, that is out of scope for this phase and must be handled in a later phase.

---

## Required Outputs

This phase should produce:
- a clean local Postgres baseline
- only the intended canonical local core DB set
- verified local dependency/tooling inventory
- identified missing dependencies, if any
- desktop runtime prerequisites understood
- dependency follow-up items captured in `dependency-matrix.md`

---

## Hammer Gates

### Relevant hammer gate
- **Gate 0 — Environment Ready**

### Gate intent
This phase is complete when the machine is ready to support development without environmental ambiguity.

### Gate checks
- local toolchain is installed and usable
- local Postgres state is understood and cleaned
- canonical local DB set is in place
- desktop runtime prerequisites are known
- no stale environment confusion remains for the first implementation slice

This is a pre-flight gate, not a business-logic hammer gate.

---

## Exit Criteria

This phase is complete when:
- local Postgres installations/services/databases have been inventoried
- stale/unneeded local DB clutter has been removed or explicitly accounted for
- the canonical DB set (`project_v`, `veda`, `v_forge`) is established
- required local development tools are verified
- desktop runtime prerequisites are verified or explicitly listed as missing
- dependency findings are captured in `dependency-matrix.md`
- the machine is ready for repo bootstrap and coding phases

---

## LLM Coding Context Pack

Before working this phase, load:
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- `C:\dev\vedaops\dev-roadmap\00-master-roadmap.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`
- this phase doc

No coding should occur from this phase alone; it is preparation and verification work.

---

## Notes / Known Discipline Rules

- Do not blur the code repo and authority repo
- Do not use SQLite as a stand-in for the three core system stores
- Do not leave stale databases around “just in case” if they create confusion
- Do not skip runtime prerequisite verification for the desktop app and assume it will be fine later
