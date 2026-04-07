/**
 * validate-activity-record.ts
 *
 * Runtime validation for activity trail records.
 *
 * Authority: ecosystem/ecosystem-schema-spine.md — Schema contract constraints section.
 *            ecosystem/activity-trail-model.md — Required Fields section.
 *
 * Validates the base required fields and cross-field consistency rules.
 * Does NOT validate details-field minimum additional fields — that is done
 * in system-local writers using the integration map requirements.
 */

import type { ActivityRecord } from "./activity-record.js";
import { CANONICAL_ACTION_TYPES } from "@vedaops/shared-contracts";

const VALID_ACTOR_TYPES = new Set(["agent", "operator", "system"]);
const VALID_ACTOR_SYSTEMS = new Set(["project_v", "veda", "v_forge", "ecosystem", "extension"]);
const VALID_ACTION_CLASSES = new Set(["state_change", "cross_system_access", "approval", "budget", "lifecycle"]);
const VALID_TARGET_SYSTEMS = new Set(["project_v", "veda", "v_forge"]);

/**
 * Entity type to owning system mapping.
 * Source: ecosystem/ecosystem-schema-spine.md — entity_type (Canonical Enumeration) table.
 *
 * Used to validate that target_system matches entity_type's owning system.
 */
const ENTITY_TYPE_OWNER: Record<string, string> = {
  project:                  "project_v",
  evidence:                 "veda",
  task:                     "v_forge",
  handoff:                  "project_v",
  agent:                    "ecosystem",     // ecosystem — no target_system check applies cleanly
  signal_package:           "veda",
  execution_return:         "v_forge",
  launch_authorization:     "project_v",
  scope_update:             "project_v",
  execution_clarification:  "project_v",
  evidence_request:         "project_v",
  evidence_query:           "v_forge",
  intake_outcome:           "project_v",
  observation_record:       "project_v",     // primary ownership for continuity
  observatory_scope_change: "veda",
};

/**
 * Action class consistency map.
 * Maps action name prefixes to their expected action_class.
 * Source: ecosystem/ecosystem-schema-spine.md — action_class must be consistent with action.
 */
const ACTION_CLASS_BY_PREFIX: Array<[prefix: string, expectedClass: string]> = [
  ["approval.",              "approval"],
  ["budget.",                "budget"],
  ["agent.",                 "lifecycle"],
  ["system.",                "lifecycle"],
  ["signal.delivery",        "cross_system_access"],
  ["evidence.query",         "cross_system_access"],
  ["evidence.request",       "cross_system_access"],
  ["signal.query",           "cross_system_access"],
  ["execution.query",        "cross_system_access"],
  ["execution.return",       "cross_system_access"],
  ["observatory.scope_change", "state_change"],
  ["observation.",           "state_change"],
  ["intake.",                "state_change"],
  ["project.",               "state_change"],
  ["task.",                  "state_change"],
  ["evidence.create",        "state_change"],
  ["evidence.update",        "state_change"],
  ["evidence.expire",        "state_change"],
  ["handoff.",               "state_change"],
  ["content.",               "state_change"],
  ["execution.clarification","state_change"],
  ["execution.scope_update", "state_change"],
];

/**
 * Full set of base required field names from the activity trail schema contract.
 * Source: ecosystem/ecosystem-schema-spine.md — Activity Trail Record Schema Contract,
 *         all field tables (Identity, Actor, Action, Target, Scope, Detail, Cost).
 *
 * Used to reject any of these keys appearing inside the `details` payload.
 * Rule: "details must not carry fields named in the base required set."
 * Source: ecosystem/ecosystem-schema-spine.md — Schema contract constraint 5.
 */
const BASE_REQUIRED_FIELDS = new Set([
  "activity_id",
  "timestamp",
  "ecosystem_session_id",
  "actor_type",
  "actor_id",
  "actor_system",
  "action",
  "action_class",
  "entity_type",
  "entity_id",
  "target_system",
  "project_id",
  "company_id",
]);

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates the base required fields of an activity record.
 *
 * Checks:
 * 1. All required fields are present and non-null/non-empty.
 * 2. actor_type, actor_system, action_class, target_system are valid enum values.
 * 3. action is in the canonical action vocabulary (CANONICAL_ACTION_TYPES).
 * 4. target_system is consistent with entity_type's owning system.
 * 5. action_class is consistent with the action prefix.
 * 6. company_id is null (reserved field must not be populated).
 * 7. details does not duplicate any base required field.
 */
export function validateActivityRecord(record: ActivityRecord): ValidationResult {
  const errors: string[] = [];

  // ── Required string fields must be non-empty ───────────────────────────
  const requiredStrings: Array<keyof ActivityRecord> = [
    "activity_id", "timestamp", "actor_type", "actor_id",
    "actor_system", "action", "action_class", "entity_type",
    "entity_id", "target_system",
  ];
  for (const field of requiredStrings) {
    const val = record[field];
    if (val === null || val === undefined || val === "") {
      errors.push(`Field '${field}' is required and must not be empty.`);
    }
  }

  // ── Enum checks ────────────────────────────────────────────────────────
  if (record.actor_type && !VALID_ACTOR_TYPES.has(record.actor_type)) {
    errors.push(`Invalid actor_type: '${record.actor_type}'. Must be one of: agent, operator, system.`);
  }
  if (record.actor_system && !VALID_ACTOR_SYSTEMS.has(record.actor_system)) {
    errors.push(`Invalid actor_system: '${record.actor_system}'.`);
  }
  if (record.action_class && !VALID_ACTION_CLASSES.has(record.action_class)) {
    errors.push(`Invalid action_class: '${record.action_class}'.`);
  }
  if (record.target_system && !VALID_TARGET_SYSTEMS.has(record.target_system)) {
    errors.push(`Invalid target_system: '${record.target_system}'.`);
  }

  // ── action must be in the canonical vocabulary ─────────────────────────
  // Source: ecosystem-schema-spine.md — "Implementations must not invent action type values."
  if (record.action && !CANONICAL_ACTION_TYPES.has(record.action)) {
    errors.push(
      `Invalid action: '${record.action}' is not in the canonical action vocabulary. ` +
      `Implementations must not invent action type values.`
    );
  }

  // ── target_system must match entity_type's owning system ───────────────
  if (record.entity_type && record.target_system) {
    const expectedOwner = ENTITY_TYPE_OWNER[record.entity_type];
    if (
      expectedOwner &&
      expectedOwner !== "ecosystem" &&
      expectedOwner !== record.target_system
    ) {
      errors.push(
        `target_system '${record.target_system}' does not match owning system '${expectedOwner}' for entity_type '${record.entity_type}'.`
      );
    }
  }

  // ── action_class must be consistent with action ────────────────────────
  if (record.action && record.action_class) {
    const expected = deriveExpectedActionClass(record.action);
    if (expected !== null && expected !== record.action_class) {
      errors.push(
        `action_class '${record.action_class}' is inconsistent with action '${record.action}'. Expected: '${expected}'.`
      );
    }
  }

  // ── company_id must be null ────────────────────────────────────────────
  if (record.company_id !== null) {
    errors.push("company_id must be null in all current deployments. It is reserved for future multi-tenant support.");
  }

  // ── details must not duplicate any base required field ─────────────────
  // Source: ecosystem-schema-spine.md — Schema contract constraint 5:
  // "details must not carry fields named in the base required set."
  if (record.details !== null && record.details !== undefined) {
    for (const key of Object.keys(record.details)) {
      if (BASE_REQUIRED_FIELDS.has(key)) {
        errors.push(`details must not contain base field '${key}'. Base fields are authoritative.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

function deriveExpectedActionClass(action: string): string | null {
  for (const [prefix, cls] of ACTION_CLASS_BY_PREFIX) {
    if (action.startsWith(prefix)) {
      return cls;
    }
  }
  return null; // unknown prefix — do not reject, just skip
}
