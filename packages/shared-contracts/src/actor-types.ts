/**
 * actor-types.ts
 *
 * Canonical actor_type, actor_system, and action_class enumerations.
 *
 * Authority: ecosystem/ecosystem-schema-spine.md
 *            governance/actor-identity-schema-spec.md
 *
 * Do not add values here without a canon-change edit to ecosystem-schema-spine.md first.
 */

/**
 * The three canonical actor types used in activity trail records and approval records.
 * Source: ecosystem/ecosystem-schema-spine.md — actor_type enumeration.
 */
export type ActorType = "agent" | "operator" | "system";

/**
 * The five canonical actor system values.
 * Source: ecosystem/ecosystem-schema-spine.md — actor_system enumeration.
 */
export type ActorSystem =
  | "project_v"
  | "veda"
  | "v_forge"
  | "ecosystem"
  | "extension";

/**
 * The five canonical action classes.
 * Source: ecosystem/ecosystem-schema-spine.md — action_class enumeration.
 */
export type ActionClass =
  | "state_change"
  | "cross_system_access"
  | "approval"
  | "budget"
  | "lifecycle";

/**
 * The three canonical target systems (systems that own entities).
 * Source: ecosystem/ecosystem-schema-spine.md — target_system field definition.
 */
export type TargetSystem = "project_v" | "veda" | "v_forge";

/**
 * An actor reference — the minimum actor attribution required for governed records.
 * Source: ecosystem/ecosystem-schema-spine.md, governance/actor-identity-schema-spec.md
 *
 * actor_id value-class requirements differ by actor_type:
 *   - operator: stable user record identifier (not email, not display name)
 *   - agent: stable governed agent identifier (type or instance level)
 *   - system: stable system process identifier (specific process, not just system name)
 *
 * See governance/actor-identity-schema-spec.md for full value-class contract.
 */
export interface ActorRef {
  actor_type: ActorType;
  actor_id: string;
  actor_system: ActorSystem;
}
