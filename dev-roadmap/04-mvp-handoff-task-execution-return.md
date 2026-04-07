# Phase 4 — MVP Slice: Handoff → Task → Execution Return

## Goal

Implement the first real end-to-end VedaOps slice:

1. Project V creates `handoff`
2. V Forge receives/confirms `handoff`
3. V Forge creates `task`
4. V Forge emits `execution_return`
5. Project V receives/processes `execution_return`
6. activity-trail records are produced through the slice

This is the MVP spine of VedaOps.

---

## Why This Phase Exists

This phase is where the docs stop being theory and start being tested against reality.

The purpose is not to build the whole VedaOps platform.
The purpose is to prove that:
- the documented seam contracts are implementable
- the entity schemas are usable
- cross-system boundaries survive contact with code
- the activity trail works as designed
- Project V can initiate and regain control cleanly
- V Forge can execute within approved bounds and return bounded findings

If this slice works cleanly, the system has a real spine.

---

## Scope

### Entry assumption
This phase assumes Phase 3 is complete: DB schemas, foundational migrations, shared contract types, activity-trail write support, and atomic write infrastructure are all in place. Phase 4 does not re-create those foundations — it builds flow logic and seam behavior on top of them.

If Phase 3 outputs are not in place, stop and complete Phase 3 before proceeding.

### What this phase covers

### Project V side
- create `handoff`
- persist the handoff record
- emit required activity-trail records
- receive/process `execution_return`

### V Forge side
- receive and confirm `handoff`
- persist bounded execution context
- create `task`
- update task lifecycle for the implemented MVP path
- create and deliver `execution_return`
- emit required activity-trail records

### Shared
- transaction-safe state+activity writes
- thin cross-system references
- actor attribution where required
- minimal query support needed to inspect the slice end-to-end

---

## Out of Scope

This phase does not include:
- full Project V planning model beyond what the slice needs
- VEDA evidence/signal implementation
- V Forge content graph implementation
- full desktop app behavior
- full operator surfaces
- future Graphify work
- expansion of partial schema families outside what the slice directly requires

Keep this phase narrow.

---

## Authority Docs To Read First

### Required roadmap/control docs
- `C:\dev\vedaops\dev-roadmap\00a-llm-session-bootstrap.md`
- `C:\dev\vedaops\dev-roadmap\00b-authority-and-guardrails.md`
- `C:\dev\vedaops\dev-roadmap\00c-current-status.md`
- `C:\dev\vedaops\dev-roadmap\00-master-roadmap.md`
- `C:\dev\vedaops\dev-roadmap\hammer-gates.md`
- `C:\dev\vedaops\dev-roadmap\dependency-matrix.md`
- `C:\dev\vedaops\dev-roadmap\doc-authority-map.md`
- `C:\dev\vedaops\dev-roadmap\03-shared-contracts-and-data-layer.md`
- this phase doc

### Required authority/source docs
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
- define the exact seam contracts and delivery semantics
- define the field-level contracts for `handoff`, `task`, and `execution_return`
- define the workflow routing on both ends of the seam
- define the activity-trail obligations for each action in the slice

---

## MVP Entity Surface

The MVP slice is allowed to touch only the following canonical records directly:

### Project V-owned
- `handoff`

### V Forge-owned
- `task`
- `execution_return`

### Ecosystem-level records produced through the slice
- activity-trail records for the implemented actions

No new canonical entity families should be introduced in this phase.

---

## MVP Flow Requirements

## 1. Project V creates `handoff`

### Must implement
- create a valid `handoff` record using the schema authority contract
- populate `handoff_id`
- populate `execution_scope_id`
- populate `project_id`
- populate `originating` planning references required by the schema
- set the correct `delivery_state`
- enforce `approval_record_ref` and `activation_approval_state` posture as documented
- emit `handoff.create` activity-trail record atomically with the handoff write

### Must not do
- create handoff records without the required approval posture
- infer missing scope fields from convenience guesses
- let `execution_scope_id` drift from the Project V contract

---

## 2. V Forge receives/confirms `handoff`

### Must implement
- receive handoff through the documented seam posture
- validate minimum handoff semantics
- confirm receipt
- persist the V Forge-side reference to the originating handoff
- update delivery/receipt state as appropriate
- emit `handoff.confirmed` activity-trail record

### Must not do
- copy full Project V planning truth into V Forge as local truth
- reinterpret handoff scope beyond what the handoff contract allows
- confirm handoff without the required identifying references

---

## 3. V Forge creates `task`

### Must implement
- create at least one valid `task` record within the confirmed execution scope
- populate `task_id`
- populate `project_id`
- populate `originating_handoff_ref`
- populate `execution_scope_id`
- populate `task_objective`
- set initial `lifecycle_state`
- emit `task.create` activity-trail record atomically

### Optional in this phase
Depending on the exact MVP run path, also implement some of:
- `task.assign`
- `task.start`
- `task.complete`
- `task.fail`

Only implement states actually exercised by the MVP path.

### Must not do
- create tasks with no resolvable originating handoff
- create tasks outside approved scope
- invent extra task schema beyond what is needed for the slice and authority-backed

---

## 4. V Forge emits `execution_return`

### Must implement
- create a valid `execution_return` record
- populate `execution_return_id`
- populate `project_id`
- populate `originating_handoff_ref`
- populate `trigger_reason`
- populate `execution_posture_at_return`
- populate `bounded_findings_summary`
- populate `scope_completion_summary`
- populate `execution_constraints_or_blockers`
- populate `finding_basis_summary`
- populate `planning_concern_implicated`
- set `finding_boundary_marker = true`
- set the correct `delivery_state`
- emit `execution.return` activity-trail record atomically with the state write

### Must not do
- turn `execution_return` into planning truth
- omit the boundedness marker
- store planning instructions as though they are execution findings
- silently absorb Project V decision logic into the return package

---

## 5. Project V receives/processes `execution_return`

### Must implement
- receive and confirm the `execution_return`
- persist the Project V-side reference to the return package if required by the chosen implementation shape
- emit the appropriate activity-trail confirmation event
- transition the relevant Project V workflow state into replanning/maintenance handling posture as supported by the MVP

### Important note
This MVP phase does **not** require implementing the full downstream replanning model.
It does require that Project V cleanly regains control and that the receipt of bounded findings is recorded properly.

### Must not do
- silently mutate planning truth without a governed Project V record path
- treat the return package as equivalent to a Project V decision

---

## Required Activity-Trail Coverage

At minimum, the MVP implementation must support valid activity-trail output for the actions actually exercised in the slice.

### Required core events
- `handoff.create`
- `handoff.confirmed`
- `task.create`
- `execution.return`

### Additional events if exercised in the implementation path
- `task.assign`
- `task.start`
- `task.complete`
- `task.fail`
- `execution.return.confirmed`
- `execution.return.failed`
- `execution.return.voided`

All activity-trail records must conform to:
- ecosystem schema spine field contract
- canonical action vocabulary
- canonical entity_type usage
- atomic write posture with state changes where required

---

## Suggested Implementation Outputs

This phase should produce:
- Project V handoff creation path
- V Forge handoff receipt/confirmation path
- V Forge task creation path
- V Forge execution return creation/delivery path
- Project V execution return receipt path
- activity-trail support for the implemented actions
- minimal inspection/query path for confirming records were created correctly

This may be done through CLI, service functions, or a minimal API/runtime surface, provided it respects the guardrails.

---

## Schema / Endpoint Constraints

### Schema constraints
- do not expand schema beyond what the MVP path needs
- do not invent convenience fields not backed by authority docs
- do not add `completed_task_refs` unless direct implementation pressure proves it necessary and that decision is explicitly approved
- use the documented `execution_scope_id` and `activation_approval_state` posture exactly as fixed in the authority docs

### Endpoint/runtime constraints
- do not create convenience endpoints that collapse Project V and V Forge into one surface
- do not create a generic “orchestrate everything” endpoint that hides seam behavior
- any API or runtime surface used must preserve the documented seam semantics

---

## Hammer Gates

### Relevant hammer gate
- **Gate 2 — MVP Slice Ready**

### Gate intent
Prove the first real VedaOps slice works and obeys the architecture under pressure.

### Gate checks
The MVP slice gate should confirm at minimum:
- valid handoff creation succeeds
- invalid handoff creation fails
- V Forge can confirm a valid handoff
- invalid or malformed handoff confirmation attempts fail cleanly
- tasks cannot be created outside bounded scope
- valid task creation works inside a confirmed execution scope
- valid `execution_return` creation/delivery works
- malformed or unbounded return package attempts fail
- Project V cleanly receives/regains control
- required activity-trail records are produced
- state+activity writes are atomic
- no cross-system truth duplication is introduced

This gate must include negative testing, not just happy-path execution.

### Hammer implementation

The hammer tests for this gate must be implemented as part of this phase, not after.

- **Location:** `packages/test-support/` for shared fixtures and helpers; hammer specs live alongside the service they probe (e.g., `services/project-v/hammer/` and `services/v-forge/hammer/`)
- **Runner:** the standard test runner chosen during Phase 2 repo bootstrap (recorded in `open-questions-and-decisions.md` OQ-004 and `dependency-matrix.md`)
- **What a passing gate looks like operationally:** all hammer specs in the MVP surface run without skips, all negative probes fail with the expected error or rejection (not an unexpected error or a pass), and no DB-level constraint violation goes undetected at the app layer
- **Do not defer hammer to after the flow works.** Write negative probes as the flow is built. A flow that passes happy-path tests but has no negative coverage is not a passing gate.

---

## Exit Criteria

This phase is complete when:
- the handoff → task → execution_return loop works end-to-end
- the implemented records conform to their schema authority docs
- the implemented seam behavior conforms to interface docs
- the implemented activity-trail records conform to the ecosystem contract
- the MVP hammer gate passes
- no convenience architecture violations were introduced to “get it working”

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
- `C:\dev\vedaops\dev-roadmap\03-shared-contracts-and-data-layer.md`
- this phase doc
- all required authority/source docs listed above

If these are not loaded, the coding context is incomplete.

---

## Notes / Known Discipline Rules

- this is the MVP, not the full platform
- do not pull VEDA into this slice unless a later approved expansion requires it
- do not let Project V or V Forge absorb each other’s truth
- do not postpone activity trail until after the flow works
- do not treat hammer as optional cleanup after the fact
- the goal is a trustworthy system spine, not a flashy demo
