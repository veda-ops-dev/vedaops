# Phase 3 — Shared Contracts and Data Layer

## Goal

Create the shared persistence and contract spine needed for the first real VedaOps implementation slice.

This phase exists to turn the ecosystem-level schema and first-slice system authority into a usable implementation foundation without overbuilding the whole universe.

This is the phase where the codebase gains the minimum real data layer needed to support the MVP seam.

---

## Why This Phase Exists

Without a disciplined shared-contracts/data-layer phase:
- the MVP slice will invent local record shapes ad hoc
- IDs and references will drift between systems
- activity-trail obligations will get bolted on later instead of designed in
- cross-system reference posture will get violated by convenience code
- the first implementation slice will become a fragile demo instead of a trustworthy spine

This phase provides the minimum durable foundation for the MVP slice.

---

## Scope

This phase covers:
- shared ID/reference posture used by the first implementation slice
- the activity-trail base implementation posture for the MVP slice
- the minimum persistence layer required for the MVP entities
- foundational migrations/bootstrap for the MVP entities
- shared contracts needed across Project V and V Forge for the first slice
- the first closed cross-system reference shapes used in persistence and runtime

---

## Out of Scope

This phase does not include:
- the full VedaOps domain model
- deep Project V planning record implementation beyond what the MVP needs
- VEDA evidence/signal implementation
- desktop shell implementation
- V Forge content graph implementation
- worker/distributed execution architecture
- convenience endpoints or local shadow truth stores

This phase only creates the foundation required to support the MVP slice cleanly.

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
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-model.md`
- `C:\dev\v-ecosystem-docs\ecosystem\activity-trail-integration-map.md`
- `C:\dev\v-ecosystem-docs\project-v\project-v-schema-authority.md`
- `C:\dev\v-ecosystem-docs\v-forge\v-forge-schema-authority.md`
- `C:\dev\v-ecosystem-docs\interfaces\data-boundaries.md`
- `C:\dev\v-ecosystem-docs\ecosystem\cross-system-boundaries.md`

### Why these matter
- define shared enumerations and activity-trail contract
- define actor identity contract
- define the first-slice entity contracts (`handoff`, `task`, `execution_return`)
- define thin-reference and ownership posture across systems

---

## Primary Entities In Scope For This Phase

This phase only builds the shared data foundation for the first-slice records.

### Required entity support in this phase
- `handoff` (Project V-owned)
- `task` (V Forge-owned)
- `execution_return` (V Forge-owned)
- activity-trail records for the first slice

### Shared support this phase must provide
- IDs / reference shape
- actor fields support
- cross-system thin-reference support
- activity-trail writing support
- basic persistence/query support for the MVP records

---

## Shared Contract Rules For This Phase

## 1. IDs and references must match authority docs

Do not invent local ID semantics.

Implementations in this phase must respect:
- `handoff_id` as Project V-assigned canonical identifier
- `execution_scope_id` as Project V-assigned bounded execution scope identifier
- `task_id` as V Forge-assigned canonical task identifier
- `execution_return_id` as V Forge-assigned canonical return identifier

These IDs must remain stable according to their source authority docs.

## 2. Cross-system references must remain thin

The data layer must support thin references, not duplicated truth.

Examples for MVP:
- `task.originating_handoff_ref` references Project V `handoff_id`
- `execution_return.originating_handoff_ref` references Project V `handoff_id`
- any future VEDA reference must carry provenance, not copied canonical truth

## 3. Actor references must follow actor identity contract

Where actor attribution is stored, it must conform to:
- `actor_type`
- `actor_system`
- `actor_id` value-class posture

No free-text actor identity.
No local pseudo-identities.

## 4. Activity-trail records are first-class output

Activity trail support is not optional glue.
This phase must create the base support needed so the MVP slice can write valid ecosystem activity-trail records.

---

## Implementation Targets

## 1. Shared persistence foundation

Create the minimum persistence support for:
- stable IDs
- canonical timestamps (UTC)
- base record creation/update helpers
- transaction-safe writes for multi-write operations

## 2. Activity-trail support

Implement the minimum activity-trail write support for the first slice.

This must support:
- canonical base fields from the ecosystem schema spine
- allowed action vocabulary only
- entity_type / entity_id / target_system correctness
- atomic state+activity write posture

At minimum, the first slice will need activity-trail support for:
- `handoff.create`
- `handoff.confirmed`
- `task.create`
- `task.assign` / `task.start` / `task.complete` / `task.fail` as implemented
- `execution.return`
- `execution.return.confirmed` / `execution.return.failed` / `execution.return.voided` as implemented

## 3. Shared contract package or module

Create a bounded shared layer for:
- enumerated value definitions actually needed in the MVP slice
- reference shapes
- actor/reference helper types
- activity-trail helper contracts

This shared layer must not become a dumping ground for business logic.

## 4. Foundational migrations/bootstrap

Create the minimum DB initialization/bootstrap needed for:
- `handoff`
- `task`
- `execution_return`
- activity trail records used by the MVP slice

Do not create unrelated tables “while we’re here.”

---

## Suggested Data-Layer Shape

This phase should likely result in:

```text
packages/
  shared-contracts/
  activity-trail/
services/
  project-v/
  v-forge/
```

### Intent
- `packages/shared-contracts` = shared types/contracts for the MVP slice only
- `packages/activity-trail` = activity-trail write support and validation helpers
- `services/project-v` = Project V persistence and write logic for `handoff`
- `services/v-forge` = V Forge persistence and write logic for `task` and `execution_return`

Do not create a giant global domain package that blurs system ownership.

---

## Schema / Endpoint Constraints

### Schema constraints
- do not invent new entity fields unless directly required and authority-backed
- do not expand beyond the MVP entity surface
- do not hide logic-driving fields in JSON blobs
- do not replace canonical IDs with local convenience IDs

### Endpoint constraints
This phase should not broaden into a full endpoint design pass.
It may support the runtime and persistence surface needed for the MVP slice, but it must not invent convenience APIs beyond documented seam needs.

---

## Required Outputs

This phase should produce:
- shared contract layer for MVP entities and references
- activity-trail base support for MVP events
- foundational persistence/migration support for `handoff`, `task`, and `execution_return`
- transaction-safe write support for state+activity paired writes
- a minimum data layer the MVP slice can build on without improvisation

---

## Hammer Gates

### Relevant hammer gate
- **Gate 1 — Shared Foundation Ready**

### Gate intent
Confirm that the data spine is real and trustworthy before building the full MVP slice on top of it.

### Gate checks
- foundational persistence works for the MVP records
- IDs and reference fields follow authority docs
- activity-trail writes conform to canonical shape
- invalid base writes fail cleanly
- state+activity paired writes are atomic
- no cross-system truth duplication is introduced by the data layer

This gate does not require the entire MVP slice to work yet.
It requires the foundation to be trustworthy enough to support it.

---

## Exit Criteria

This phase is complete when:
- the minimum persistence layer exists for `handoff`, `task`, and `execution_return`
- activity-trail write support exists for the MVP slice event families
- shared contracts/reference shapes are defined and bounded
- foundational migrations/bootstrap exist for the MVP entity surface
- atomic write posture is implemented for state+activity updates
- the shared foundation hammer gate passes

### Handoff to Phase 4

At Phase 3 exit, the following must be true so Phase 4 can begin without ambiguity:
- DB schemas and foundational migrations for `handoff`, `task`, and `execution_return` are in place
- shared contract types and reference shapes are defined
- activity-trail write support is functional for the MVP event families
- atomic write infrastructure is available for Phase 4 flow logic to use

Phase 4 assumes these outputs exist. It does not re-create them.

---

## LLM Coding Context Pack

Before working this phase, load:
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- `C:\dev\vedaops\dev-roadmap\00-master-roadmap.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`
- `C:\dev\vedaops\dev-roadmap\doc-authority-map.md`
- this phase doc
- the required authority/source docs listed above

---

## Notes / Known Discipline Rules

- do not build the whole platform here
- do not let shared contracts swallow system-specific logic
- do not bolt on activity trail later
- do not create persistence shapes that violate thin-reference posture
- this phase exists to support the MVP slice, not to satisfy abstract completeness
