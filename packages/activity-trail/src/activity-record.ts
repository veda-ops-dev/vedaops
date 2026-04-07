/**
 * activity-record.ts
 *
 * The canonical activity trail record type for VedaOps.
 *
 * Authority: ecosystem/ecosystem-schema-spine.md — Activity Trail Record Schema Contract.
 *            ecosystem/activity-trail-model.md — Required Fields section.
 *
 * Every field in this type maps 1:1 to the schema spine field specification.
 * Do not add, remove, or rename fields without a canon-change edit first.
 * Do not make required fields optional without authority backing.
 */

import type { ActorType, ActorSystem, ActionClass, TargetSystem } from "@vedaops/shared-contracts";
import type { EntityType } from "@vedaops/shared-contracts";
import type { ActionType } from "@vedaops/shared-contracts";

/**
 * A fully populated activity trail record.
 *
 * All fields marked required in the schema spine are required here (no `?`).
 * All fields marked nullable in the schema spine are typed `| null`.
 *
 * Source: ecosystem/ecosystem-schema-spine.md — Activity Trail Record Schema Contract.
 */
export interface ActivityRecord {
  // ── Identity fields ──────────────────────────────────────────────────────
  /**
   * Unique identifier for this activity record.
   * Stable, non-reusable. Must be globally unique across all activity trail records.
   * Source: ecosystem-schema-spine.md — Identity fields table.
   */
  activity_id: string;

  /**
   * When the action occurred. ISO 8601, UTC. Must be UTC — not local system time.
   */
  timestamp: string;

  /**
   * The session or execution context that produced the action.
   * Null when no session context applies (e.g., system-initiated events).
   */
  ecosystem_session_id: string | null;

  // ── Actor fields ─────────────────────────────────────────────────────────
  /**
   * One of the three canonical actor types.
   * Source: ecosystem-schema-spine.md — actor_type enumeration.
   */
  actor_type: ActorType;

  /**
   * Stable identifier of the acting entity.
   * Value-class requirements differ by actor_type.
   * Source: governance/actor-identity-schema-spec.md — Actor ID Value-Class Contract.
   */
  actor_id: string;

  /**
   * The system the actor was operating in when the action was taken.
   * Source: ecosystem-schema-spine.md — actor_system enumeration.
   */
  actor_system: ActorSystem;

  // ── Action fields ─────────────────────────────────────────────────────────
  /**
   * The canonical dot-namespaced action type.
   * Must be a value from the canonical action vocabulary.
   * Source: ecosystem-schema-spine.md — Action Vocabulary (Canonical Enumeration).
   */
  action: ActionType;

  /**
   * Action classification. Must be consistent with the action value.
   * Source: ecosystem-schema-spine.md — action_class enumeration.
   */
  action_class: ActionClass;

  // ── Target fields ─────────────────────────────────────────────────────────
  /**
   * The type of entity affected.
   * Must be a value from the canonical entity_type enumeration.
   * Source: ecosystem-schema-spine.md — entity_type (Canonical Enumeration).
   */
  entity_type: EntityType;

  /**
   * The identifier of the affected entity in its owning system.
   * Must be stable and resolvable against the owning system's records.
   * Must come from the owning system's identifier space for the entity_type.
   */
  entity_id: string;

  /**
   * The system that owns the affected entity.
   * Must be consistent with the entity_type's owning system.
   * Source: ecosystem-schema-spine.md — target_system field definition.
   */
  target_system: TargetSystem;

  // ── Scope fields ──────────────────────────────────────────────────────────
  /**
   * The project context for the action.
   * Null only for ecosystem-level actions with no project scope (e.g., system.startup).
   * Must be present for all project-scoped actions.
   */
  project_id: string | null;

  /**
   * Reserved for future multi-tenant support. Must be null in all current deployments.
   * Must not be populated with application data.
   */
  company_id: null;

  // ── Detail fields ─────────────────────────────────────────────────────────
  /**
   * Action-type-specific metadata. Structured key-value object.
   * Must not contain secrets, credentials, or raw personal data.
   * Must not duplicate fields already present in the base required set.
   * Minimum required fields per action type: see ecosystem/activity-trail-integration-map.md.
   * Null is acceptable only for action types with no defined minimum additional fields.
   */
  details: Record<string, unknown> | null;

  /**
   * Brief structured outcome summary.
   * Null when no outcome summary is meaningful for the action type.
   */
  result_summary: Record<string, unknown> | null;

  // ── Cost fields ───────────────────────────────────────────────────────────
  /**
   * Token cost of the action.
   * Null for all non-LLM actions. Required for any action involving LLM inference.
   */
  token_cost: number | null;

  /**
   * API cost in cents.
   * Null for all non-API-cost actions. Required for any action incurring API cost.
   */
  api_cost_cents: number | null;
}

/**
 * Input for writing a new activity record.
 * Identical to ActivityRecord — the writer assigns nothing; the caller provides everything.
 * activity_id must be generated by the caller (see write-activity-record.ts).
 */
export type ActivityRecordInput = ActivityRecord;
