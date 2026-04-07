/**
 * activity-record-builder.ts
 *
 * Minimal builder for constructing valid ActivityRecord instances in tests.
 *
 * Purpose:
 *   Hammer tests need to create valid base records and then deliberately
 *   corrupt specific fields to verify that validation and DB constraints
 *   reject the malformed records. This builder provides a valid baseline
 *   so tests only need to override the field under test.
 *
 * Usage:
 *   // Valid record
 *   const record = buildActivityRecord({ action: "handoff.create", ... });
 *
 *   // Deliberately invalid — for hammer negative tests
 *   const bad = buildActivityRecord({ actor_type: "external" as any });
 */

import type { ActivityRecord } from "@vedaops/activity-trail";
import { randomUUID } from "node:crypto";

/**
 * Builds a minimal valid ActivityRecord for the handoff.create action family.
 * All fields may be overridden via the `overrides` parameter.
 *
 * The defaults produce a record that should pass validateActivityRecord.
 */
export function buildActivityRecord(
  overrides: Partial<ActivityRecord> = {}
): ActivityRecord {
  const base: ActivityRecord = {
    activity_id:          overrides.activity_id          ?? randomUUID(),
    timestamp:            overrides.timestamp             ?? new Date().toISOString(),
    ecosystem_session_id: overrides.ecosystem_session_id ?? null,

    actor_type:    overrides.actor_type    ?? "system",
    actor_id:      overrides.actor_id      ?? "project-v-workflow-handler",
    actor_system:  overrides.actor_system  ?? "project_v",

    action:        overrides.action        ?? "handoff.create",
    action_class:  overrides.action_class  ?? "state_change",

    entity_type:   overrides.entity_type   ?? "handoff",
    entity_id:     overrides.entity_id     ?? randomUUID(),
    target_system: overrides.target_system ?? "project_v",

    project_id:   overrides.project_id   ?? randomUUID(),
    company_id:   null,

    details:        overrides.details        ?? null,
    result_summary: overrides.result_summary ?? null,

    token_cost:     overrides.token_cost     ?? null,
    api_cost_cents: overrides.api_cost_cents ?? null,
  };

  // Apply any remaining overrides not already handled above.
  // This allows tests to set fields to invalid values for negative testing.
  return { ...base, ...overrides };
}
