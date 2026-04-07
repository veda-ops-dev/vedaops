/**
 * index.ts
 *
 * Public exports for @vedaops/shared-contracts.
 *
 * Export only what is genuinely shared across systems.
 * Do not add system-specific logic here.
 */

export type { ActorType, ActorSystem, ActionClass, TargetSystem, ActorRef } from "./actor-types.js";
export type { EntityType, MvpEntityType } from "./entity-types.js";
export type { ActionType, MvpActionType } from "./action-types.js";
export { CANONICAL_ACTION_TYPES } from "./action-types.js";
export type { ThinRef, HandoffRef, SignalPackageRef, EvidenceRef } from "./cross-system-refs.js";
