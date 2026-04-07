/**
 * write-activity-record.ts
 *
 * Writes a single activity trail record to the project_v activity_trail table.
 *
 * Authority: 00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules).
 *            00b-authority-and-guardrails.md — Section 6 (Activity Trail and Logging Discipline).
 *            ecosystem/ecosystem-schema-spine.md — Activity Trail Record Schema Contract.
 *
 * Rules enforced here:
 *   - Validates the record before writing (fails fast on malformed records).
 *   - Accepts a pg.PoolClient so the caller can include this write inside a
 *     larger transaction (state change + activity write must be atomic — 5.2).
 *   - Does not accept a Pool directly — callers must use withTransaction().
 *   - Records are insert-only. No update path exists here.
 */

import type pg from "pg";
import {
  validateActivityRecord,
  type ActivityRecord,
} from "@vedaops/activity-trail";

/**
 * Inserts one activity trail record into the project_v activity_trail table.
 *
 * MUST be called inside a transaction (withTransaction) alongside any state
 * mutation it accompanies. Never call this standalone for a state-changing action.
 *
 * @throws if validation fails (malformed record — caller should fix the record, not catch)
 * @throws if the DB insert fails (caller's transaction will roll back)
 */
export async function writeActivityRecord(
  client: pg.PoolClient,
  record: ActivityRecord
): Promise<void> {
  const validation = validateActivityRecord(record);
  if (!validation.valid) {
    throw new Error(
      `Activity record validation failed:\n${validation.errors.join("\n")}`
    );
  }

  await client.query(
    `INSERT INTO activity_trail (
       activity_id, timestamp, ecosystem_session_id,
       actor_type, actor_id, actor_system,
       action, action_class,
       entity_type, entity_id, target_system,
       project_id, company_id,
       details, result_summary,
       token_cost, api_cost_cents
     ) VALUES (
       $1,  $2,  $3,
       $4,  $5,  $6,
       $7,  $8,
       $9,  $10, $11,
       $12, $13,
       $14, $15,
       $16, $17
     )`,
    [
      record.activity_id,
      record.timestamp,
      record.ecosystem_session_id,
      record.actor_type,
      record.actor_id,
      record.actor_system,
      record.action,
      record.action_class,
      record.entity_type,
      record.entity_id,
      record.target_system,
      record.project_id,
      record.company_id,
      record.details      !== null ? JSON.stringify(record.details)       : null,
      record.result_summary !== null ? JSON.stringify(record.result_summary) : null,
      record.token_cost,
      record.api_cost_cents,
    ]
  );
}
