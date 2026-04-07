/**
 * entity-types.ts
 *
 * Canonical entity_type enumeration for activity trail records.
 *
 * Authority: ecosystem/ecosystem-schema-spine.md — entity_type canonical enumeration table.
 *
 * Only the entity types needed for the MVP slice are imported by default.
 * All 15 canonical values are typed here for completeness; do not remove unused ones.
 * Do not add values without a canon-change edit to ecosystem-schema-spine.md first.
 */

/**
 * All canonical entity types from the ecosystem schema spine.
 * The owning system for each value is noted in the comment.
 */
export type EntityType =
  | "project"            // Project V
  | "evidence"           // VEDA
  | "task"               // V Forge
  | "handoff"            // Project V
  | "agent"              // ecosystem
  | "signal_package"     // VEDA
  | "execution_return"   // V Forge
  | "launch_authorization"   // Project V
  | "scope_update"           // Project V
  | "execution_clarification" // Project V
  | "evidence_request"       // Project V
  | "evidence_query"         // V Forge
  | "intake_outcome"         // Project V
  | "observation_record"     // Project V / V Forge
  | "observatory_scope_change"; // VEDA

/**
 * The entity types directly involved in the MVP slice.
 * Narrowed subset for compile-time documentation only — not a runtime filter.
 */
export type MvpEntityType = "handoff" | "task" | "execution_return";
