/**
 * action-types.ts
 *
 * Canonical action vocabulary for activity trail records.
 *
 * Authority: ecosystem/ecosystem-schema-spine.md — Action Vocabulary (Canonical Enumeration).
 *            ecosystem/activity-trail-model.md — Action Vocabulary section.
 *
 * Only the action types needed for the MVP slice are in MvpActionType.
 * The full canonical set is in ActionType (compile-time) and CANONICAL_ACTION_TYPES (runtime).
 * Do not invent action type values. Do not add values without a canon-change edit first.
 */

/**
 * Full canonical action vocabulary.
 * Source: ecosystem/ecosystem-schema-spine.md — Action Vocabulary (Canonical Enumeration).
 */
export type ActionType =
  // Cross-system access actions
  | "evidence.query"
  | "evidence.request"
  | "signal.query"
  | "execution.query"
  // VEDA → Project V delivery
  | "signal.delivery"
  | "signal.delivery.confirmed"
  | "signal.delivery.failed"
  | "signal.delivery.voided"
  // VEDA → V Forge startup delivery
  | "signal.delivery.startup"
  // V Forge → Project V return-to-planning delivery
  | "execution.return"
  | "execution.return.confirmed"
  | "execution.return.failed"
  | "execution.return.voided"
  // Planning intake outcome
  | "intake.defer"
  | "intake.hold"
  | "intake.reject"
  | "intake.close"
  // Post-launch observation
  | "observation.cycle"
  | "observation.classify"
  | "observation.assess"
  // Observatory scope change
  | "observatory.scope_change.request"
  | "observatory.scope_change.accepted"
  | "observatory.scope_change.narrowed"
  | "observatory.scope_change.deferred"
  | "observatory.scope_change.rejected"
  | "observatory.scope_change.implemented"
  | "observatory.scope_change.voided"
  // State change actions
  | "project.create"
  | "project.update"
  | "project.archive"
  | "task.create"
  | "task.assign"
  | "task.start"
  | "task.complete"
  | "task.fail"
  | "task.cancel"
  | "evidence.create"
  | "evidence.update"
  | "evidence.expire"
  | "handoff.create"
  | "handoff.confirmed"
  | "handoff.failed"
  | "handoff.reject"
  | "handoff.recall"
  | "handoff.recall.confirmed"
  | "content.create"
  | "content.update"
  | "content.publish"
  // Execution-seam stub interfaces
  | "execution.clarification"
  | "execution.clarification.confirmed"
  | "execution.scope_update"
  | "execution.scope_update.confirmed"
  // Approval actions
  | "approval.request"
  | "approval.decide"
  | "approval.escalate"
  // Budget actions
  | "budget.cost_event"
  | "budget.warning"
  | "budget.hard_stop"
  | "budget.resume"
  // Agent lifecycle actions
  | "agent.start"
  | "agent.heartbeat"
  | "agent.complete"
  | "agent.fail"
  | "agent.block"
  | "agent.pause"
  | "agent.resume"
  // System actions
  | "system.startup"
  | "system.shutdown"
  | "system.error"
  | "system.recovery";

/**
 * Runtime set of all canonical action type values.
 *
 * Source: ecosystem/ecosystem-schema-spine.md — Action Vocabulary (Canonical Enumeration).
 *         ecosystem/activity-trail-model.md — Action Vocabulary section.
 *
 * Kept co-located with ActionType so there is exactly one source of truth in this repo.
 * The validator imports this set instead of maintaining its own copy of the vocabulary.
 *
 * Do not add values here without a canon-change edit to ecosystem-schema-spine.md first.
 * Keep this set in sync with the ActionType union above — they must list the same values.
 */
export const CANONICAL_ACTION_TYPES: ReadonlySet<string> = new Set<ActionType>([
  // Cross-system access actions
  "evidence.query",
  "evidence.request",
  "signal.query",
  "execution.query",
  // VEDA → Project V delivery
  "signal.delivery",
  "signal.delivery.confirmed",
  "signal.delivery.failed",
  "signal.delivery.voided",
  // VEDA → V Forge startup delivery
  "signal.delivery.startup",
  // V Forge → Project V return-to-planning delivery
  "execution.return",
  "execution.return.confirmed",
  "execution.return.failed",
  "execution.return.voided",
  // Planning intake outcome
  "intake.defer",
  "intake.hold",
  "intake.reject",
  "intake.close",
  // Post-launch observation
  "observation.cycle",
  "observation.classify",
  "observation.assess",
  // Observatory scope change
  "observatory.scope_change.request",
  "observatory.scope_change.accepted",
  "observatory.scope_change.narrowed",
  "observatory.scope_change.deferred",
  "observatory.scope_change.rejected",
  "observatory.scope_change.implemented",
  "observatory.scope_change.voided",
  // State change actions
  "project.create",
  "project.update",
  "project.archive",
  "task.create",
  "task.assign",
  "task.start",
  "task.complete",
  "task.fail",
  "task.cancel",
  "evidence.create",
  "evidence.update",
  "evidence.expire",
  "handoff.create",
  "handoff.confirmed",
  "handoff.failed",
  "handoff.reject",
  "handoff.recall",
  "handoff.recall.confirmed",
  "content.create",
  "content.update",
  "content.publish",
  // Execution-seam stub interfaces
  "execution.clarification",
  "execution.clarification.confirmed",
  "execution.scope_update",
  "execution.scope_update.confirmed",
  // Approval actions
  "approval.request",
  "approval.decide",
  "approval.escalate",
  // Budget actions
  "budget.cost_event",
  "budget.warning",
  "budget.hard_stop",
  "budget.resume",
  // Agent lifecycle actions
  "agent.start",
  "agent.heartbeat",
  "agent.complete",
  "agent.fail",
  "agent.block",
  "agent.pause",
  "agent.resume",
  // System actions
  "system.startup",
  "system.shutdown",
  "system.error",
  "system.recovery",
]);

/**
 * The action types directly involved in the MVP slice.
 * Narrowed subset for compile-time documentation — not a runtime filter.
 */
export type MvpActionType =
  | "handoff.create"
  | "handoff.confirmed"
  | "handoff.failed"
  | "task.create"
  | "task.assign"
  | "task.start"
  | "task.complete"
  | "task.fail"
  | "task.cancel"
  | "execution.return"
  | "execution.return.confirmed"
  | "execution.return.failed"
  | "execution.return.voided";
